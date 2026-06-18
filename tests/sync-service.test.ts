import { describe, expect, test } from "bun:test";
import {
  buildExportColumns,
  extractVintageFromName,
  normalizeExportColumnOrder,
  normalizeVintage,
  rowToCellsForColumns,
  toDataMergeCsv,
  toCsvForColumns,
} from "../src/domain";
import {
  buildExportRows,
  extractCategoryIds,
  normalizeSelectedVariationNames,
  resolveMappings,
} from "../src/services/sync-service";
import type { MappingRecord } from "../src/database";
import {
  collectReferencedCategoryIds,
  getItemCustomAttributeValue,
  isActiveCatalogItemObject,
  type SquareCatalogItem,
  type SquareCustomAttributeDefinition,
} from "../src/integrations/square";

describe("vintage parsing", () => {
  test("normalizes NV variants", () => {
    expect(normalizeVintage("NV")).toBe("N/V");
    expect(normalizeVintage("N/V")).toBe("N/V");
  });

  test("extracts a four digit year when present", () => {
    expect(extractVintageFromName("Winery Chardonnay 2021")).toBe("2021");
  });

  test("extracts non vintage marker when present", () => {
    expect(extractVintageFromName("Sparkling Rose NV")).toBe("N/V");
  });
});

describe("mapping resolution", () => {
  test("falls back to auto discovery when a stored mapping is stale", () => {
    const definitions = [
      definition("brand_key", "Brand"),
      definition("vintage_key", "Vintage"),
      definition("varietal_key", "Varietal"),
      definition("aging_key", "Aging"),
      definition("tag_key", "Tag Line"),
      definition("group_key", "Product Group"),
      definition("notes_key", "Vintage Notes"),
      definition("pairings_key", "Pairings"),
      definition("aromas_key", "Aromas"),
      definition("abv_key", "ABV"),
      definition("residual_key", "Residual Sugar (g/l)"),
    ];
    const existing: MappingRecord[] = [
      {
        mappingKey: "brand",
        attributeKey: "missing_key",
        attributeName: "Brand",
        source: "manual",
        updatedAt: "2026-01-01T00:00:00Z",
      },
    ];

    const resolved = resolveMappings(definitions, existing);
    expect(resolved.missing).toHaveLength(0);
    expect(resolved.byKey.get("brand")?.key).toBe("brand_key");
    expect(resolved.upserts.some((entry) => entry.mappingKey === "brand")).toBeTrue();
  });

  test("does not require optional vintage notes mapping", () => {
    const definitions = [
      definition("brand_key", "Brand"),
      definition("vintage_key", "Vintage"),
      definition("varietal_key", "Varietal"),
      definition("aging_key", "Aging"),
      definition("tag_key", "Tag Line"),
      definition("group_key", "Product Group"),
      definition("pairings_key", "Pairings"),
      definition("aromas_key", "Aromas"),
      definition("abv_key", "ABV"),
      definition("residual_key", "Residual Sugar (g/l)"),
    ];

    const resolved = resolveMappings(definitions, []);
    expect(resolved.missing).toHaveLength(0);
    expect(resolved.byKey.has("vintage_notes")).toBeFalse();
  });

  test("does not require optional vintage mapping", () => {
    const definitions = [
      definition("brand_key", "Brand"),
      definition("varietal_key", "Varietal"),
      definition("aging_key", "Aging"),
      definition("tag_key", "Tag Line"),
      definition("group_key", "Product Group"),
      definition("pairings_key", "Pairings"),
      definition("aromas_key", "Aromas"),
      definition("abv_key", "ABV"),
      definition("residual_key", "Residual Sugar (g/l)"),
    ];

    const resolved = resolveMappings(definitions, []);
    expect(resolved.missing).toHaveLength(0);
    expect(resolved.byKey.has("vintage")).toBeFalse();
  });
});

describe("export row shaping", () => {
  test("treats archived Square items as inactive", () => {
    expect(
      isActiveCatalogItemObject({
        id: "item-1",
        type: "ITEM",
        is_deleted: false,
        item_data: {
          name: "Archived Wine",
          is_archived: true,
        },
      }),
    ).toBeFalse();

    expect(
      isActiveCatalogItemObject({
        id: "item-2",
        type: "ITEM",
        is_deleted: false,
        item_data: {
          name: "Live Wine",
          is_archived: false,
        },
      }),
    ).toBeTrue();
  });

  test("builds one row per variation and uses selected category order", () => {
    const mappings = new Map(
      [
        definition("brand_key", "Brand"),
        definition("vintage_key", "Vintage"),
        definition("varietal_key", "Varietal"),
        definition("aging_key", "Aging"),
        definition("tag_key", "Tag Line"),
        definition("group_key", "Product Group"),
        definition("production_key", "Production Details"),
        definition("notes_key", "Vintage Notes"),
        definition("pairings_key", "Pairings"),
        definition("aromas_key", "Aromas"),
        definition("abv_key", "ABV"),
        definition("residual_key", "Residual Sugar (g/l)"),
      ].map((entry) => [mappingKeyForDefinition(entry.name), entry] as const),
    );

    const images = [
      {
        id: "image-1",
        raw: {
          id: "image-1",
          type: "IMAGE",
          image_data: {
            name: "Hero Image",
            url: "https://images.example.com/hero.jpg",
          },
        },
        url: "https://images.example.com/hero.jpg",
        name: "Hero Image",
      },
    ];
    const items: SquareCatalogItem[] = [
      {
        id: "item-1",
        raw: {
          id: "item-1",
          type: "ITEM",
          custom_attribute_values: {
            brand_key: { string_value: "Domaine Test" },
            varietal_key: { string_value: "Chardonnay" },
            aging_key: { string_value: "12 months oak" },
            tag_key: { string_value: "Bright and lifted" },
            group_key: { string_value: "Estate" },
            production_key: {
              string_value:
                "BD:September, 2026 | RD:October, 2026 | BP:18 | VB:Block 3, Block 7",
            },
            notes_key: { string_value: "Structured vintage" },
            pairings_key: { string_value: "Shellfish" },
            aromas_key: { string_value: "Lemon peel" },
            abv_key: { string_value: "13.5%" },
            residual_key: { number_value: "2.4" },
          },
          item_data: {
            name: "Chardonnay Reserve 2020",
            description: "Stone fruit and citrus.",
            category_id: "white",
            image_ids: ["image-1"],
            categories: [{ id: "staff-picks" }],
            variations: [
              {
                id: "var-1",
                type: "ITEM_VARIATION",
                item_variation_data: {
                  name: "Bottle",
                  sku: "CHARD-BTL",
                  price_money: { amount: 2800 },
                },
              },
              {
                id: "var-2",
                type: "ITEM_VARIATION",
                item_variation_data: {
                  name: "Magnum",
                  sku: "CHARD-MAG",
                  price_money: { amount: 5400 },
                },
              },
            ],
          },
        },
      },
    ];

    const rows = buildExportRows(
      items,
      [
        { squareId: "staff-picks", name: "Staff Picks", sortOrder: 1, selected: true },
        { squareId: "white", name: "White", sortOrder: 2, selected: true },
      ],
      mappings,
      [],
      images,
      new Map([["domaine test", "brands/Domaine Test.svg"]]),
    );

    expect(rows).toHaveLength(2);
    expect(rows[0]?.wineType).toBe("Staff Picks");
    expect(rows[0]?.bottlingDate).toBe("September, 2026");
    expect(rows[0]?.releaseDate).toBe("October, 2026");
    expect(rows[0]?.barrelsProduced).toBe("18");
    expect(rows[0]?.vineyardBlocks).toBe("Block 3, Block 7");
    expect(rows[0]?.servingTemperature).toBe("");
    expect(rows[0]?.variation).toBe("Bottle");
    expect(rows[0]?.sku).toBe("CHARD-BTL");
    expect(rows[0]?.squareImageUrl).toBe("https://images.example.com/hero.jpg");
    expect(rows[0]?.brandLogoPath).toBe("brands/Domaine Test.svg");
    expect(rows[0]?.vintage).toBe("2020");
    expect(rows[0]?.bottlePrice).toBe(28);
    expect(rows[0]?.priceModifiers).toEqual({});
    expect(rows[1]?.sku).toBe("CHARD-MAG");
    expect(rows[1]?.bottlePrice).toBe(54);
  });

  test("skips archived items when building export rows", () => {
    const rows = buildExportRows(
      [
        {
          id: "item-live",
          raw: {
            id: "item-live",
            type: "ITEM",
            item_data: {
              name: "Live Wine 2024",
              category_id: "white",
              is_archived: false,
              variations: [
                {
                  id: "var-live",
                  type: "ITEM_VARIATION",
                  item_variation_data: { name: "Bottle", price_money: { amount: 3200 } },
                },
              ],
            },
          },
        },
        {
          id: "item-archived",
          raw: {
            id: "item-archived",
            type: "ITEM",
            item_data: {
              name: "Archived Wine 2023",
              category_id: "white",
              is_archived: true,
              variations: [
                {
                  id: "var-archived",
                  type: "ITEM_VARIATION",
                  item_variation_data: { name: "Bottle", price_money: { amount: 1900 } },
                },
              ],
            },
          },
        },
      ],
      [{ squareId: "white", name: "White", sortOrder: 1, selected: true }],
      new Map(),
    );

    expect(rows).toHaveLength(1);
    expect(rows[0]?.productName).toBe("Live Wine 2024");
  });

  test("fills vintage notes from saved per-vintage settings and respects brand filters", () => {
    const mappings = new Map(
      [
        definition("brand_key", "Brand"),
        definition("varietal_key", "Varietal"),
      ].map((entry) => [mappingKeyForDefinition(entry.name), entry] as const),
    );

    const rows = buildExportRows(
      [
        {
          id: "item-1",
          raw: {
            id: "item-1",
            type: "ITEM",
            custom_attribute_values: {
              brand_key: { string_value: "Domaine Test" },
            },
            item_data: {
              name: "Chardonnay Reserve 2020",
              category_id: "white",
              variations: [
                {
                  id: "var-1",
                  type: "ITEM_VARIATION",
                  item_variation_data: {
                    name: "Bottle",
                    price_money: { amount: 2800 },
                  },
                },
              ],
            },
          },
        },
        {
          id: "item-2",
          raw: {
            id: "item-2",
            type: "ITEM",
            custom_attribute_values: {
              brand_key: { string_value: "Another Winery" },
            },
            item_data: {
              name: "Pinot Noir 2020",
              category_id: "red",
              variations: [
                {
                  id: "var-2",
                  type: "ITEM_VARIATION",
                  item_variation_data: {
                    name: "Bottle",
                    price_money: { amount: 3200 },
                  },
                },
              ],
            },
          },
        },
      ],
      [
        { squareId: "white", name: "White", sortOrder: 1, selected: true },
        { squareId: "red", name: "Red", sortOrder: 2, selected: true },
      ],
      mappings,
      [],
      [],
      new Map(),
      [
        {
          vintage: "2020",
          note: "Warm year with concentrated fruit.",
          brands: ["Domaine Test"],
          updatedAt: "2026-04-15T00:00:00Z",
        },
      ],
      [],
    );

    expect(rows).toHaveLength(2);
    expect(rows[0]?.brand).toBe("Domaine Test");
    expect(rows[0]?.vintageNotes).toBe("Warm year with concentrated fruit.");
    expect(rows[1]?.brand).toBe("Another Winery");
    expect(rows[1]?.vintageNotes).toBe("");
  });

  test("fills serving temperature from saved per-wine-type settings", () => {
    const rows = buildExportRows(
      [
        {
          id: "item-1",
          raw: {
            id: "item-1",
            type: "ITEM",
            item_data: {
              name: "Chardonnay Reserve 2020",
              category_id: "white",
              variations: [
                {
                  id: "var-1",
                  type: "ITEM_VARIATION",
                  item_variation_data: {
                    name: "Bottle",
                    price_money: { amount: 2800 },
                  },
                },
              ],
            },
          },
        },
      ],
      [{ squareId: "white", name: "White", sortOrder: 1, selected: true }],
      new Map(),
      [],
      [],
      new Map(),
      [],
      [
        {
          wineType: "White",
          value: "8-10°C / 46-50°F",
          updatedAt: "2026-04-15T00:00:00Z",
        },
      ],
    );

    expect(rows[0]?.servingTemperature).toBe("8-10°C / 46-50°F");
  });

  test("splits production details into export columns and allows blanks", () => {
    const rows = buildExportRows(
      [
        {
          id: "item-1",
          raw: {
            id: "item-1",
            type: "ITEM",
            custom_attribute_values: {
              production_key: {
                string_value:
                  "BD:September, 2026 | RD: | BP:18 | VB:Block 3, Block 7 | Unknown:ignored",
              },
            },
            item_data: {
              name: "Chardonnay Reserve 2020",
              category_id: "white",
              variations: [
                {
                  id: "var-1",
                  type: "ITEM_VARIATION",
                  item_variation_data: {
                    name: "Bottle",
                    price_money: { amount: 2800 },
                  },
                },
              ],
            },
          },
        },
      ],
      [{ squareId: "white", name: "White", sortOrder: 1, selected: true }],
      new Map([[ "production_details", definition("production_key", "Production Details") ]]),
    );

    expect(rows[0]?.bottlingDate).toBe("September, 2026");
    expect(rows[0]?.releaseDate).toBe("");
    expect(rows[0]?.barrelsProduced).toBe("18");
    expect(rows[0]?.vineyardBlocks).toBe("Block 3, Block 7");
  });

  test("prefers variation-level production details over item-level details", () => {
    const rows = buildExportRows(
      [
        {
          id: "item-1",
          raw: {
            id: "item-1",
            type: "ITEM",
            custom_attribute_values: {
              production_key: {
                string_value:
                  "BD:Item fallback | RD:Item release | BP:12 | VB:Item Block",
              },
            },
            item_data: {
              name: "Sanglier Noble 2012",
              category_id: "dessert",
              variations: [
                {
                  id: "var-1",
                  type: "ITEM_VARIATION",
                  custom_attribute_values: {
                    "Square:production_key": {
                      string_value:
                        "Bottling Date:September, 2026 | Release Date: | Barrels Produced:18 | Vineyard Blocks:Block 3, Block 7",
                    },
                  },
                  item_variation_data: {
                    name: "Bottle (750ml)",
                    price_money: { amount: 7200 },
                  },
                },
              ],
            },
          },
        },
      ],
      [{ squareId: "dessert", name: "Dessert", sortOrder: 1, selected: true }],
      new Map([["production_details", definition("production_key", "Production Details")]]),
    );

    expect(rows[0]?.bottlingDate).toBe("September, 2026");
    expect(rows[0]?.releaseDate).toBe("");
    expect(rows[0]?.barrelsProduced).toBe("18");
    expect(rows[0]?.vineyardBlocks).toBe("Block 3, Block 7");
  });

  test("adds configured price modifier columns from the base price", () => {
    const rows = buildExportRows(
      [
        {
          id: "item-1",
          raw: {
            id: "item-1",
            type: "ITEM",
            item_data: {
              name: "Chardonnay Reserve 2020",
              category_id: "white",
              variations: [
                {
                  id: "var-1",
                  type: "ITEM_VARIATION",
                  item_variation_data: {
                    name: "Bottle",
                    price_money: { amount: 2800 },
                  },
                },
              ],
            },
          },
        },
      ],
      [{ squareId: "white", name: "White", sortOrder: 1, selected: true }],
      new Map(),
      [],
      [],
      new Map(),
      [],
      [],
      [
        {
          label: "Member Price",
          percentOff: 10,
        },
      ],
    );

    expect(rows[0]?.priceModifiers).toEqual({
      "Member Price": 25.2,
    });
  });

  test("extracts both legacy and multi-category category ids", () => {
    expect(
      extractCategoryIds({
        item_data: {
          category_id: "white",
          categories: [{ id: "featured" }, "staff-picks"],
        },
      }),
    ).toEqual(["white", "featured", "staff-picks"]);
  });

  test("filters exported rows to selected variation names", () => {
    const mappings = new Map(
      [
        definition("brand_key", "Brand"),
        definition("varietal_key", "Varietal"),
        definition("aging_key", "Aging"),
        definition("tag_key", "Tag Line"),
        definition("group_key", "Product Group"),
        definition("pairings_key", "Pairings"),
        definition("aromas_key", "Aromas"),
        definition("abv_key", "ABV"),
        definition("residual_key", "Residual Sugar (g/l)"),
      ].map((entry) => [mappingKeyForDefinition(entry.name), entry] as const),
    );

    const rows = buildExportRows(
      [
        {
          id: "item-1",
          raw: {
            id: "item-1",
            type: "ITEM",
            item_data: {
              name: "Mulled Wine",
              category_id: "winter",
              variations: [
                {
                  id: "var-1",
                  type: "ITEM_VARIATION",
                  item_variation_data: {
                    name: "Glass",
                    sku: "MULLED-GLASS",
                    image_ids: ["image-glass"],
                    price_money: { amount: 1200 },
                  },
                },
                {
                  id: "var-2",
                  type: "ITEM_VARIATION",
                  item_variation_data: {
                    name: "Growler",
                    sku: "MULLED-GROWLER",
                    price_money: { amount: 3400 },
                  },
                },
              ],
            },
          },
        },
      ],
      [{ squareId: "winter", name: "Winter Warmers", sortOrder: 1, selected: true }],
      mappings,
      ["Growler"],
      [
        {
          id: "image-glass",
          url: "https://images.example.com/glass.jpg",
          name: "Mulled Wine Glass",
          raw: {
            id: "image-glass",
            type: "IMAGE",
            image_data: {
              name: "Mulled Wine Glass",
              url: "https://images.example.com/glass.jpg",
            },
          },
        },
      ],
    );

    expect(rows).toHaveLength(1);
    expect(rows[0]?.variationId).toBe("var-2");
    expect(rows[0]?.variation).toBe("Growler");
  });

  test("normalizes selected variation names", () => {
    expect(
      normalizeSelectedVariationNames([" Bottle ", "", "Magnum", "Bottle", "Magnum"]),
    ).toEqual(["Bottle", "Magnum"]);
  });

  test("collects only category ids referenced by items", () => {
    const ids = collectReferencedCategoryIds([
      {
        id: "item-1",
        raw: {
          id: "item-1",
          type: "ITEM",
          item_data: {
            category_id: "white",
            categories: [{ id: "featured" }, "staff-picks"],
          },
        },
      },
      {
        id: "item-2",
        raw: {
          id: "item-2",
          type: "ITEM",
          item_data: {
            category_id: "red",
          },
        },
      },
    ]);

    expect([...ids]).toEqual(["white", "featured", "staff-picks", "red"]);
  });

  test("reads custom attribute values from Square-prefixed keys", () => {
    const definitionValue = definition("varietal_key", "Varietal");
    const value = getItemCustomAttributeValue(
      {
        "Square:varietal_key": {
          key: "Square:varietal_key",
          name: "Varietal",
          string_value: "Merlot",
          custom_attribute_definition_id: definitionValue.id,
        },
      },
      definitionValue,
    );

    expect(value).toBe("Merlot");
  });

  test("decodes selection custom attribute values to their names", () => {
    const brandDefinition: SquareCustomAttributeDefinition = {
      id: "brand_def_id",
      key: "brand_key",
      name: "Brand",
      sellerVisibility: "SELLER_VISIBILITY_READ_WRITE_VALUES",
      appVisibility: "APP_VISIBILITY_READ_WRITE_VALUES",
      raw: {
        id: "brand_def_id",
        type: "CUSTOM_ATTRIBUTE_DEFINITION",
        custom_attribute_definition_data: {
          key: "brand_key",
          name: "Brand",
          selection_config: {
            allowed_selections: [
              { uid: "uid_1", name: "Stone Tower Winery" },
              { uid: "uid_2", name: "Wild Boar Cellars" },
            ],
          },
        },
      },
    };

    const value = getItemCustomAttributeValue(
      {
        "Square:brand_key": {
          key: "Square:brand_key",
          name: "Brand",
          selection_uid_values: ["uid_1"],
          custom_attribute_definition_id: "brand_def_id",
        },
      },
      brandDefinition,
    );

    expect(value).toBe("Stone Tower Winery");
  });

  test("supports a custom export column order", () => {
    const row = {
      itemId: "item-1",
      variationId: "var-1",
      productName: "Wine A",
      sku: "WINE-A-BTL",
      squareImageUrl: "https://images.example.com/wine-a.jpg",
      imagePath: "2021/Wine A.jpg",
      brand: "Stone Tower Winery",
      brandLogoPath: "brands/Stone Tower Winery.svg",
      vintage: "2021",
      bottlingDate: "September, 2026",
      releaseDate: "October, 2026",
      barrelsProduced: "18",
      vineyardBlocks: "Block 3, Block 7",
      wineType: "White",
      servingTemperature: "8-10°C / 46-50°F",
      variation: "Bottle",
      varietalBreakdown: "Chardonnay",
      aging: "12 months oak",
      description: "Test",
      tagLine: "Fresh",
      productGroup: "Reserve",
      bottlePrice: 24,
      vintageNotes: "",
      pairings: "Fish",
      aromas: "Citrus",
      abv: "13.2",
      residualSugar: 1.5,
      priceModifiers: {
        "Member Price": 21.6,
      },
    } as const;
    const order = normalizeExportColumnOrder(
      [
        "Brand",
        "Brand Logo",
        "Product Name",
        "SKU",
        "Bottling Date",
        "Release Date",
        "Barrels Produced",
        "Vineyard Blocks",
        "Serving Temperature",
        "Price",
        "Member Price",
      ],
      buildExportColumns([{ label: "Member Price" }]),
    );

    expect(rowToCellsForColumns(row, order).slice(0, 11)).toEqual([
      "Stone Tower Winery",
      "brands/Stone Tower Winery.svg",
      "Wine A",
      "WINE-A-BTL",
      "September, 2026",
      "October, 2026",
      "18",
      "Block 3, Block 7",
      "8-10°C / 46-50°F",
      24,
      21.6,
    ]);

    const csv = toCsvForColumns([row], order);
    expect(
      csv.startsWith(
        "Brand,Brand Logo,Product Name,SKU,Bottling Date,Release Date,Barrels Produced,Vineyard Blocks,Serving Temperature,Price,Member Price,",
      ),
    ).toBeTrue();
  });

  test("maps legacy bottle price column settings to price", () => {
    expect(normalizeExportColumnOrder(["Bottle Price", "Product Name"]).slice(0, 2)).toEqual([
      "Price",
      "Product Name",
    ]);
  });

  test("appends price modifiers after Price in the default export columns", () => {
    expect(
      buildExportColumns([{ label: "Member Price" }, { label: "Trade Price" }]).slice(17, 22),
    ).toEqual([
      "Tag Line",
      "Product Group",
      "Price",
      "Member Price",
      "Trade Price",
    ]);
  });

  test("formats the published csv for indesign image merge", () => {
    const row = {
      itemId: "item-1",
      variationId: "var-1",
      productName: "Wine A",
      sku: "WINE-A-BTL",
      squareImageUrl: "https://images.example.com/wine-a.jpg",
      imagePath: "2021/Wine A.jpg",
      brand: "Stone Tower Winery",
      brandLogoPath: "brands/Stone Tower Winery.svg",
      vintage: "2021",
      bottlingDate: "",
      releaseDate: "",
      barrelsProduced: "",
      vineyardBlocks: "",
      wineType: "White",
      servingTemperature: "",
      variation: "Bottle",
      varietalBreakdown: "Chardonnay",
      aging: "12 months oak",
      description: "Test",
      tagLine: "Fresh",
      productGroup: "Reserve",
      bottlePrice: 24,
      vintageNotes: "",
      pairings: "Fish",
      aromas: "Citrus",
      abv: "13.2",
      residualSugar: 1.5,
      priceModifiers: {},
    } as const;

    const csv = toDataMergeCsv([row], ["Product Name", "Image Path", "Brand Logo", "Price"]);
    expect(csv.startsWith("Product Name,@Image Path,@Brand Logo,Price\n")).toBeTrue();
    expect(csv.includes("Wine A,2021/Wine A.jpg,brands/Stone Tower Winery.svg,24")).toBeTrue();
  });
});

function definition(key: string, name: string): SquareCustomAttributeDefinition {
  return {
    id: key,
    key,
    name,
    sellerVisibility: "SELLER_VISIBILITY_READ_WRITE_VALUES",
    appVisibility: "APP_VISIBILITY_READ_WRITE_VALUES",
    raw: {
      id: key,
      type: "CUSTOM_ATTRIBUTE_DEFINITION",
      custom_attribute_definition_data: {
        key,
        name,
      },
    },
  };
}

function mappingKeyForDefinition(name: string) {
  switch (name) {
    case "Brand":
      return "brand";
    case "Vintage":
      return "vintage";
    case "Varietal":
      return "varietal";
    case "Aging":
      return "aging";
    case "Tag Line":
      return "tag_line";
    case "Product Group":
      return "product_group";
    case "Production Details":
      return "production_details";
    case "Vintage Notes":
      return "vintage_notes";
    case "Pairings":
      return "pairings";
    case "Aromas":
      return "aromas";
    case "ABV":
      return "abv";
    default:
      return "residual_sugar";
  }
}
