import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { AppDatabase } from "../src/database";

describe("admin passkeys", () => {
  let db: AppDatabase;

  beforeEach(() => {
    db = new AppDatabase(":memory:");
  });

  afterEach(() => {
    db.close();
  });

  test("stores passkeys and updates their counters", () => {
    const saved = db.saveAdminPasskey({
      credentialId: "cred-1",
      label: "MacBook Pro",
      publicKeyB64: "public-key-value",
      counter: 1,
      transports: ["internal", "hybrid"],
    });

    expect(saved.label).toBe("MacBook Pro");
    expect(saved.transports).toEqual(["internal", "hybrid"]);
    expect(db.hasAdminPasskeys()).toBeTrue();

    db.updateAdminPasskeyCounter("cred-1", 7);
    const updated = db.getAdminPasskey("cred-1");
    expect(updated?.counter).toBe(7);
    expect(updated?.lastUsedAt).toBeTruthy();
  });

  test("creates one-time passkey challenges", () => {
    const challenge = db.createAdminPasskeyChallenge("authentication", "challenge-value");
    const consumed = db.consumeAdminPasskeyChallenge(challenge.challengeId, "authentication");

    expect(consumed?.challenge).toBe("challenge-value");
    expect(db.consumeAdminPasskeyChallenge(challenge.challengeId, "authentication")).toBeNull();
  });

  test("stores and returns price modifier settings", () => {
    db.savePriceModifierSettings([
      {
        label: "Member Price",
        percentOff: 10,
        updatedAt: "2026-04-15T00:00:00Z",
      },
      {
        label: "Trade Price",
        percentOff: 20,
        updatedAt: "2026-04-15T00:00:00Z",
      },
    ]);

    expect(db.getPriceModifierSettings()).toEqual([
      {
        label: "Member Price",
        percentOff: 10,
        updatedAt: "2026-04-15T00:00:00Z",
      },
      {
        label: "Trade Price",
        percentOff: 20,
        updatedAt: "2026-04-15T00:00:00Z",
      },
    ]);
  });

  test("stores and returns serving temperature settings", () => {
    db.saveServingTemperatureSettings([
      {
        wineType: "White",
        value: "8-10°C / 46-50°F",
        updatedAt: "2026-04-15T00:00:00Z",
      },
      {
        wineType: "Red",
        value: "16-18°C / 61-64°F",
        updatedAt: "2026-04-15T00:00:00Z",
      },
    ]);

    expect(db.getServingTemperatureSettings()).toEqual([
      {
        wineType: "Red",
        value: "16-18°C / 61-64°F",
        updatedAt: "2026-04-15T00:00:00Z",
      },
      {
        wineType: "White",
        value: "8-10°C / 46-50°F",
        updatedAt: "2026-04-15T00:00:00Z",
      },
    ]);
  });
});
