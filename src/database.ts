import { Database } from "bun:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import type {
  ExtraWineFieldKey,
  MappingKey,
  PriceModifierSetting,
  ServingTemperatureSetting,
} from "./domain";
import { boolFromDb, intFromDb, normalizeLookupKey, nowIso, randomId } from "./utils";

export interface TokenRecord {
  provider: "square" | "google";
  accessToken: string;
  refreshToken: string | null;
  expiresAt: string | null;
  scope: string | null;
  metadata: Record<string, unknown>;
}

export interface SessionRecord {
  sessionId: string;
  username: string;
  expiresAt: string;
}

export interface AdminUserRecord {
  username: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminPasskeyRecord {
  credentialId: string;
  label: string;
  publicKeyB64: string;
  counter: number;
  transports: string[];
  createdAt: string;
  updatedAt: string;
  lastUsedAt: string | null;
}

export interface AdminPasskeyChallengeRecord {
  challengeId: string;
  purpose: "registration" | "authentication";
  challenge: string;
  createdAt: string;
}

export interface CategoryRecord {
  squareId: string;
  name: string;
  sortOrder: number;
  selected: boolean;
}

export interface MappingRecord {
  mappingKey: MappingKey;
  attributeKey: string;
  attributeName: string;
  source: "auto" | "manual";
  updatedAt: string;
}

export interface HiddenAttributeDefinitionRecord {
  fieldKey: ExtraWineFieldKey;
  attributeKey: string;
  attributeName: string;
  updatedAt: string;
}

export interface CustomAttributeDefinitionRecord {
  attributeKey: string;
  name: string;
  visibility: string;
  definitionJson: string;
  updatedAt: string;
}

export interface ExportRowRecord {
  itemId: string;
  variationId: string;
  rowJson: string;
  updatedAt: string;
  syncRunId: string;
}

export interface BrandLogoRecord {
  brandKey: string;
  brandName: string;
  relativePath: string;
  updatedAt: string;
}

export interface VintageNoteSetting {
  vintage: string;
  note: string;
  brands: string[];
  updatedAt: string;
}

export interface CatalogItemCacheRecord {
  itemId: string;
  itemName: string;
  categoryIdsJson: string;
  itemJson: string;
  updatedAt: string;
}

export interface SyncRunRecord {
  id: string;
  triggerSource: string;
  status: string;
  message: string | null;
  startedAt: string;
  finishedAt: string | null;
  exportedRows: number | null;
}

export class AppDatabase {
  readonly sqlite: Database;

  constructor(path: string) {
    if (path !== ":memory:") {
      mkdirSync(dirname(path), { recursive: true });
    }

    this.sqlite = new Database(path, { create: true, strict: true });
    this.sqlite.exec("PRAGMA journal_mode = WAL;");
    this.sqlite.exec("PRAGMA foreign_keys = ON;");
    this.migrate();
  }

  migrate(): void {
    this.sqlite.exec(`
      CREATE TABLE IF NOT EXISTS app_state (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS oauth_tokens (
        provider TEXT PRIMARY KEY,
        access_token TEXT NOT NULL,
        refresh_token TEXT,
        expires_at TEXT,
        scope TEXT,
        metadata_json TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS oauth_states (
        state TEXT PRIMARY KEY,
        provider TEXT NOT NULL,
        verifier TEXT,
        redirect_to TEXT,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS sessions (
        session_id TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS admin_users (
        username TEXT PRIMARY KEY,
        password_hash TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS admin_sessions (
        session_id TEXT PRIMARY KEY,
        username TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS admin_passkeys (
        credential_id TEXT PRIMARY KEY,
        label TEXT NOT NULL,
        public_key_b64 TEXT NOT NULL,
        counter INTEGER NOT NULL DEFAULT 0,
        transports_json TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        last_used_at TEXT
      );

      CREATE TABLE IF NOT EXISTS admin_passkey_challenges (
        challenge_id TEXT PRIMARY KEY,
        purpose TEXT NOT NULL,
        challenge TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS categories (
        square_id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0,
        selected INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS attribute_mappings (
        mapping_key TEXT PRIMARY KEY,
        attribute_key TEXT NOT NULL,
        attribute_name TEXT NOT NULL,
        source TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS hidden_attribute_defs (
        field_key TEXT PRIMARY KEY,
        attribute_key TEXT NOT NULL,
        attribute_name TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS custom_attribute_defs (
        attribute_key TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        visibility TEXT NOT NULL,
        definition_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS catalog_items_cache (
        item_id TEXT PRIMARY KEY,
        item_name TEXT NOT NULL,
        category_ids_json TEXT NOT NULL,
        item_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS sync_runs (
        id TEXT PRIMARY KEY,
        trigger_source TEXT NOT NULL,
        status TEXT NOT NULL,
        message TEXT,
        started_at TEXT NOT NULL,
        finished_at TEXT,
        exported_rows INTEGER
      );

      CREATE TABLE IF NOT EXISTS export_rows (
        item_id TEXT NOT NULL,
        variation_id TEXT NOT NULL,
        row_json TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        sync_run_id TEXT NOT NULL,
        PRIMARY KEY (item_id, variation_id)
      );

      CREATE TABLE IF NOT EXISTS brand_logos (
        brand_key TEXT PRIMARY KEY,
        brand_name TEXT NOT NULL,
        relative_path TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `);
  }

  close(): void {
    this.sqlite.close();
  }

  getState(key: string): string | null {
    const row = this.sqlite
      .query("SELECT value FROM app_state WHERE key = ?1")
      .get(key) as { value: string } | null;

    return row?.value ?? null;
  }

  getJsonState<T>(key: string): T | null {
    const value = this.getState(key);
    return value ? (JSON.parse(value) as T) : null;
  }

  setState(key: string, value: string): void {
    this.sqlite
      .query(
        `INSERT INTO app_state (key, value)
         VALUES (?1, ?2)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      )
      .run(key, value);
  }

  setJsonState(key: string, value: unknown): void {
    this.setState(key, JSON.stringify(value));
  }

  storeTokens(record: TokenRecord): void {
    this.sqlite
      .query(
        `INSERT INTO oauth_tokens (provider, access_token, refresh_token, expires_at, scope, metadata_json)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)
         ON CONFLICT(provider) DO UPDATE SET
           access_token = excluded.access_token,
           refresh_token = COALESCE(excluded.refresh_token, oauth_tokens.refresh_token),
           expires_at = excluded.expires_at,
           scope = excluded.scope,
           metadata_json = excluded.metadata_json`,
      )
      .run(
        record.provider,
        record.accessToken,
        record.refreshToken,
        record.expiresAt,
        record.scope,
        JSON.stringify(record.metadata),
      );
  }

  getTokens(provider: TokenRecord["provider"]): TokenRecord | null {
    const row = this.sqlite
      .query("SELECT * FROM oauth_tokens WHERE provider = ?1")
      .get(provider) as
      | {
          provider: "square" | "google";
          access_token: string;
          refresh_token: string | null;
          expires_at: string | null;
          scope: string | null;
          metadata_json: string;
        }
      | null;

    if (!row) {
      return null;
    }

    return {
      provider: row.provider,
      accessToken: row.access_token,
      refreshToken: row.refresh_token,
      expiresAt: row.expires_at,
      scope: row.scope,
      metadata: JSON.parse(row.metadata_json) as Record<string, unknown>,
    };
  }

  createOauthState(provider: "square" | "google", redirectTo: string | null = null): string {
    const state = randomId();
    this.sqlite
      .query(
        `INSERT INTO oauth_states (state, provider, verifier, redirect_to, created_at)
         VALUES (?1, ?2, NULL, ?3, ?4)`,
      )
      .run(state, provider, redirectTo, nowIso());
    return state;
  }

  consumeOauthState(provider: "square" | "google", state: string): boolean {
    const row = this.sqlite
      .query("SELECT state FROM oauth_states WHERE provider = ?1 AND state = ?2")
      .get(provider, state);

    if (!row) {
      return false;
    }

    this.sqlite.query("DELETE FROM oauth_states WHERE state = ?1").run(state);
    return true;
  }

  getAdminUser(): AdminUserRecord | null {
    const row = this.sqlite
      .query(
        `SELECT username, password_hash, created_at, updated_at
         FROM admin_users
         ORDER BY updated_at DESC
         LIMIT 1`,
      )
      .get() as
      | {
          username: string;
          password_hash: string;
          created_at: string;
          updated_at: string;
        }
      | null;

    if (!row) {
      return null;
    }

    return {
      username: row.username,
      passwordHash: row.password_hash,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  hasAdminUser(): boolean {
    return Boolean(this.getAdminUser());
  }

  saveAdminUser(username: string, passwordHash: string): AdminUserRecord {
    const normalizedUsername = username.trim();
    const timestamp = nowIso();

    this.sqlite.exec("BEGIN");
    try {
      this.sqlite.query("DELETE FROM admin_users").run();
      this.sqlite
        .query(
          `INSERT INTO admin_users (username, password_hash, created_at, updated_at)
           VALUES (?1, ?2, ?3, ?4)`,
        )
        .run(normalizedUsername, passwordHash, timestamp, timestamp);
      this.sqlite.query("DELETE FROM admin_sessions").run();
      this.sqlite.exec("COMMIT");
    } catch (error) {
      this.sqlite.exec("ROLLBACK");
      throw error;
    }

    return {
      username: normalizedUsername,
      passwordHash,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
  }

  createSession(username: string): SessionRecord {
    const sessionId = randomId();
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    this.sqlite
      .query(
        `INSERT INTO admin_sessions (session_id, username, expires_at, created_at)
         VALUES (?1, ?2, ?3, ?4)`,
      )
      .run(sessionId, username, expiresAt, nowIso());

    return { sessionId, username, expiresAt };
  }

  getSession(sessionId: string): SessionRecord | null {
    const row = this.sqlite
      .query("SELECT session_id, username, expires_at FROM admin_sessions WHERE session_id = ?1")
      .get(sessionId) as
      | {
          session_id: string;
          username: string;
          expires_at: string;
        }
      | null;

    if (!row) {
      return null;
    }

    if (new Date(row.expires_at).getTime() < Date.now()) {
      this.deleteSession(sessionId);
      return null;
    }

    return {
      sessionId: row.session_id,
      username: row.username,
      expiresAt: row.expires_at,
    };
  }

  deleteSession(sessionId: string): void {
    this.sqlite.query("DELETE FROM admin_sessions WHERE session_id = ?1").run(sessionId);
  }

  getAdminPasskeys(): AdminPasskeyRecord[] {
    const rows = this.sqlite
      .query(
        `SELECT credential_id, label, public_key_b64, counter, transports_json, created_at, updated_at, last_used_at
         FROM admin_passkeys
         ORDER BY updated_at DESC, created_at DESC`,
      )
      .all() as Array<{
      credential_id: string;
      label: string;
      public_key_b64: string;
      counter: number;
      transports_json: string;
      created_at: string;
      updated_at: string;
      last_used_at: string | null;
    }>;

    return rows.map((row) => ({
      credentialId: row.credential_id,
      label: row.label,
      publicKeyB64: row.public_key_b64,
      counter: intFromDb(row.counter),
      transports: parseStringArray(row.transports_json),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      lastUsedAt: row.last_used_at,
    }));
  }

  getAdminPasskey(credentialId: string): AdminPasskeyRecord | null {
    const row = this.sqlite
      .query(
        `SELECT credential_id, label, public_key_b64, counter, transports_json, created_at, updated_at, last_used_at
         FROM admin_passkeys
         WHERE credential_id = ?1`,
      )
      .get(credentialId) as
      | {
          credential_id: string;
          label: string;
          public_key_b64: string;
          counter: number;
          transports_json: string;
          created_at: string;
          updated_at: string;
          last_used_at: string | null;
        }
      | null;

    if (!row) {
      return null;
    }

    return {
      credentialId: row.credential_id,
      label: row.label,
      publicKeyB64: row.public_key_b64,
      counter: intFromDb(row.counter),
      transports: parseStringArray(row.transports_json),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      lastUsedAt: row.last_used_at,
    };
  }

  hasAdminPasskeys(): boolean {
    const row = this.sqlite.query("SELECT COUNT(*) as count FROM admin_passkeys").get() as {
      count: number;
    };
    return intFromDb(row.count) > 0;
  }

  saveAdminPasskey(record: {
    credentialId: string;
    label: string;
    publicKeyB64: string;
    counter: number;
    transports: readonly string[];
  }): AdminPasskeyRecord {
    const timestamp = nowIso();
    const normalizedLabel = record.label.trim() || "Passkey";
    const transports = [...new Set(record.transports.map((value) => value.trim()).filter(Boolean))];

    this.sqlite
      .query(
        `INSERT INTO admin_passkeys (
           credential_id,
           label,
           public_key_b64,
           counter,
           transports_json,
           created_at,
           updated_at,
           last_used_at
         )
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, NULL)
         ON CONFLICT(credential_id) DO UPDATE SET
           label = excluded.label,
           public_key_b64 = excluded.public_key_b64,
           counter = excluded.counter,
           transports_json = excluded.transports_json,
           updated_at = excluded.updated_at`,
      )
      .run(
        record.credentialId,
        normalizedLabel,
        record.publicKeyB64,
        record.counter,
        JSON.stringify(transports),
        timestamp,
        timestamp,
      );

    return this.getAdminPasskey(record.credentialId)!;
  }

  updateAdminPasskeyCounter(credentialId: string, counter: number): void {
    this.sqlite
      .query(
        `UPDATE admin_passkeys
         SET counter = ?2,
             last_used_at = ?3,
             updated_at = ?3
         WHERE credential_id = ?1`,
      )
      .run(credentialId, counter, nowIso());
  }

  deleteAdminPasskey(credentialId: string): void {
    this.sqlite.query("DELETE FROM admin_passkeys WHERE credential_id = ?1").run(credentialId);
  }

  createAdminPasskeyChallenge(
    purpose: AdminPasskeyChallengeRecord["purpose"],
    challenge: string,
  ): AdminPasskeyChallengeRecord {
    const record: AdminPasskeyChallengeRecord = {
      challengeId: randomId(),
      purpose,
      challenge,
      createdAt: nowIso(),
    };

    this.sqlite
      .query(
        `INSERT INTO admin_passkey_challenges (challenge_id, purpose, challenge, created_at)
         VALUES (?1, ?2, ?3, ?4)`,
      )
      .run(record.challengeId, record.purpose, record.challenge, record.createdAt);

    return record;
  }

  consumeAdminPasskeyChallenge(
    challengeId: string,
    purpose: AdminPasskeyChallengeRecord["purpose"],
  ): AdminPasskeyChallengeRecord | null {
    const row = this.sqlite
      .query(
        `SELECT challenge_id, purpose, challenge, created_at
         FROM admin_passkey_challenges
         WHERE challenge_id = ?1 AND purpose = ?2`,
      )
      .get(challengeId, purpose) as
      | {
          challenge_id: string;
          purpose: "registration" | "authentication";
          challenge: string;
          created_at: string;
        }
      | null;

    if (!row) {
      return null;
    }

    this.sqlite
      .query("DELETE FROM admin_passkey_challenges WHERE challenge_id = ?1")
      .run(challengeId);

    if (Date.now() - new Date(row.created_at).getTime() > 10 * 60 * 1000) {
      return null;
    }

    return {
      challengeId: row.challenge_id,
      purpose: row.purpose,
      challenge: row.challenge,
      createdAt: row.created_at,
    };
  }

  replaceCategories(categories: Array<{ squareId: string; name: string }>): void {
    const existing = new Map(this.getCategories().map((category) => [category.squareId, category]));

    this.sqlite.exec("BEGIN");
    try {
      const keepIds = new Set<string>();
      for (const category of categories) {
        keepIds.add(category.squareId);
        const previous = existing.get(category.squareId);
        this.sqlite
          .query(
            `INSERT INTO categories (square_id, name, sort_order, selected)
             VALUES (?1, ?2, ?3, ?4)
             ON CONFLICT(square_id) DO UPDATE SET
               name = excluded.name`,
          )
          .run(
            category.squareId,
            category.name,
            previous?.sortOrder ?? 0,
            previous?.selected ? 1 : 0,
          );
      }

      const rows = this.sqlite.query("SELECT square_id FROM categories").all() as Array<{
        square_id: string;
      }>;
      for (const row of rows) {
        if (!keepIds.has(row.square_id)) {
          this.sqlite.query("DELETE FROM categories WHERE square_id = ?1").run(row.square_id);
        }
      }
      this.sqlite.exec("COMMIT");
    } catch (error) {
      this.sqlite.exec("ROLLBACK");
      throw error;
    }
  }

  saveCategorySelection(entries: Array<{ squareId: string; sortOrder: number }>): void {
    this.sqlite.exec("BEGIN");
    try {
      this.sqlite.query("UPDATE categories SET selected = 0, sort_order = 999999").run();
      for (const entry of entries) {
        this.sqlite
          .query("UPDATE categories SET selected = 1, sort_order = ?2 WHERE square_id = ?1")
          .run(entry.squareId, entry.sortOrder);
      }
      this.sqlite.exec("COMMIT");
    } catch (error) {
      this.sqlite.exec("ROLLBACK");
      throw error;
    }
  }

  getCategories(): CategoryRecord[] {
    const rows = this.sqlite
      .query("SELECT square_id, name, sort_order, selected FROM categories ORDER BY name ASC")
      .all() as Array<{
      square_id: string;
      name: string;
      sort_order: number;
      selected: number;
    }>;

    return rows.map((row) => ({
      squareId: row.square_id,
      name: row.name,
      sortOrder: intFromDb(row.sort_order),
      selected: boolFromDb(row.selected),
    }));
  }

  getSelectedCategories(): CategoryRecord[] {
    return this.getCategories()
      .filter((category) => category.selected)
      .sort((left, right) => left.sortOrder - right.sortOrder || left.name.localeCompare(right.name));
  }

  saveMappings(records: MappingRecord[]): void {
    this.sqlite.exec("BEGIN");
    try {
      for (const record of records) {
        this.sqlite
          .query(
            `INSERT INTO attribute_mappings (mapping_key, attribute_key, attribute_name, source, updated_at)
             VALUES (?1, ?2, ?3, ?4, ?5)
             ON CONFLICT(mapping_key) DO UPDATE SET
               attribute_key = excluded.attribute_key,
               attribute_name = excluded.attribute_name,
               source = excluded.source,
               updated_at = excluded.updated_at`,
          )
          .run(
            record.mappingKey,
            record.attributeKey,
            record.attributeName,
            record.source,
            record.updatedAt,
          );
      }
      this.sqlite.exec("COMMIT");
    } catch (error) {
      this.sqlite.exec("ROLLBACK");
      throw error;
    }
  }

  deleteMapping(mappingKey: MappingKey): void {
    this.sqlite.query("DELETE FROM attribute_mappings WHERE mapping_key = ?1").run(mappingKey);
  }

  getMappings(): MappingRecord[] {
    const rows = this.sqlite
      .query("SELECT * FROM attribute_mappings ORDER BY mapping_key ASC")
      .all() as Array<{
      mapping_key: MappingKey;
      attribute_key: string;
      attribute_name: string;
      source: "auto" | "manual";
      updated_at: string;
    }>;

    return rows.map((row) => ({
      mappingKey: row.mapping_key,
      attributeKey: row.attribute_key,
      attributeName: row.attribute_name,
      source: row.source,
      updatedAt: row.updated_at,
    }));
  }

  saveHiddenAttributeDefinitions(records: HiddenAttributeDefinitionRecord[]): void {
    this.sqlite.exec("BEGIN");
    try {
      for (const record of records) {
        this.sqlite
          .query(
            `INSERT INTO hidden_attribute_defs (field_key, attribute_key, attribute_name, updated_at)
             VALUES (?1, ?2, ?3, ?4)
             ON CONFLICT(field_key) DO UPDATE SET
               attribute_key = excluded.attribute_key,
               attribute_name = excluded.attribute_name,
               updated_at = excluded.updated_at`,
          )
          .run(record.fieldKey, record.attributeKey, record.attributeName, record.updatedAt);
      }
      this.sqlite.exec("COMMIT");
    } catch (error) {
      this.sqlite.exec("ROLLBACK");
      throw error;
    }
  }

  getHiddenAttributeDefinitions(): HiddenAttributeDefinitionRecord[] {
    const rows = this.sqlite
      .query("SELECT * FROM hidden_attribute_defs ORDER BY field_key ASC")
      .all() as Array<{
      field_key: ExtraWineFieldKey;
      attribute_key: string;
      attribute_name: string;
      updated_at: string;
    }>;

    return rows.map((row) => ({
      fieldKey: row.field_key,
      attributeKey: row.attribute_key,
      attributeName: row.attribute_name,
      updatedAt: row.updated_at,
    }));
  }

  replaceCustomAttributeDefinitions(records: CustomAttributeDefinitionRecord[]): void {
    this.sqlite.exec("BEGIN");
    try {
      this.sqlite.query("DELETE FROM custom_attribute_defs").run();
      for (const record of records) {
        this.sqlite
          .query(
            `INSERT INTO custom_attribute_defs (attribute_key, name, visibility, definition_json, updated_at)
             VALUES (?1, ?2, ?3, ?4, ?5)`,
          )
          .run(
            record.attributeKey,
            record.name,
            record.visibility,
            record.definitionJson,
            record.updatedAt,
          );
      }
      this.sqlite.exec("COMMIT");
    } catch (error) {
      this.sqlite.exec("ROLLBACK");
      throw error;
    }
  }

  getCustomAttributeDefinitions(): CustomAttributeDefinitionRecord[] {
    const rows = this.sqlite
      .query("SELECT * FROM custom_attribute_defs ORDER BY name ASC")
      .all() as Array<{
      attribute_key: string;
      name: string;
      visibility: string;
      definition_json: string;
      updated_at: string;
    }>;

    return rows.map((row) => ({
      attributeKey: row.attribute_key,
      name: row.name,
      visibility: row.visibility,
      definitionJson: row.definition_json,
      updatedAt: row.updated_at,
    }));
  }

  replaceCatalogItemCache(records: CatalogItemCacheRecord[]): void {
    this.sqlite.exec("BEGIN");
    try {
      this.sqlite.query("DELETE FROM catalog_items_cache").run();
      for (const record of records) {
        this.sqlite
          .query(
            `INSERT INTO catalog_items_cache (item_id, item_name, category_ids_json, item_json, updated_at)
             VALUES (?1, ?2, ?3, ?4, ?5)`,
          )
          .run(
            record.itemId,
            record.itemName,
            record.categoryIdsJson,
            record.itemJson,
            record.updatedAt,
          );
      }
      this.sqlite.exec("COMMIT");
    } catch (error) {
      this.sqlite.exec("ROLLBACK");
      throw error;
    }
  }

  searchCatalogItems(query: string): CatalogItemCacheRecord[] {
    const sql =
      query.trim().length > 0
        ? `SELECT * FROM catalog_items_cache
           WHERE item_name LIKE ?1
           ORDER BY item_name ASC
           LIMIT 30`
        : `SELECT * FROM catalog_items_cache
           ORDER BY item_name ASC
           LIMIT 30`;
    const rows =
      query.trim().length > 0
        ? (this.sqlite.query(sql).all(`%${query.trim()}%`) as Array<Record<string, unknown>>)
        : (this.sqlite.query(sql).all() as Array<Record<string, unknown>>);

    return rows.map((row) => ({
      itemId: String(row.item_id),
      itemName: String(row.item_name),
      categoryIdsJson: String(row.category_ids_json),
      itemJson: String(row.item_json),
      updatedAt: String(row.updated_at),
    }));
  }

  getCatalogItem(itemId: string): CatalogItemCacheRecord | null {
    const row = this.sqlite
      .query("SELECT * FROM catalog_items_cache WHERE item_id = ?1")
      .get(itemId) as Record<string, unknown> | null;

    if (!row) {
      return null;
    }

    return {
      itemId: String(row.item_id),
      itemName: String(row.item_name),
      categoryIdsJson: String(row.category_ids_json),
      itemJson: String(row.item_json),
      updatedAt: String(row.updated_at),
    };
  }

  getVariationNames(): string[] {
    const rows = this.sqlite
      .query("SELECT item_json FROM catalog_items_cache ORDER BY item_name ASC")
      .all() as Array<{ item_json: string }>;
    const names = new Set<string>();

    for (const row of rows) {
      try {
        const item = JSON.parse(row.item_json) as {
          item_data?: {
            variations?: Array<{
              item_variation_data?: {
                name?: string;
              };
            }>;
          };
        };
        for (const variation of item.item_data?.variations ?? []) {
          const name = variation.item_variation_data?.name?.trim();
          if (name) {
            names.add(name);
          }
        }
      } catch {
        continue;
      }
    }

    return [...names].sort((left, right) => left.localeCompare(right));
  }

  startSyncRun(triggerSource: string): string {
    const id = randomId();
    this.sqlite
      .query(
        `INSERT INTO sync_runs (id, trigger_source, status, message, started_at, finished_at, exported_rows)
         VALUES (?1, ?2, 'running', NULL, ?3, NULL, NULL)`,
      )
      .run(id, triggerSource, nowIso());
    return id;
  }

  finishSyncRun(
    id: string,
    status: "success" | "error",
    message: string | null,
    exportedRows: number | null,
  ): void {
    this.sqlite
      .query(
        `UPDATE sync_runs
         SET status = ?2, message = ?3, finished_at = ?4, exported_rows = ?5
         WHERE id = ?1`,
      )
      .run(id, status, message, nowIso(), exportedRows);
  }

  getRecentSyncRuns(limit = 10): SyncRunRecord[] {
    const rows = this.sqlite
      .query(
        `SELECT * FROM sync_runs
         ORDER BY started_at DESC
         LIMIT ?1`,
      )
      .all(limit) as Array<Record<string, unknown>>;

    return rows.map((row) => ({
      id: String(row.id),
      triggerSource: String(row.trigger_source),
      status: String(row.status),
      message: row.message ? String(row.message) : null,
      startedAt: String(row.started_at),
      finishedAt: row.finished_at ? String(row.finished_at) : null,
      exportedRows: row.exported_rows == null ? null : intFromDb(row.exported_rows),
    }));
  }

  replaceExportRows(rows: ExportRowRecord[]): void {
    this.sqlite.exec("BEGIN");
    try {
      this.sqlite.query("DELETE FROM export_rows").run();
      for (const row of rows) {
        this.sqlite
          .query(
            `INSERT INTO export_rows (item_id, variation_id, row_json, updated_at, sync_run_id)
             VALUES (?1, ?2, ?3, ?4, ?5)`,
          )
          .run(row.itemId, row.variationId, row.rowJson, row.updatedAt, row.syncRunId);
      }
      this.sqlite.exec("COMMIT");
    } catch (error) {
      this.sqlite.exec("ROLLBACK");
      throw error;
    }
  }

  countExportRows(): number {
    const row = this.sqlite.query("SELECT COUNT(*) as count FROM export_rows").get() as {
      count: number;
    };
    return intFromDb(row.count);
  }

  getExportRows(): Array<Record<string, unknown>> {
    const rows = this.sqlite
      .query(
        `SELECT row_json
         FROM export_rows
         ORDER BY item_id ASC, variation_id ASC`,
      )
      .all() as Array<{ row_json: string }>;

    return rows.flatMap((row) => {
      try {
        return [JSON.parse(row.row_json) as Record<string, unknown>];
      } catch {
        return [];
      }
    });
  }

  getKnownBrands(): string[] {
    const brands = new Map<string, string>();

    for (const row of this.getExportRows()) {
      const brandName = typeof row.brand === "string" ? row.brand.trim() : "";
      const brandKey = normalizeLookupKey(brandName);
      if (!brandName || !brandKey || brands.has(brandKey)) {
        continue;
      }
      brands.set(brandKey, brandName);
    }

    return [...brands.values()].sort((left, right) => left.localeCompare(right));
  }

  getKnownVintages(): string[] {
    const vintages = new Map<string, string>();

    for (const row of this.getExportRows()) {
      const vintage = typeof row.vintage === "string" ? row.vintage.trim() : "";
      if (!vintage || vintages.has(vintage)) {
        continue;
      }
      vintages.set(vintage, vintage);
    }

    return [...vintages.values()].sort(compareVintages);
  }

  getKnownWineTypes(): string[] {
    const wineTypes = new Map<string, string>();

    for (const row of this.getExportRows()) {
      const wineType = typeof row.wineType === "string" ? row.wineType.trim() : "";
      const wineTypeKey = normalizeLookupKey(wineType);
      if (!wineType || !wineTypeKey || wineTypes.has(wineTypeKey)) {
        continue;
      }
      wineTypes.set(wineTypeKey, wineType);
    }

    return [...wineTypes.values()].sort((left, right) => left.localeCompare(right));
  }

  getVintageNoteSettings(): VintageNoteSetting[] {
    const candidate = this.getJsonState<unknown[]>("vintage_note_settings");
    if (!Array.isArray(candidate)) {
      return [];
    }

    const settings: VintageNoteSetting[] = [];
    for (const entry of candidate) {
      if (!entry || typeof entry !== "object") {
        continue;
      }

      const record = entry as Record<string, unknown>;

      const vintage = typeof record.vintage === "string" ? record.vintage.trim() : "";
      const note = typeof record.note === "string" ? record.note.trim() : "";
      const updatedAt = typeof record.updatedAt === "string" ? record.updatedAt : nowIso();
      const brands = Array.isArray(record.brands)
        ? record.brands
            .filter((value): value is string => typeof value === "string")
            .map((value: string) => value.trim())
            .filter(Boolean)
        : [];

      if (!vintage || !note) {
        continue;
      }

      settings.push({
        vintage,
        note,
        brands: [...new Set(brands)].sort((left, right) => left.localeCompare(right)),
        updatedAt,
      });
    }

    return settings.sort((left, right) => compareVintages(left.vintage, right.vintage));
  }

  saveVintageNoteSettings(settings: readonly VintageNoteSetting[]): void {
    this.setJsonState(
      "vintage_note_settings",
      settings.map((setting) => ({
        vintage: setting.vintage,
        note: setting.note,
        brands: [...new Set(setting.brands)].sort((left, right) => left.localeCompare(right)),
        updatedAt: setting.updatedAt,
      })),
    );
  }

  getServingTemperatureSettings(): ServingTemperatureSetting[] {
    const candidate = this.getJsonState<unknown[]>("serving_temperature_settings");
    if (!Array.isArray(candidate)) {
      return [];
    }

    const settings: ServingTemperatureSetting[] = [];
    const seen = new Set<string>();
    for (const entry of candidate) {
      if (!entry || typeof entry !== "object") {
        continue;
      }

      const record = entry as Record<string, unknown>;
      const wineType = typeof record.wineType === "string" ? record.wineType.trim() : "";
      const value = typeof record.value === "string" ? record.value.trim() : "";
      const updatedAt = typeof record.updatedAt === "string" ? record.updatedAt : nowIso();
      const wineTypeKey = normalizeLookupKey(wineType);

      if (!wineType || !value || !wineTypeKey || seen.has(wineTypeKey)) {
        continue;
      }

      seen.add(wineTypeKey);
      settings.push({
        wineType,
        value,
        updatedAt,
      });
    }

    return settings.sort((left, right) => left.wineType.localeCompare(right.wineType));
  }

  saveServingTemperatureSettings(settings: readonly ServingTemperatureSetting[]): void {
    this.setJsonState(
      "serving_temperature_settings",
      settings.map((setting) => ({
        wineType: setting.wineType,
        value: setting.value,
        updatedAt: setting.updatedAt,
      })),
    );
  }

  getPriceModifierSettings(): PriceModifierSetting[] {
    const candidate = this.getJsonState<unknown[]>("price_modifier_settings");
    if (!Array.isArray(candidate)) {
      return [];
    }

    const settings: PriceModifierSetting[] = [];
    const seen = new Set<string>();
    for (const entry of candidate) {
      if (!entry || typeof entry !== "object") {
        continue;
      }

      const record = entry as Record<string, unknown>;
      const label = typeof record.label === "string" ? record.label.trim() : "";
      const updatedAt = typeof record.updatedAt === "string" ? record.updatedAt : nowIso();
      const percentOff = Number(record.percentOff);
      const labelKey = normalizeLookupKey(label);

      if (!label || !labelKey || seen.has(labelKey) || !Number.isFinite(percentOff)) {
        continue;
      }

      seen.add(labelKey);
      settings.push({
        label,
        percentOff,
        updatedAt,
      });
    }

    return settings;
  }

  savePriceModifierSettings(settings: readonly PriceModifierSetting[]): void {
    this.setJsonState(
      "price_modifier_settings",
      settings.map((setting) => ({
        label: setting.label.trim(),
        percentOff: setting.percentOff,
        updatedAt: setting.updatedAt,
      })),
    );
  }

  saveBrandLogo(brandName: string, relativePath: string): BrandLogoRecord {
    const normalizedBrandName = brandName.trim();
    const brandKey = normalizeLookupKey(normalizedBrandName);
    const updatedAt = nowIso();

    this.sqlite
      .query(
        `INSERT INTO brand_logos (brand_key, brand_name, relative_path, updated_at)
         VALUES (?1, ?2, ?3, ?4)
         ON CONFLICT(brand_key) DO UPDATE SET
           brand_name = excluded.brand_name,
           relative_path = excluded.relative_path,
           updated_at = excluded.updated_at`,
      )
      .run(brandKey, normalizedBrandName, relativePath, updatedAt);

    return {
      brandKey,
      brandName: normalizedBrandName,
      relativePath,
      updatedAt,
    };
  }

  getBrandLogo(brandName: string): BrandLogoRecord | null {
    const brandKey = normalizeLookupKey(brandName);
    if (!brandKey) {
      return null;
    }

    const row = this.sqlite
      .query("SELECT * FROM brand_logos WHERE brand_key = ?1")
      .get(brandKey) as
      | {
          brand_key: string;
          brand_name: string;
          relative_path: string;
          updated_at: string;
        }
      | null;

    if (!row) {
      return null;
    }

    return {
      brandKey: row.brand_key,
      brandName: row.brand_name,
      relativePath: row.relative_path,
      updatedAt: row.updated_at,
    };
  }

  getBrandLogos(): BrandLogoRecord[] {
    const rows = this.sqlite
      .query("SELECT * FROM brand_logos ORDER BY brand_name ASC")
      .all() as Array<{
      brand_key: string;
      brand_name: string;
      relative_path: string;
      updated_at: string;
    }>;

    return rows.map((row) => ({
      brandKey: row.brand_key,
      brandName: row.brand_name,
      relativePath: row.relative_path,
      updatedAt: row.updated_at,
    }));
  }

  getSelectedCategoryIds(): string[] {
    return this.getSelectedCategories().map((category) => category.squareId);
  }
}

function compareVintages(left: string, right: string): number {
  const leftYear = /^\d{4}$/.test(left) ? Number.parseInt(left, 10) : null;
  const rightYear = /^\d{4}$/.test(right) ? Number.parseInt(right, 10) : null;

  if (leftYear != null && rightYear != null) {
    return rightYear - leftYear;
  }
  if (leftYear != null) {
    return -1;
  }
  if (rightYear != null) {
    return 1;
  }

  if (left === "N/V" && right !== "N/V") {
    return -1;
  }
  if (right === "N/V" && left !== "N/V") {
    return 1;
  }

  return left.localeCompare(right);
}

function parseStringArray(value: string): string[] {
  try {
    const parsed = JSON.parse(value) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter((entry): entry is string => typeof entry === "string");
  } catch {
    return [];
  }
}
