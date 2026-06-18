import type { Config } from "../config";
import {
  rowToCellsForColumns,
  type ExportColumn,
  type ExportRow,
  type SpreadsheetState,
} from "../domain";
import type { AppDatabase, TokenRecord } from "../database";

interface GoogleTokenResponse {
  access_token: string;
  expires_in: number;
  refresh_token?: string;
  scope?: string;
  token_type: string;
}

const MANAGED_PROTECTED_RANGE_DESCRIPTION = "Rack & Pull managed export";

interface ProtectedRangeMetadata {
  protectedRangeId?: number;
  description?: string | null;
}

export class GoogleClient {
  constructor(
    private readonly config: Config,
    private readonly db: AppDatabase,
  ) {}

  getAuthorizeUrl(state: string, forceConsent: boolean): string {
    const url = new URL(this.config.google.authBaseUrl);
    url.searchParams.set("client_id", this.requireGoogle("clientId"));
    url.searchParams.set("redirect_uri", this.requireGoogle("redirectUri"));
    url.searchParams.set("response_type", "code");
    url.searchParams.set(
      "scope",
      [
        "openid",
        "email",
        "profile",
        "https://www.googleapis.com/auth/spreadsheets",
        "https://www.googleapis.com/auth/drive.file",
      ].join(" "),
    );
    url.searchParams.set("access_type", "offline");
    url.searchParams.set("include_granted_scopes", "true");
    url.searchParams.set("state", state);
    url.searchParams.set("prompt", forceConsent ? "consent select_account" : "select_account");
    return url.toString();
  }

  async exchangeCode(code: string): Promise<{ token: TokenRecord; email: string }> {
    const response = await this.exchangeToken({
      code,
      grant_type: "authorization_code",
      redirect_uri: this.requireGoogle("redirectUri"),
      client_id: this.requireGoogle("clientId"),
      client_secret: this.requireGoogle("clientSecret"),
    });

    const email = await this.fetchUserEmail(response.access_token);
    const token = this.toTokenRecord(response, email);
    this.db.storeTokens(token);
    return { token, email };
  }

  async writeRows(rows: ExportRow[], columns: readonly ExportColumn[]): Promise<SpreadsheetState> {
    const spreadsheetState = await this.ensureSpreadsheet();
    const values = [Array.from(columns), ...rows.map((row) => rowToCellsForColumns(row, columns))];
    const clearRange = sheetColumnRange("Wines", columns.length);
    const writeRange = sheetHeaderRange("Wines", columns.length);

    await this.request(
      `${this.config.google.sheetsBaseUrl}/spreadsheets/${spreadsheetState.spreadsheetId}/values/${encodeURIComponent(clearRange)}:clear`,
      {
        method: "POST",
        body: JSON.stringify({}),
      },
    );

    await this.request(
      `${this.config.google.sheetsBaseUrl}/spreadsheets/${spreadsheetState.spreadsheetId}/values/${encodeURIComponent(writeRange)}?valueInputOption=RAW`,
      {
        method: "PUT",
        body: JSON.stringify({
          range: writeRange,
          majorDimension: "ROWS",
          values,
        }),
      },
    );

    await this.syncManagedProtection(spreadsheetState, values.length, columns.length);

    this.db.setJsonState("spreadsheet_state", spreadsheetState);
    return spreadsheetState;
  }

  async ensureSpreadsheet(): Promise<SpreadsheetState> {
    const existing = this.db.getJsonState<SpreadsheetState>("spreadsheet_state");
    if (existing) {
      try {
        const metadata = await this.request<{
          sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
        }>(
          `${this.config.google.sheetsBaseUrl}/spreadsheets/${existing.spreadsheetId}?fields=sheets.properties`,
          { method: "GET" },
        );
        const winesSheet = metadata.sheets?.find(
          (sheet) => sheet.properties?.title === "Wines",
        )?.properties;
        if (winesSheet?.sheetId != null) {
          return {
            spreadsheetId: existing.spreadsheetId,
            spreadsheetUrl: existing.spreadsheetUrl,
            sheetId: winesSheet.sheetId,
          };
        }

        const addSheetResponse = await this.request<{
          replies?: Array<{ addSheet?: { properties?: { sheetId?: number } } }>;
        }>(
          `${this.config.google.sheetsBaseUrl}/spreadsheets/${existing.spreadsheetId}:batchUpdate`,
          {
            method: "POST",
            body: JSON.stringify({
              requests: [
                {
                  addSheet: {
                    properties: {
                      title: "Wines",
                    },
                  },
                },
              ],
            }),
          },
        );

        const sheetId = addSheetResponse.replies?.[0]?.addSheet?.properties?.sheetId ?? 0;
        return {
          spreadsheetId: existing.spreadsheetId,
          spreadsheetUrl: spreadsheetUrl(existing.spreadsheetId, sheetId),
          sheetId,
        };
      } catch {
        // Fall through to recreate if the saved spreadsheet can no longer be accessed.
      }
    }

    const response = await this.request<{
      spreadsheetId: string;
      spreadsheetUrl?: string;
      sheets?: Array<{ properties?: { sheetId?: number } }>;
    }>(`${this.config.google.sheetsBaseUrl}/spreadsheets`, {
      method: "POST",
      body: JSON.stringify({
        properties: {
          title: "Rack & Pull",
        },
        sheets: [
          {
            properties: {
              title: "Wines",
            },
          },
        ],
      }),
    });

    const sheetId = response.sheets?.[0]?.properties?.sheetId ?? 0;
    return {
      spreadsheetId: response.spreadsheetId,
      spreadsheetUrl: response.spreadsheetUrl ?? spreadsheetUrl(response.spreadsheetId, sheetId),
      sheetId,
    };
  }

  private async fetchUserEmail(accessToken: string): Promise<string> {
    const response = await fetch(this.config.google.userInfoUrl, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (!response.ok) {
      throw new Error(`Google user info request failed: ${await response.text()}`);
    }

    const user = (await response.json()) as { email?: string };
    if (!user.email) {
      throw new Error("Google did not return an email address.");
    }

    return user.email;
  }

  private async request<T>(url: string, init: RequestInit): Promise<T> {
    const token = await this.getValidToken();
    const response = await fetch(url, {
      ...init,
      headers: {
        "content-type": "application/json",
        ...(init.headers ?? {}),
        Authorization: `Bearer ${token.accessToken}`,
      },
    });

    if (response.status === 401 && token.refreshToken) {
      const refreshed = await this.refreshTokens(token.refreshToken);
      return this.requestWithToken<T>(url, init, refreshed.accessToken);
    }

    if (!response.ok) {
      throw new Error(`Google API request failed: ${await response.text()}`);
    }

    if (response.status === 204) {
      return {} as T;
    }

    return (await response.json()) as T;
  }

  private async requestWithToken<T>(url: string, init: RequestInit, accessToken: string): Promise<T> {
    const response = await fetch(url, {
      ...init,
      headers: {
        "content-type": "application/json",
        ...(init.headers ?? {}),
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Google API request failed: ${await response.text()}`);
    }

    if (response.status === 204) {
      return {} as T;
    }

    return (await response.json()) as T;
  }

  private async getValidToken(): Promise<TokenRecord> {
    const token = this.db.getTokens("google");
    if (!token) {
      throw new Error("Google is not connected.");
    }

    if (!token.expiresAt) {
      return token;
    }

    if (new Date(token.expiresAt).getTime() - Date.now() > 60_000) {
      return token;
    }

    if (!token.refreshToken) {
      return token;
    }

    return this.refreshTokens(token.refreshToken);
  }

  private async refreshTokens(refreshToken: string): Promise<TokenRecord> {
    const response = await this.exchangeToken({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
      client_id: this.requireGoogle("clientId"),
      client_secret: this.requireGoogle("clientSecret"),
    });

    const email = String(this.db.getTokens("google")?.metadata.email ?? "");
    const token = this.toTokenRecord(response, email, refreshToken);
    this.db.storeTokens(token);
    return token;
  }

  private toTokenRecord(
    response: GoogleTokenResponse,
    email: string,
    fallbackRefreshToken: string | null = null,
  ): TokenRecord {
    const expiresAt = new Date(Date.now() + response.expires_in * 1000).toISOString();
    return {
      provider: "google",
      accessToken: response.access_token,
      refreshToken: response.refresh_token ?? fallbackRefreshToken,
      expiresAt,
      scope: response.scope ?? null,
      metadata: {
        email,
      },
    };
  }

  private async exchangeToken(body: Record<string, string>): Promise<GoogleTokenResponse> {
    const response = await fetch(this.config.google.tokenUrl, {
      method: "POST",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams(body),
    });
    if (!response.ok) {
      throw new Error(`Google token exchange failed: ${await response.text()}`);
    }

    return (await response.json()) as GoogleTokenResponse;
  }

  private requireGoogle(key: "clientId" | "clientSecret" | "redirectUri"): string {
    const value = this.config.google[key];
    if (!value) {
      throw new Error(`Missing Google configuration value: ${key}`);
    }

    return value;
  }

  private async syncManagedProtection(
    spreadsheetState: SpreadsheetState,
    rowCount: number,
    columnCount: number,
  ): Promise<void> {
    const editorEmail = String(this.db.getTokens("google")?.metadata.email ?? "").trim();
    if (!editorEmail || rowCount <= 0 || columnCount <= 0) {
      return;
    }

    const metadata = await this.request<{
      sheets?: Array<{
        properties?: { sheetId?: number };
        protectedRanges?: ProtectedRangeMetadata[];
      }>;
    }>(
      `${this.config.google.sheetsBaseUrl}/spreadsheets/${spreadsheetState.spreadsheetId}?fields=sheets.properties.sheetId,sheets.protectedRanges(protectedRangeId,description)`,
      { method: "GET" },
    );

    const matchingSheet = metadata.sheets?.find(
      (sheet) => sheet.properties?.sheetId === spreadsheetState.sheetId,
    );
    const requests = buildManagedProtectionRequests(
      spreadsheetState.sheetId,
      rowCount,
      columnCount,
      editorEmail,
      matchingSheet?.protectedRanges ?? [],
    );

    await this.request(
      `${this.config.google.sheetsBaseUrl}/spreadsheets/${spreadsheetState.spreadsheetId}:batchUpdate`,
      {
        method: "POST",
        body: JSON.stringify({
          requests,
        }),
      },
    );
  }
}

function spreadsheetUrl(spreadsheetId: string, sheetId: number): string {
  return `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit#gid=${sheetId}`;
}

export function buildManagedProtectionRequests(
  sheetId: number,
  rowCount: number,
  columnCount: number,
  editorEmail: string,
  existingRanges: readonly ProtectedRangeMetadata[] = [],
): Array<Record<string, unknown>> {
  const requests: Array<Record<string, unknown>> = existingRanges
    .filter((range) => range.description === MANAGED_PROTECTED_RANGE_DESCRIPTION)
    .flatMap((range) =>
      typeof range.protectedRangeId === "number"
        ? [
            {
              deleteProtectedRange: {
                protectedRangeId: range.protectedRangeId,
              },
            },
          ]
        : [],
    );

  requests.push({
    addProtectedRange: {
      protectedRange: {
        description: MANAGED_PROTECTED_RANGE_DESCRIPTION,
        warningOnly: false,
        editors: {
          users: [editorEmail],
        },
        range: managedGridRange(sheetId, rowCount, columnCount),
      },
    },
  });

  return requests;
}

export function managedGridRange(sheetId: number, rowCount: number, columnCount: number) {
  return {
    sheetId,
    startRowIndex: 0,
    endRowIndex: Math.max(1, Math.trunc(rowCount)),
    startColumnIndex: 0,
    endColumnIndex: Math.max(1, Math.trunc(columnCount)),
  };
}

export function sheetColumnRange(sheetName: string, columnCount: number): string {
  return `${sheetName}!A:${toSheetColumnName(columnCount)}`;
}

export function sheetHeaderRange(sheetName: string, columnCount: number): string {
  return `${sheetName}!A1:${toSheetColumnName(columnCount)}`;
}

export function toSheetColumnName(columnCount: number): string {
  let value = Math.max(1, Math.trunc(columnCount));
  let columnName = "";

  while (value > 0) {
    value -= 1;
    columnName = String.fromCharCode(65 + (value % 26)) + columnName;
    value = Math.floor(value / 26);
  }

  return columnName;
}
