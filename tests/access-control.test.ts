import { describe, expect, test } from "bun:test";
import {
  extractForwardedIp,
  isIpAllowed,
  parseIpWhitelist,
  parseOriginWhitelist,
  resolveCsvAllowedOrigin,
} from "../src/access-control";

describe("access control helpers", () => {
  test("parses origin entries into normalized origins", () => {
    const result = parseOriginWhitelist("rackandpull.app\nlocalhost:3000\nhttps://studio.example.com");
    expect(result.invalid).toEqual([]);
    expect(result.origins).toEqual([
      "https://rackandpull.app",
      "http://localhost:3000",
      "https://studio.example.com",
    ]);
  });

  test("parses and validates exact IP allowlist entries", () => {
    const result = parseIpWhitelist("66.228.43.89\n2001:db8::8a2e:370:7334\nnot-an-ip");
    expect(result.addresses).toEqual(["66.228.43.89", "2001:db8::8a2e:370:7334"]);
    expect(result.invalid).toEqual(["not-an-ip"]);
  });

  test("extracts the client ip from forwarded headers", () => {
    const headers = new Headers({
      "x-forwarded-for": "198.51.100.10, 10.0.0.3",
    });
    expect(extractForwardedIp(headers)).toBe("198.51.100.10");
  });

  test("matches request IPs only when an allowlist is configured", () => {
    expect(isIpAllowed(null, [])).toBeTrue();
    expect(isIpAllowed("66.228.43.89", ["66.228.43.89"])).toBeTrue();
    expect(isIpAllowed("198.51.100.10", ["66.228.43.89"])).toBeFalse();
    expect(isIpAllowed(null, ["66.228.43.89"])).toBeFalse();
  });

  test("resolves allowed CSV origins", () => {
    expect(resolveCsvAllowedOrigin("https://studio.example.com", ["*"])).toBe("*");
    expect(resolveCsvAllowedOrigin("https://studio.example.com", ["https://studio.example.com"])).toBe(
      "https://studio.example.com",
    );
    expect(resolveCsvAllowedOrigin("https://studio.example.com", ["https://other.example.com"])).toBeNull();
  });
});
