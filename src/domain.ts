export const EXPORT_COLUMNS = [
  "Product Name",
  "SKU",
  "Square Image URL",
  "Image Path",
  "Brand",
  "Brand Logo",
  "Vintage",
  "Bottling Date",
  "Release Date",
  "Barrels Produced",
  "Vineyard Blocks",
  "Wine Type",
  "Serving Temperature",
  "Variation",
  "Varietal Breakdown",
  "Aging",
  "Description",
  "Tag Line",
  "Product Group",
  "Price",
  "Vintage Notes",
  "Pairings",
  "Aromas",
  "ABV",
  "Residual Sugar",
] as const;

export type BaseExportColumn = (typeof EXPORT_COLUMNS)[number];
export type ExportColumn = string;

export type MappingKey =
  | "brand"
  | "vintage"
  | "varietal"
  | "aging"
  | "tag_line"
  | "product_group"
  | "vintage_notes"
  | "production_details"
  | "pairings"
  | "aromas"
  | "abv"
  | "residual_sugar";

export type ExtraWineFieldKey =
  | "harvest_date"
  | "release_date"
  | "quantity_produced"
  | "vintage_block"
  | "drinking_window";

export interface MappingDescriptor {
  key: MappingKey;
  label: string;
  candidateNames: string[];
  required?: boolean;
}

export interface ExtraWineFieldDescriptor {
  key: ExtraWineFieldKey;
  label: string;
  squareKey: string;
}

export interface PriceModifierSetting {
  label: string;
  percentOff: number;
  updatedAt: string;
}

export interface ServingTemperatureSetting {
  wineType: string;
  value: string;
  updatedAt: string;
}

export interface ExportRow {
  itemId: string;
  variationId: string;
  productName: string;
  sku: string;
  squareImageUrl: string;
  imagePath: string;
  brand: string;
  brandLogoPath: string;
  vintage: string;
  bottlingDate: string;
  releaseDate: string;
  barrelsProduced: string;
  vineyardBlocks: string;
  wineType: string;
  servingTemperature: string;
  variation: string;
  varietalBreakdown: string;
  aging: string;
  description: string;
  tagLine: string;
  productGroup: string;
  bottlePrice: number | "";
  vintageNotes: string;
  pairings: string;
  aromas: string;
  abv: string;
  residualSugar: number | "";
  priceModifiers: Record<string, number | "">;
}

export interface SpreadsheetState {
  spreadsheetId: string;
  spreadsheetUrl: string;
  sheetId: number;
}

export const MAPPING_DESCRIPTORS: MappingDescriptor[] = [
  { key: "brand", label: "Brand / Vendor", candidateNames: ["Brand", "Vendor"] },
  { key: "varietal", label: "Varietal", candidateNames: ["Varietal"] },
  { key: "aging", label: "Aging", candidateNames: ["Aging"] },
  { key: "tag_line", label: "Tag Line", candidateNames: ["Tag Line"] },
  { key: "product_group", label: "Product Group", candidateNames: ["Product Group"] },
  {
    key: "production_details",
    label: "Production Details",
    candidateNames: ["Production Details"],
    required: false,
  },
  { key: "pairings", label: "Pairings", candidateNames: ["Pairings"] },
  { key: "aromas", label: "Aromas", candidateNames: ["Aromas"] },
  { key: "abv", label: "ABV", candidateNames: ["ABV"] },
  {
    key: "residual_sugar",
    label: "Residual Sugar (g/l)",
    candidateNames: ["Residual Sugar (g/l)"],
  },
];

export const EXTRA_WINE_FIELDS: ExtraWineFieldDescriptor[] = [
  { key: "harvest_date", label: "Harvest Date", squareKey: "rack_pull_harvest_date" },
  { key: "release_date", label: "Release Date", squareKey: "rack_pull_release_date" },
  {
    key: "quantity_produced",
    label: "Quantity Produced",
    squareKey: "rack_pull_quantity_produced",
  },
  { key: "vintage_block", label: "Vintage Block", squareKey: "rack_pull_vintage_block" },
  {
    key: "drinking_window",
    label: "Drinking Window",
    squareKey: "rack_pull_drinking_window",
  },
];

export function normalizeVintage(value: string | null | undefined): string {
  if (!value) {
    return "";
  }

  const normalized = value.trim().toUpperCase();

  if (normalized === "NV" || normalized === "N/V") {
    return "N/V";
  }

  return value.trim();
}

export function extractVintageFromName(name: string): string {
  const match = name.match(/\b(19\d{2}|20\d{2}|N\/V|NV)\b/i);
  return normalizeVintage(match?.[1]);
}

export function stripHtmlTags(value: string | null | undefined): string {
  if (!value) {
    return "";
  }

  return value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export function priceFromMinorUnits(amount: number | null | undefined): number | "" {
  if (typeof amount !== "number" || Number.isNaN(amount)) {
    return "";
  }

  return Number((amount / 100).toFixed(2));
}

export function rowToCells(row: ExportRow): Array<string | number> {
  return rowToCellsForColumns(row, buildExportColumns());
}

export function toCsv(rows: ExportRow[]): string {
  return toCsvForColumns(rows, buildExportColumns());
}

export function toDataMergeCsv(rows: ExportRow[], columns: readonly ExportColumn[]): string {
  return toCsvForColumns(rows, columns, {
    mergeImageHeaders: new Map<string, string>([
      ["Image Path", "@Image Path"],
      ["Brand Logo", "@Brand Logo"],
    ]),
  });
}

export function buildExportColumns(
  priceModifiers: readonly Pick<PriceModifierSetting, "label">[] = [],
): ExportColumn[] {
  const modifierColumns = normalizePriceModifierLabels(priceModifiers.map((modifier) => modifier.label));
  const columns: ExportColumn[] = [];

  for (const column of EXPORT_COLUMNS) {
    columns.push(column);
    if (column === "Price") {
      columns.push(...modifierColumns);
    }
  }

  return columns;
}

export function normalizeExportColumnOrder(
  candidateOrder: readonly string[] | null | undefined,
  availableColumns: readonly ExportColumn[] = buildExportColumns(),
): ExportColumn[] {
  const valid = new Set<ExportColumn>(availableColumns);
  const normalized: ExportColumn[] = [];

  for (const value of candidateOrder ?? []) {
    const candidate =
      value === "Bottle Price"
        ? "Price"
        : value === "Available in"
          ? "Variation"
          : value === "Harvest Date"
            ? "Bottling Date"
            : value;
    if (!valid.has(candidate as ExportColumn)) {
      continue;
    }

    const column = candidate as ExportColumn;
    if (!normalized.includes(column)) {
      normalized.push(column);
    }
  }

  for (const column of availableColumns) {
    if (!normalized.includes(column)) {
      normalized.push(column);
    }
  }

  return normalized;
}

export function rowToCellsForColumns(
  row: ExportRow,
  columns: readonly ExportColumn[],
): Array<string | number> {
  return columns.map((column) => valueForColumn(row, column));
}

export function toCsvForColumns(
  rows: ExportRow[],
  columns: readonly ExportColumn[],
  options: {
    mergeImageHeaders?: Map<string, string>;
  } = {},
): string {
  const headers = columns.map((column) => options.mergeImageHeaders?.get(column) ?? column);
  const lines = [headers.join(",")];

  for (const row of rows) {
    const cells = rowToCellsForColumns(row, columns).map((value) => escapeCsv(value));
    lines.push(cells.join(","));
  }

  return `${lines.join("\n")}\n`;
}

function valueForColumn(row: ExportRow, column: ExportColumn): string | number {
  switch (column) {
    case "Product Name":
      return row.productName;
    case "SKU":
      return row.sku;
    case "Square Image URL":
      return row.squareImageUrl;
    case "Image Path":
      return row.imagePath;
    case "Brand":
      return row.brand;
    case "Brand Logo":
      return row.brandLogoPath;
    case "Vintage":
      return row.vintage;
    case "Bottling Date":
      return row.bottlingDate;
    case "Release Date":
      return row.releaseDate;
    case "Barrels Produced":
      return row.barrelsProduced;
    case "Vineyard Blocks":
      return row.vineyardBlocks;
    case "Wine Type":
      return row.wineType;
    case "Serving Temperature":
      return row.servingTemperature;
    case "Variation":
      return row.variation;
    case "Varietal Breakdown":
      return row.varietalBreakdown;
    case "Aging":
      return row.aging;
    case "Description":
      return row.description;
    case "Tag Line":
      return row.tagLine;
    case "Product Group":
      return row.productGroup;
    case "Price":
      return row.bottlePrice;
    case "Vintage Notes":
      return row.vintageNotes;
    case "Pairings":
      return row.pairings;
    case "Aromas":
      return row.aromas;
    case "ABV":
      return row.abv;
    case "Residual Sugar":
      return row.residualSugar;
    default:
      return row.priceModifiers?.[column] ?? "";
  }
}

function normalizePriceModifierLabels(labels: readonly string[]): string[] {
  const normalized: string[] = [];
  const reserved = new Set(EXPORT_COLUMNS.map((column) => column.toLocaleLowerCase()));

  for (const label of labels) {
    const clean = label.trim();
    if (!clean || reserved.has(clean.toLocaleLowerCase())) {
      continue;
    }

    if (!normalized.some((existing) => existing.localeCompare(clean, undefined, { sensitivity: "accent" }) === 0)) {
      normalized.push(clean);
    }
  }

  return normalized;
}

function escapeCsv(value: string | number): string {
  if (typeof value === "number") {
    return String(value);
  }

  const normalized = value.replace(/\r?\n/g, " ").trim();
  if (!/[,"\n]/.test(normalized)) {
    return normalized;
  }

  return `"${normalized.replaceAll('"', '""')}"`;
}
