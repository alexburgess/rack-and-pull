import { isIP } from "node:net";
import { cleanText } from "./utils";

export function parseOriginWhitelist(rawValue: FormDataEntryValue | string | null): {
  origins: string[];
  invalid: string[];
} {
  const raw = cleanText(rawValue);
  if (!raw) {
    return { origins: [], invalid: [] };
  }

  const origins: string[] = [];
  const invalid: string[] = [];

  for (const entry of raw.split(/\r?\n|,/g).map((value) => value.trim()).filter(Boolean)) {
    if (entry === "*") {
      if (!origins.includes("*")) {
        origins.push("*");
      }
      continue;
    }

    try {
      const candidate = /^[a-z][a-z0-9+.-]*:\/\//i.test(entry)
        ? entry
        : /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(entry)
          ? `http://${entry}`
          : `https://${entry}`;
      const normalized = new URL(candidate).origin;
      if (!origins.includes(normalized)) {
        origins.push(normalized);
      }
    } catch {
      invalid.push(entry);
    }
  }

  return { origins, invalid };
}

export function parseIpWhitelist(rawValue: FormDataEntryValue | string | null): {
  addresses: string[];
  invalid: string[];
} {
  const raw = cleanText(rawValue);
  if (!raw) {
    return { addresses: [], invalid: [] };
  }

  const addresses: string[] = [];
  const invalid: string[] = [];

  for (const entry of raw.split(/\r?\n|,/g).map((value) => value.trim()).filter(Boolean)) {
    if (!isIP(entry)) {
      invalid.push(entry);
      continue;
    }

    if (!addresses.includes(entry)) {
      addresses.push(entry);
    }
  }

  return { addresses, invalid };
}

export function resolveCsvAllowedOrigin(
  origin: string | null,
  allowedOrigins: readonly string[],
): string | null {
  if (!origin || allowedOrigins.length === 0) {
    return null;
  }

  if (allowedOrigins.includes("*")) {
    return "*";
  }

  return allowedOrigins.includes(origin) ? origin : null;
}

export function extractForwardedIp(headers: Headers): string | null {
  const prioritizedHeaders = ["cf-connecting-ip", "x-real-ip"];
  for (const name of prioritizedHeaders) {
    const value = cleanText(headers.get(name));
    if (value && isIP(value)) {
      return value;
    }
  }

  const forwardedFor = headers.get("x-forwarded-for");
  if (!forwardedFor) {
    return null;
  }

  for (const value of forwardedFor.split(",").map((entry) => entry.trim())) {
    if (isIP(value)) {
      return value;
    }
  }

  return null;
}

export function isIpAllowed(requestIp: string | null, allowedAddresses: readonly string[]): boolean {
  if (allowedAddresses.length === 0) {
    return true;
  }

  return requestIp ? allowedAddresses.includes(requestIp) : false;
}
