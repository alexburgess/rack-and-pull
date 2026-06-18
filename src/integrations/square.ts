import type { Config } from "../config";
import type { AppDatabase, TokenRecord } from "../database";
import { safeCompareText } from "../utils";

export interface SquareCategory {
  id: string;
  name: string;
  categoryType: string;
}

export interface SquareCustomAttributeDefinition {
  id: string;
  key: string;
  name: string;
  sellerVisibility: string;
  appVisibility: string;
  raw: SquareCatalogObject;
}

export interface SquareCatalogItem {
  id: string;
  raw: SquareCatalogObject;
}

export interface SquareCatalogImage {
  id: string;
  url: string;
  name: string;
  raw: SquareCatalogObject;
}

export interface SquareCatalogSnapshot {
  categories: SquareCategory[];
  items: SquareCatalogItem[];
  images: SquareCatalogImage[];
  customAttributeDefinitions: SquareCustomAttributeDefinition[];
}

export interface SquareCatalogObject {
  id: string;
  type: string;
  version?: number;
  is_deleted?: boolean;
  updated_at?: string;
  custom_attribute_values?: Record<string, SquareCustomAttributeValue>;
  category_data?: {
    name?: string;
    category_type?: string;
  };
  item_data?: {
    name?: string;
    description?: string;
    description_html?: string;
    is_archived?: boolean;
    category_id?: string;
    image_ids?: string[];
    categories?: Array<{ id?: string } | string>;
    variations?: SquareCatalogObject[];
  };
  item_variation_data?: {
    name?: string;
    sku?: string;
    image_ids?: string[];
    price_money?: {
      amount?: number;
      currency?: string;
    };
  };
  image_data?: {
    name?: string;
    url?: string;
    caption?: string;
  };
  custom_attribute_definition_data?: {
    key?: string;
    name?: string;
    type?: string;
    app_visibility?: string;
    seller_visibility?: string;
    allowed_object_types?: string[];
    selection_config?: {
      allowed_selections?: Array<{
        uid?: string;
        name?: string;
      }>;
    };
    string_config?: {
      enforce_uniqueness?: boolean;
    };
  };
}

export interface SquareCustomAttributeValue {
  key?: string;
  name?: string;
  custom_attribute_definition_id?: string;
  string_value?: string;
  number_value?: string;
  boolean_value?: boolean;
  selection_uid_values?: string[];
}

export class SquareClient {
  constructor(
    private readonly config: Config,
    private readonly db: AppDatabase,
  ) {}

  getAuthorizeUrl(state: string): string {
    const url = new URL(`${this.config.square.authBaseUrl}/oauth2/authorize`);
    url.searchParams.set("client_id", this.requireSquare("clientId"));
    url.searchParams.set("scope", "ITEMS_READ MERCHANT_PROFILE_READ");
    url.searchParams.set("session", "false");
    url.searchParams.set("state", state);
    url.searchParams.set("redirect_uri", this.requireSquare("redirectUri"));
    return url.toString();
  }

  async exchangeCode(code: string): Promise<TokenRecord> {
    const response = await this.rawRequest<{
      access_token: string;
      refresh_token?: string;
      expires_at?: string;
      merchant_id?: string;
      scopes?: string[];
    }>("/oauth2/token", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        client_id: this.requireSquare("clientId"),
        client_secret: this.requireSquare("clientSecret"),
        grant_type: "authorization_code",
        code,
        redirect_uri: this.requireSquare("redirectUri"),
      }),
    });

    const token: TokenRecord = {
      provider: "square",
      accessToken: response.access_token,
      refreshToken: response.refresh_token ?? null,
      expiresAt: response.expires_at ?? null,
      scope: response.scopes?.join(" ") ?? null,
      metadata: {
        merchantId: response.merchant_id ?? null,
      },
    };
    this.db.storeTokens(token);
    return token;
  }

  async listCatalogSnapshot(): Promise<SquareCatalogSnapshot> {
    const objects = await this.listCatalogObjects([
      "CATEGORY",
      "ITEM",
      "IMAGE",
      "CUSTOM_ATTRIBUTE_DEFINITION",
    ]);
    const items = objects
      .filter(isActiveCatalogItemObject)
      .map((object) => ({
        id: object.id,
        raw: object,
      }))
      .sort((left, right) =>
        (left.raw.item_data?.name ?? "").localeCompare(right.raw.item_data?.name ?? ""),
      );
    const referencedCategoryIds = collectReferencedCategoryIds(items);

    const categories = objects
      .filter((object) => object.type === "CATEGORY" && !object.is_deleted)
      .map((object) => ({
        id: object.id,
        name: object.category_data?.name?.trim() ?? "Untitled Category",
        categoryType: object.category_data?.category_type ?? "REGULAR_CATEGORY",
      }))
      .filter((category) => category.categoryType === "REGULAR_CATEGORY")
      .filter((category) => referencedCategoryIds.size === 0 || referencedCategoryIds.has(category.id))
      .sort((left, right) => left.name.localeCompare(right.name));

    const images = objects
      .filter((object) => object.type === "IMAGE" && !object.is_deleted)
      .map((object) => ({
        id: object.id,
        url: object.image_data?.url?.trim() ?? "",
        name: object.image_data?.name?.trim() ?? object.id,
        raw: object,
      }))
      .filter((image) => image.url.length > 0)
      .sort((left, right) => left.name.localeCompare(right.name));

    const customAttributeDefinitions = objects
      .filter((object) => object.type === "CUSTOM_ATTRIBUTE_DEFINITION" && !object.is_deleted)
      .map((object) => ({
        id: object.id,
        key: object.custom_attribute_definition_data?.key ?? object.id,
        name: object.custom_attribute_definition_data?.name ?? object.id,
        sellerVisibility:
          object.custom_attribute_definition_data?.seller_visibility ?? "UNKNOWN",
        appVisibility: object.custom_attribute_definition_data?.app_visibility ?? "UNKNOWN",
        raw: object,
      }))
      .sort((left, right) => left.name.localeCompare(right.name));

    return {
      categories,
      items,
      images,
      customAttributeDefinitions,
    };
  }

  async verifyWebhookSignature(url: string, body: string, signature: string | null): Promise<boolean> {
    if (!signature || !this.config.square.webhookSignatureKey) {
      return false;
    }

    const payload = `${url}${body}`;
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(this.config.square.webhookSignatureKey),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const rawSignature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
    const calculatedBase64 = Buffer.from(rawSignature).toString("base64");

    const normalizedSignature = signature.startsWith("sha256=")
      ? signature.slice("sha256=".length)
      : signature;

    return safeCompareText(calculatedBase64, normalizedSignature);
  }

  private async listCatalogObjects(types: string[]): Promise<SquareCatalogObject[]> {
    const objects: SquareCatalogObject[] = [];
    let cursor: string | undefined;

    do {
      const url = new URL(`${this.config.square.apiBaseUrl}/v2/catalog/list`);
      url.searchParams.set("types", types.join(","));
      if (cursor) {
        url.searchParams.set("cursor", cursor);
      }

      const response = await this.request<{ objects?: SquareCatalogObject[]; cursor?: string }>(
        url.pathname + url.search,
        { method: "GET" },
      );
      objects.push(...(response.objects ?? []));
      cursor = response.cursor;
    } while (cursor);

    return objects;
  }

  private async request<T>(path: string, init: RequestInit): Promise<T> {
    const token = await this.getValidToken();
    try {
      return await this.rawRequest<T>(path, {
        ...init,
        headers: {
          ...defaultHeaders(),
          ...(init.headers ?? {}),
          Authorization: `Bearer ${token.accessToken}`,
        },
      });
    } catch (error) {
      if (!(error instanceof SquareHttpError) || error.status !== 401 || !token.refreshToken) {
        throw error;
      }

      const refreshed = await this.refreshTokens(token.refreshToken);
      return this.rawRequest<T>(path, {
        ...init,
        headers: {
          ...defaultHeaders(),
          ...(init.headers ?? {}),
          Authorization: `Bearer ${refreshed.accessToken}`,
        },
      });
    }
  }

  private async refreshTokens(refreshToken: string): Promise<TokenRecord> {
    const response = await this.rawRequest<{
      access_token: string;
      refresh_token?: string;
      expires_at?: string;
      merchant_id?: string;
      scopes?: string[];
    }>("/oauth2/token", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        client_id: this.requireSquare("clientId"),
        client_secret: this.requireSquare("clientSecret"),
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }),
    });

    const token: TokenRecord = {
      provider: "square",
      accessToken: response.access_token,
      refreshToken: response.refresh_token ?? refreshToken,
      expiresAt: response.expires_at ?? null,
      scope: response.scopes?.join(" ") ?? null,
      metadata: {
        merchantId: response.merchant_id ?? null,
      },
    };
    this.db.storeTokens(token);
    return token;
  }

  private async getValidToken(): Promise<TokenRecord> {
    const token = this.db.getTokens("square");
    if (!token) {
      throw new Error("Square is not connected.");
    }

    if (!token.expiresAt) {
      return token;
    }

    const expiresAt = new Date(token.expiresAt).getTime();
    if (expiresAt - Date.now() > 60_000) {
      return token;
    }

    if (!token.refreshToken) {
      return token;
    }

    return this.refreshTokens(token.refreshToken);
  }

  private async rawRequest<T>(path: string, init: RequestInit): Promise<T> {
    const response = await fetch(`${this.config.square.apiBaseUrl}${path}`, init);
    if (!response.ok) {
      throw new SquareHttpError(response.status, await response.text());
    }

    return (await response.json()) as T;
  }

  private requireSquare(key: keyof Pick<Config["square"], "clientId" | "clientSecret" | "redirectUri">): string {
    const value = this.config.square[key];
    if (!value) {
      throw new Error(`Missing Square configuration value: ${key}`);
    }

    return value;
  }
}

function defaultHeaders(): HeadersInit {
  return {
    "content-type": "application/json",
    "Square-Version": "2026-01-22",
  };
}

export function isActiveCatalogItemObject(object: SquareCatalogObject): boolean {
  return object.type === "ITEM" && !object.is_deleted && !object.item_data?.is_archived;
}

export function getItemCustomAttributeValue(
  customAttributeValues: Record<string, SquareCustomAttributeValue> | undefined,
  definition: SquareCustomAttributeDefinition | undefined,
): string {
  if (!customAttributeValues || !definition) {
    return "";
  }

  const candidateKeys = new Set(
    [definition.key, definition.id, `Square:${definition.key}`, `Square:${definition.id}`].filter(Boolean),
  );
  let value: SquareCustomAttributeValue | undefined;

  for (const key of candidateKeys) {
    value = customAttributeValues[key];
    if (value) {
      break;
    }
  }

  if (!value) {
    value = Object.values(customAttributeValues).find((entry) => {
      if (!entry) {
        return false;
      }

      if (entry.custom_attribute_definition_id === definition.id) {
        return true;
      }

      if (entry.key && (candidateKeys.has(entry.key) || entry.key.endsWith(`:${definition.key}`))) {
        return true;
      }

      return false;
    });
  }

  if (!value) {
    return "";
  }

  if (typeof value.string_value === "string") {
    return value.string_value.trim();
  }

  if (typeof value.number_value === "string") {
    return value.number_value.trim();
  }

  if (typeof value.boolean_value === "boolean") {
    return value.boolean_value ? "true" : "false";
  }

  if (value.selection_uid_values?.length) {
    const selectionNamesByUid = new Map(
      (definition.raw.custom_attribute_definition_data?.selection_config?.allowed_selections ?? [])
        .filter((selection): selection is { uid: string; name: string } => Boolean(selection.uid && selection.name))
        .map((selection) => [selection.uid, selection.name] as const),
    );
    return value.selection_uid_values
      .map((uid) => selectionNamesByUid.get(uid) ?? uid)
      .join(", ")
      .trim();
  }

  return "";
}

export function collectReferencedCategoryIds(items: SquareCatalogItem[]): Set<string> {
  const ids = new Set<string>();

  for (const item of items) {
    const itemData = item.raw.item_data;
    if (itemData?.category_id) {
      ids.add(itemData.category_id);
    }

    for (const category of itemData?.categories ?? []) {
      if (typeof category === "string") {
        ids.add(category);
      } else if (category?.id) {
        ids.add(category.id);
      }
    }
  }

  return ids;
}

class SquareHttpError extends Error {
  constructor(
    readonly status: number,
    readonly body: string,
  ) {
    super(`Square API request failed with status ${status}: ${body}`);
  }
}
