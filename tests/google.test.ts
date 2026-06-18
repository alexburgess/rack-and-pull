import { describe, expect, test } from "bun:test";
import {
  buildManagedProtectionRequests,
  managedGridRange,
  sheetColumnRange,
  sheetHeaderRange,
  toSheetColumnName,
} from "../src/integrations/google";

describe("google sheet range helpers", () => {
  test("builds a single-column range", () => {
    expect(toSheetColumnName(1)).toBe("A");
    expect(sheetColumnRange("Wines", 1)).toBe("Wines!A:A");
    expect(sheetHeaderRange("Wines", 1)).toBe("Wines!A1:A");
  });

  test("builds ranges beyond column P", () => {
    expect(toSheetColumnName(17)).toBe("Q");
    expect(sheetColumnRange("Wines", 17)).toBe("Wines!A:Q");
    expect(sheetHeaderRange("Wines", 17)).toBe("Wines!A1:Q");
  });

  test("supports multi-letter sheet columns", () => {
    expect(toSheetColumnName(26)).toBe("Z");
    expect(toSheetColumnName(27)).toBe("AA");
    expect(toSheetColumnName(52)).toBe("AZ");
  });

  test("builds a managed protected grid range for populated cells", () => {
    expect(managedGridRange(321, 194, 22)).toEqual({
      sheetId: 321,
      startRowIndex: 0,
      endRowIndex: 194,
      startColumnIndex: 0,
      endColumnIndex: 22,
    });
  });

  test("replaces older rack and pull protections with one current managed protection", () => {
    expect(
      buildManagedProtectionRequests(321, 194, 22, "admin@example.com", [
        { protectedRangeId: 7, description: "Rack & Pull managed export" },
        { protectedRangeId: 8, description: "Do not touch" },
      ]),
    ).toEqual([
      {
        deleteProtectedRange: {
          protectedRangeId: 7,
        },
      },
      {
        addProtectedRange: {
          protectedRange: {
            description: "Rack & Pull managed export",
            warningOnly: false,
            editors: {
              users: ["admin@example.com"],
            },
            range: {
              sheetId: 321,
              startRowIndex: 0,
              endRowIndex: 194,
              startColumnIndex: 0,
              endColumnIndex: 22,
            },
          },
        },
      },
    ]);
  });
});
