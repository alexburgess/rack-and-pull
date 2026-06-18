import type { Config } from "../config";
import type {
  CategoryRecord,
  MappingRecord,
  AppDatabase,
  CatalogItemCacheRecord,
  ExportRowRecord,
  VintageNoteSetting,
} from "../database";
import { normalizeLookupKey, nowIso, parseMaybeNumber } from "../utils";
import {
  buildExportColumns,
  MAPPING_DESCRIPTORS,
  extractVintageFromName,
  normalizeExportColumnOrder,
  normalizeVintage,
  priceFromMinorUnits,
  type ServingTemperatureSetting,
  stripHtmlTags,
  type ExportRow,
  type MappingKey,
  type PriceModifierSetting,
} from "../domain";
import {
  collectReferencedCategoryIds,
  isActiveCatalogItemObject,
  SquareClient,
  getItemCustomAttributeValue,
  type SquareCatalogItem,
  type SquareCategory,
  type SquareCustomAttributeDefinition,
  type SquareCatalogImage,
  type SquareCatalogObject,
} from "../integrations/square";
import { GoogleClient } from "../integrations/google";
import { publishExportBundle } from "./export-bundle";

export interface ResolvedMappings {
  byKey: Map<MappingKey, SquareCustomAttributeDefinition>;
  upserts: MappingRecord[];
  missing: string[];
}

export class SyncService {
  private inFlight: Promise<void> | null = null;
  private queued = false;
  private debounceTimer: Timer | null = null;

  constructor(
    private readonly db: AppDatabase,
    private readonly square: SquareClient,
    private readonly google: GoogleClient,
    private readonly config: Config,
  ) {}

  startBackgroundJobs(): void {
    setInterval(() => {
      this.triggerBackgroundSync("hourly");
    }, 60 * 60 * 1000);

    if (this.db.getState("sync_dirty") === "1") {
      this.scheduleDebouncedSync("startup", 1_000);
    }
  }

  scheduleDebouncedSync(trigger: string, delayMs = this.config.syncDebounceMs): void {
    this.db.setState("sync_dirty", "1");
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }

    this.debounceTimer = setTimeout(() => {
      this.debounceTimer = null;
      this.triggerBackgroundSync(trigger);
    }, delayMs);
  }

  async runSync(trigger: string): Promise<void> {
    if (this.inFlight) {
      this.queued = true;
      return this.inFlight;
    }

    this.inFlight = this.executeSync(trigger).finally(() => {
      this.inFlight = null;
      if (this.queued) {
        this.queued = false;
        this.triggerBackgroundSync("queued");
      }
    });

    return this.inFlight;
  }

  private triggerBackgroundSync(trigger: string): void {
    void this.runSync(trigger).catch((error) => {
      console.error(
        `[Rack & Pull] background sync failed for ${trigger}:`,
        error instanceof Error ? error.message : error,
      );
    });
  }

  private async executeSync(trigger: string): Promise<void> {
    const syncRunId = this.db.startSyncRun(trigger);

    try {
      const snapshot = await this.square.listCatalogSnapshot();
      const activeItems = snapshot.items.filter((item) => isActiveCatalogItemObject(item.raw));
      const activeCategoryIds = collectReferencedCategoryIds(activeItems);

      this.db.replaceCategories(snapshot.categories
        .filter((category) => activeCategoryIds.size === 0 || activeCategoryIds.has(category.id))
        .map((category) => ({
        squareId: category.id,
        name: category.name,
      })));

      this.db.replaceCustomAttributeDefinitions(
        snapshot.customAttributeDefinitions.map((definition) => ({
          attributeKey: definition.key,
          name: definition.name,
          visibility: `${definition.sellerVisibility}/${definition.appVisibility}`,
          definitionJson: JSON.stringify(definition.raw),
          updatedAt: nowIso(),
        })),
      );

      this.db.replaceCatalogItemCache(buildCatalogItemCache(activeItems));

      const resolvedMappings = resolveMappings(
        snapshot.customAttributeDefinitions,
        this.db.getMappings(),
      );
      if (resolvedMappings.upserts.length > 0) {
        this.db.saveMappings(resolvedMappings.upserts);
      }

      if (resolvedMappings.missing.length > 0) {
        throw new Error(
          `Missing required Square custom attribute definitions: ${resolvedMappings.missing.join(", ")}`,
        );
      }

      const selectedCategories = this.db.getSelectedCategories();
      const selectedVariationNames = normalizeSelectedVariationNames(
        this.db.getJsonState<string[]>("selected_variation_names"),
      );
      const priceModifiers = this.db.getPriceModifierSettings();
      const rows = buildExportRows(
        activeItems,
        selectedCategories,
        resolvedMappings.byKey,
        selectedVariationNames,
        snapshot.images,
        new Map(
          this.db
            .getBrandLogos()
            .map((logo) => [normalizeLookupKey(logo.brandName), logo.relativePath] as const),
        ),
        this.db.getVintageNoteSettings(),
        this.db.getServingTemperatureSettings(),
        priceModifiers,
      );
      const columnOrder = normalizeExportColumnOrder(this.db.getJsonState<string[]>("export_column_order"), buildExportColumns(priceModifiers));
      const published = await publishExportBundle(
        this.config.exportDirectory,
        rows,
        columnOrder,
      );
      const spreadsheet = await this.google.writeRows(published.rows, columnOrder);

      this.db.replaceExportRows(toExportRowRecords(published.rows, syncRunId));
      this.db.setState("current_csv", published.csv);
      this.db.setJsonState("spreadsheet_state", spreadsheet);
      this.db.setState("last_successful_sync_at", nowIso());
      this.db.setState("last_sync_error", "");
      this.db.setState("sync_dirty", "0");
      this.db.finishSyncRun(syncRunId, "success", null, published.rows.length);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown sync failure";
      this.db.setState("last_failed_sync_at", nowIso());
      this.db.setState("last_sync_error", message);
      this.db.finishSyncRun(syncRunId, "error", message, null);
      throw error;
    }
  }
}

export function resolveMappings(
  definitions: SquareCustomAttributeDefinition[],
  existingMappings: MappingRecord[],
): ResolvedMappings {
  const definitionsByKey = new Map(definitions.map((definition) => [definition.key, definition]));
  const existingByMappingKey = new Map(
    existingMappings.map((mapping) => [mapping.mappingKey, mapping]),
  );
  const upserts: MappingRecord[] = [];
  const missing: string[] = [];
  const byKey = new Map<MappingKey, SquareCustomAttributeDefinition>();

  for (const descriptor of MAPPING_DESCRIPTORS) {
    const existing = existingByMappingKey.get(descriptor.key);
    const existingDefinition = existing ? definitionsByKey.get(existing.attributeKey) : undefined;
    if (existingDefinition) {
      byKey.set(descriptor.key, existingDefinition);
      continue;
    }

    const discovered = definitions.find((definition) =>
      descriptor.candidateNames.some(
        (candidate) => definition.name.localeCompare(candidate, undefined, { sensitivity: "accent" }) === 0,
      ),
    );

    if (!discovered) {
      if (descriptor.required === false) {
        continue;
      }
      missing.push(descriptor.label);
      continue;
    }

    byKey.set(descriptor.key, discovered);
    upserts.push({
      mappingKey: descriptor.key,
      attributeKey: discovered.key,
      attributeName: discovered.name,
      source: "auto",
      updatedAt: nowIso(),
    });
  }

  return { byKey, upserts, missing };
}

export function buildExportRows(
  items: SquareCatalogItem[],
  selectedCategories: CategoryRecord[],
  resolvedMappings: Map<MappingKey, SquareCustomAttributeDefinition>,
  selectedVariationNames: readonly string[] = [],
  images: readonly SquareCatalogImage[] = [],
  brandLogoPaths: ReadonlyMap<string, string> = new Map(),
  vintageNoteSettings: readonly VintageNoteSetting[] = [],
  servingTemperatureSettings: readonly ServingTemperatureSetting[] = [],
  priceModifiers: readonly Pick<PriceModifierSetting, "label" | "percentOff">[] = [],
): ExportRow[] {
  const selectedCategoryOrder = new Map(
    selectedCategories.map((category, index) => [category.squareId, { category, index }] as const),
  );
  const selectedVariationSet = new Set(normalizeSelectedVariationNames(selectedVariationNames));
  const imagesById = new Map(images.map((image) => [image.id, image] as const));
  const vintageNotesByVintage = new Map(
    vintageNoteSettings.map((setting) => [setting.vintage, setting] as const),
  );
  const servingTemperaturesByWineType = new Map(
    servingTemperatureSettings.map((setting) => [normalizeLookupKey(setting.wineType), setting] as const),
  );
  const rows: ExportRow[] = [];

  for (const item of items) {
    if (!isActiveCatalogItemObject(item.raw)) {
      continue;
    }

    const itemName = item.raw.item_data?.name?.trim() ?? "Untitled Product";
    const categoryIds = extractCategoryIds(item.raw);
    const matchedCategory = categoryIds
      .map((id) => selectedCategoryOrder.get(id))
      .filter((entry): entry is { category: CategoryRecord; index: number } => Boolean(entry))
      .sort((left, right) => left.index - right.index)[0];

    if (!matchedCategory) {
      continue;
    }

    const customAttributes = item.raw.custom_attribute_values ?? {};
    const variations = item.raw.item_data?.variations ?? [];

    const brandName = getItemCustomAttributeValue(customAttributes, resolvedMappings.get("brand"));
    const itemProductionDetails = getItemCustomAttributeValue(
      customAttributes,
      resolvedMappings.get("production_details"),
    );

    for (const variation of variations) {
      const variationName = variation.item_variation_data?.name?.trim() ?? "";
      const variationSku = variation.item_variation_data?.sku?.trim() ?? "";
      if (selectedVariationSet.size > 0 && !selectedVariationSet.has(variationName)) {
        continue;
      }
      const variationCustomAttributes = variation.custom_attribute_values ?? {};
      const productionDetails = parseProductionDetails(
        getItemCustomAttributeValue(
          variationCustomAttributes,
          resolvedMappings.get("production_details"),
        ) || itemProductionDetails,
      );
      const bottlePrice = priceFromMinorUnits(
        variation.item_variation_data?.price_money?.amount ?? null,
      );
      const vintage = extractVintageFromName(itemName);
      const residualSugar = parseMaybeNumber(
        getItemCustomAttributeValue(customAttributes, resolvedMappings.get("residual_sugar")),
      );
      const modifierValues = buildPriceModifierValues(bottlePrice, priceModifiers);

      rows.push({
        itemId: item.id,
        variationId: variation.id,
        productName: itemName,
        sku: variationSku,
        squareImageUrl: resolveSquareImageUrl(item.raw, variation, imagesById),
        imagePath: "",
        brand: brandName,
        brandLogoPath: brandLogoPaths.get(normalizeLookupKey(brandName)) ?? "",
        vintage,
        bottlingDate: productionDetails.bottlingDate,
        releaseDate: productionDetails.releaseDate,
        barrelsProduced: productionDetails.barrelsProduced,
        vineyardBlocks: productionDetails.vineyardBlocks,
        wineType: matchedCategory.category.name,
        servingTemperature: resolveServingTemperature(
          matchedCategory.category.name,
          servingTemperaturesByWineType,
        ),
        variation: variationName,
        varietalBreakdown: getItemCustomAttributeValue(
          customAttributes,
          resolvedMappings.get("varietal"),
        ),
        aging: getItemCustomAttributeValue(customAttributes, resolvedMappings.get("aging")),
        description:
          item.raw.item_data?.description?.trim() ||
          stripHtmlTags(item.raw.item_data?.description_html),
        tagLine: getItemCustomAttributeValue(
          customAttributes,
          resolvedMappings.get("tag_line"),
        ),
        productGroup: getItemCustomAttributeValue(
          customAttributes,
          resolvedMappings.get("product_group"),
        ),
        bottlePrice,
        vintageNotes: resolveVintageNotes(vintage, brandName, vintageNotesByVintage),
        pairings: getItemCustomAttributeValue(
          customAttributes,
          resolvedMappings.get("pairings"),
        ),
        aromas: getItemCustomAttributeValue(customAttributes, resolvedMappings.get("aromas")),
        abv: getItemCustomAttributeValue(customAttributes, resolvedMappings.get("abv")),
        residualSugar: residualSugar ?? "",
        priceModifiers: modifierValues,
      });
    }
  }

  return rows.sort((left, right) => {
    return (
      left.productName.localeCompare(right.productName) ||
      left.wineType.localeCompare(right.wineType) ||
      String(left.variationId).localeCompare(String(right.variationId))
    );
  });
}

function resolveVintageNotes(
  vintage: string,
  brandName: string,
  settingsByVintage: ReadonlyMap<string, VintageNoteSetting>,
): string {
  if (!vintage) {
    return "";
  }

  const setting = settingsByVintage.get(vintage);
  if (!setting) {
    return "";
  }

  if (setting.brands.length === 0) {
    return setting.note;
  }

  const brandKey = normalizeLookupKey(brandName);
  if (!brandKey) {
    return "";
  }

  const allowedBrandKeys = new Set(setting.brands.map((brand) => normalizeLookupKey(brand)));
  return allowedBrandKeys.has(brandKey) ? setting.note : "";
}

function resolveServingTemperature(
  wineType: string,
  settingsByWineType: ReadonlyMap<string, ServingTemperatureSetting>,
): string {
  const wineTypeKey = normalizeLookupKey(wineType);
  if (!wineTypeKey) {
    return "";
  }

  return settingsByWineType.get(wineTypeKey)?.value ?? "";
}

function parseProductionDetails(value: string): {
  bottlingDate: string;
  releaseDate: string;
  barrelsProduced: string;
  vineyardBlocks: string;
} {
  const details = {
    bottlingDate: "",
    releaseDate: "",
    barrelsProduced: "",
    vineyardBlocks: "",
  };

  if (!value) {
    return details;
  }

  for (const segment of value.split("|")) {
    const trimmedSegment = segment.trim();
    if (!trimmedSegment) {
      continue;
    }

    const separatorIndex = trimmedSegment.indexOf(":");
    if (separatorIndex < 0) {
      continue;
    }

    const rawKey = trimmedSegment.slice(0, separatorIndex).trim();
    const rawValue = trimmedSegment.slice(separatorIndex + 1).trim();
    const key = normalizeLookupKey(rawKey).replace(/[^a-z0-9]/g, "");

    switch (key) {
      case "bd":
      case "bottlingdate":
      case "hd":
      case "harvestdate":
        details.bottlingDate = rawValue;
        break;
      case "rd":
      case "releasedate":
        details.releaseDate = rawValue;
        break;
      case "bp":
      case "barrelsproduced":
        details.barrelsProduced = rawValue;
        break;
      case "vb":
      case "vineyardblocks":
        details.vineyardBlocks = rawValue;
        break;
      default:
        break;
    }
  }

  return details;
}

function buildPriceModifierValues(
  basePrice: number | "",
  priceModifiers: readonly Pick<PriceModifierSetting, "label" | "percentOff">[],
): Record<string, number | ""> {
  const values: Record<string, number | ""> = {};
  const seen = new Set<string>();

  for (const modifier of priceModifiers) {
    const label = modifier.label.trim();
    if (!label || seen.has(label)) {
      continue;
    }
    seen.add(label);

    if (typeof basePrice !== "number") {
      values[label] = "";
      continue;
    }

    const adjusted = Number((basePrice * (1 - modifier.percentOff / 100)).toFixed(2));
    values[label] = Object.is(adjusted, -0) ? 0 : adjusted;
  }

  return values;
}

export function normalizeSelectedVariationNames(
  candidateNames: readonly string[] | null | undefined,
): string[] {
  const normalized: string[] = [];

  for (const value of candidateNames ?? []) {
    const clean = value.trim();
    if (!clean || normalized.includes(clean)) {
      continue;
    }
    normalized.push(clean);
  }

  return normalized;
}

export function extractCategoryIds(item: { item_data?: { category_id?: string; categories?: Array<{ id?: string } | string> } }): string[] {
  const ids = new Set<string>();
  if (item.item_data?.category_id) {
    ids.add(item.item_data.category_id);
  }

  for (const category of item.item_data?.categories ?? []) {
    if (typeof category === "string") {
      ids.add(category);
    } else if (category?.id) {
      ids.add(category.id);
    }
  }

  return [...ids];
}

function buildCatalogItemCache(items: SquareCatalogItem[]): CatalogItemCacheRecord[] {
  return items
    .filter((item) => isActiveCatalogItemObject(item.raw))
    .map((item) => ({
    itemId: item.id,
    itemName: item.raw.item_data?.name?.trim() ?? "Untitled Product",
    categoryIdsJson: JSON.stringify(extractCategoryIds(item.raw)),
    itemJson: JSON.stringify(item.raw),
    updatedAt: nowIso(),
  }));
}

function resolveSquareImageUrl(
  item: SquareCatalogObject,
  variation: SquareCatalogObject,
  imagesById: Map<string, SquareCatalogImage>,
): string {
  const imageIds = [
    ...(variation.item_variation_data?.image_ids ?? []),
    ...(item.item_data?.image_ids ?? []),
  ];

  for (const imageId of imageIds) {
    const image = imagesById.get(imageId);
    if (image?.url) {
      return image.url;
    }
  }

  return "";
}

function toExportRowRecords(rows: ExportRow[], syncRunId: string): ExportRowRecord[] {
  return rows.map((row) => ({
    itemId: row.itemId,
    variationId: row.variationId,
    rowJson: JSON.stringify(row),
    updatedAt: nowIso(),
    syncRunId,
  }));
}

export function exportPreviewSummary(rowCount: number): string {
  return `${rowCount} row${rowCount === 1 ? "" : "s"}`;
}
