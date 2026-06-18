import { describe, expect, test } from "bun:test";
import type { ExportRow } from "../src/domain";
import {
  buildImageBaseCandidates,
  buildImageDirectory,
  inferImageExtension,
  sanitizeFileSegment,
} from "../src/services/export-bundle";

describe("export bundle helpers", () => {
  test("builds vintage-based image directories", () => {
    expect(buildImageDirectory("2025")).toBe("2025");
    expect(buildImageDirectory("N/V")).toBe("NV");
    expect(buildImageDirectory("")).toBe("Undated");
  });

  test("sanitizes filesystem-hostile characters", () => {
    expect(sanitizeFileSegment('2025 / Rose: "Reserve"')).toBe("2025 Rose Reserve");
  });

  test("builds readable image file candidates", () => {
    const row: ExportRow = {
      itemId: "item-abcdef123456",
      variationId: "var-1",
      productName: "2025 Rosé",
      sku: "ROSE-750",
      squareImageUrl: "https://images.example.com/rose.jpeg",
      imagePath: "",
      brand: "",
      brandLogoPath: "",
      vintage: "2025",
      bottlingDate: "",
      releaseDate: "",
      barrelsProduced: "",
      vineyardBlocks: "",
      wineType: "Rose",
      servingTemperature: "8-10°C / 46-50°F",
      variation: "Bottle (750ml)",
      varietalBreakdown: "",
      aging: "",
      description: "",
      tagLine: "",
      productGroup: "",
      bottlePrice: 28,
      vintageNotes: "",
      pairings: "",
      aromas: "",
      abv: "",
      residualSugar: "",
      priceModifiers: {},
    };

    expect(buildImageBaseCandidates(row)).toEqual([
      "2025/2025 Rose",
      "2025/2025 Rose ROSE-750",
      "2025/2025 Rose item-abc",
    ]);
  });

  test("prefers content type when choosing image extension", () => {
    expect(
      inferImageExtension("image/webp", "https://images.example.com/square-cdn"),
    ).toBe(".webp");
    expect(
      inferImageExtension(null, "https://images.example.com/uploads/wine-photo.png?width=1200"),
    ).toBe(".png");
  });
});
