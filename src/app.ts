import { Hono } from "hono";
import type { Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
  type AuthenticationResponseJSON,
  type AuthenticatorTransportFuture,
  type RegistrationResponseJSON,
} from "@simplewebauthn/server";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Config } from "./config";
import { missingGoogleEnv, missingSquareEnv, publicPath } from "./config";
import {
  extractForwardedIp,
  isIpAllowed,
  parseIpWhitelist,
  parseOriginWhitelist,
  resolveCsvAllowedOrigin,
} from "./access-control";
import type {
  AdminPasskeyRecord,
  AppDatabase,
  BrandLogoRecord,
  CustomAttributeDefinitionRecord,
  SessionRecord,
  VintageNoteSetting,
} from "./database";
import {
  buildExportColumns,
  EXPORT_COLUMNS,
  MAPPING_DESCRIPTORS,
  normalizeExportColumnOrder,
  type ExportColumn,
  type MappingKey,
  type PriceModifierSetting,
  type ServingTemperatureSetting,
} from "./domain";
import { GoogleClient } from "./integrations/google";
import {
  SquareClient,
  type SquareCustomAttributeDefinition,
  type SquareCatalogObject,
} from "./integrations/square";
import {
  exportPreviewSummary,
  resolveMappings,
  SyncService,
} from "./services/sync-service";
import { inferImageExtension, sanitizeFileSegment } from "./services/export-bundle";
import {
  base64UrlToBytes,
  bytesToBase64Url,
  cleanText,
  escapeHtml,
  normalizeLookupKey,
  nowIso,
} from "./utils";

type AppVariables = {
  session: SessionRecord | null;
};

type DashboardView = "public" | "settings" | "admin";

type PickerOption = {
  id: string;
  name: string;
};

const ICONS = loadIcons();
const BRICOLAGE_FONT_FILE = "BricolageGrotesque-VariableFont_opsz,wdth,wght.ttf";
const PASSKEY_RP_NAME = "Rack & Pull";
const PASSKEY_USER_ID = new TextEncoder().encode("rackpull-admin");

type PasskeyStartResponse = {
  challengeId: string;
  options: unknown;
};

export interface AppServices {
  config: Config;
  db: AppDatabase;
  google: GoogleClient;
  square: SquareClient;
  syncService: SyncService;
}

export function createApp(services: AppServices) {
  const app = new Hono<{ Variables: AppVariables }>();

  app.use("*", async (c, next) => {
    const sessionId = getCookie(c, services.config.sessionCookieName);
    const session = sessionId ? services.db.getSession(sessionId) : null;
    c.set("session", session);
    await next();
  });

  app.get("/", (c) => {
    const session = c.get("session");
    if (!session) {
      return c.html(renderAdminLoginPage(services, c.req.url));
    }

    return c.redirect(publicPath(services.config, "/settings"));
  });

  app.get("/settings", (c) => {
    const authRedirect = requireAdmin(services, c);
    if (authRedirect) {
      return authRedirect;
    }

    const session = c.get("session");
    return c.html(renderDashboard(services, session, c.req.url, "settings"));
  });

  app.get("/settings/admin", (c) => {
    const authRedirect = requireAdmin(services, c);
    if (authRedirect) {
      return authRedirect;
    }

    const session = c.get("session");
    return c.html(renderDashboard(services, session, c.req.url, "admin"));
  });

  app.get("/admin/login", (c) => {
    const session = c.get("session");
    if (session) {
      return c.redirect(publicPath(services.config, "/settings"));
    }

    return c.html(renderAdminLoginPage(services, c.req.url));
  });

  app.post("/admin/login", async (c) => {
    const formData = await c.req.formData();
    const username = cleanText(formData.get("username"));
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("password_confirm") ?? "");
    const existingAdmin = services.db.getAdminUser();

    if (!username) {
      return c.redirect(withMessage(services.config, "/admin/login", "error", "Enter a username."));
    }

    if (!existingAdmin) {
      if (password.length < 12) {
        return c.redirect(
          withMessage(
            services.config,
            "/admin/login",
            "error",
            "Choose a password with at least 12 characters.",
          ),
        );
      }

      if (password !== confirmPassword) {
        return c.redirect(
          withMessage(services.config, "/admin/login", "error", "Passwords do not match."),
        );
      }

      const passwordHash = await Bun.password.hash(password);
      services.db.saveAdminUser(username, passwordHash);
      const session = services.db.createSession(username);
      setSessionCookie(c, services.config, session.sessionId);
      return c.redirect(
        withMessage(services.config, "/settings/admin", "notice", "Admin account created."),
      );
    }

    if (username !== existingAdmin.username) {
      return c.redirect(
        withMessage(services.config, "/admin/login", "error", "Invalid admin credentials."),
      );
    }

    const passwordMatches = await Bun.password.verify(password, existingAdmin.passwordHash);
    if (!passwordMatches) {
      return c.redirect(
        withMessage(services.config, "/admin/login", "error", "Invalid admin credentials."),
      );
    }

    const session = services.db.createSession(existingAdmin.username);
    setSessionCookie(c, services.config, session.sessionId);
    return c.redirect(withMessage(services.config, "/settings", "notice", "Signed in."));
  });

  app.post("/admin/passkeys/auth/start", async (c) => {
    const adminUser = services.db.getAdminUser();
    if (!adminUser) {
      return c.json({ ok: false, error: "Create an admin account first." }, 400);
    }

    const passkeys = services.db.getAdminPasskeys();
    if (passkeys.length === 0) {
      return c.json({ ok: false, error: "No passkeys are registered yet." }, 400);
    }

    const options = await generateAuthenticationOptions({
      rpID: passkeyRpId(services.config),
      allowCredentials: passkeys.map((passkey) => ({
        id: passkey.credentialId,
        transports: toAuthenticatorTransports(passkey.transports),
      })),
      userVerification: "preferred",
    });
    const challengeRecord = services.db.createAdminPasskeyChallenge(
      "authentication",
      options.challenge,
    );

    return c.json({
      ok: true,
      challengeId: challengeRecord.challengeId,
      options,
    } satisfies PasskeyStartResponse & { ok: true });
  });

  app.post("/admin/passkeys/auth/finish", async (c) => {
    try {
      const body = (await c.req.json()) as {
        challengeId?: string;
        response?: AuthenticationResponseJSON;
      };
      const challengeId = cleanText(body.challengeId);
      const response = body.response;

      if (!challengeId || !response?.id) {
        return c.json({ ok: false, error: "Passkey response is incomplete." }, 400);
      }

      const adminUser = services.db.getAdminUser();
      if (!adminUser) {
        return c.json({ ok: false, error: "Create an admin account first." }, 400);
      }

      const challenge = services.db.consumeAdminPasskeyChallenge(challengeId, "authentication");
      if (!challenge) {
        return c.json({ ok: false, error: "That passkey sign-in expired. Try again." }, 400);
      }

      const passkey = services.db.getAdminPasskey(response.id);
      if (!passkey) {
        return c.json({ ok: false, error: "That passkey is not registered." }, 404);
      }

      const verification = await verifyAuthenticationResponse({
        response,
        expectedChallenge: challenge.challenge,
        expectedOrigin: services.config.appOrigin,
        expectedRPID: passkeyRpId(services.config),
        credential: {
          id: passkey.credentialId,
          publicKey: base64UrlToBytes(passkey.publicKeyB64),
          counter: passkey.counter,
          transports: toAuthenticatorTransports(passkey.transports),
        },
      });

      if (!verification.verified) {
        return c.json({ ok: false, error: "Passkey verification failed." }, 401);
      }

      services.db.updateAdminPasskeyCounter(
        passkey.credentialId,
        verification.authenticationInfo.newCounter,
      );
      const session = services.db.createSession(adminUser.username);
      setSessionCookie(c, services.config, session.sessionId);
      return c.json({
        ok: true,
        redirectTo: publicPath(services.config, "/settings"),
      });
    } catch (error) {
      return c.json(
        {
          ok: false,
          error: error instanceof Error ? error.message : "Passkey sign-in failed.",
        },
        400,
      );
    }
  });

  app.get("/health", (c) => c.json({ ok: true, now: nowIso() }));

  app.get("/assets/fonts/bricolage-grotesque.ttf", () => {
    return new Response(Bun.file(join(process.cwd(), "fonts", BRICOLAGE_FONT_FILE)), {
      headers: {
        "content-type": "font/ttf",
        "cache-control": "public, max-age=31536000, immutable",
      },
    });
  });

  app.get("/settings/brand-logos/preview", async (c) => {
    const authRedirect = requireAdmin(services, c);
    if (authRedirect) {
      return authRedirect;
    }

    const brandName = cleanText(c.req.query("brand"));
    if (!brandName) {
      return c.text("Missing brand name.", 400);
    }

    const logo = services.db.getBrandLogo(brandName);
    if (!logo) {
      return c.text("Logo not found.", 404);
    }

    const file = Bun.file(join(services.config.exportDirectory, logo.relativePath));
    if (!(await file.exists())) {
      return c.text("Logo file missing.", 404);
    }

    return new Response(file, {
      headers: {
        "content-type": file.type || "application/octet-stream",
        "cache-control": "private, max-age=60",
      },
    });
  });

  app.get("/auth/google/start", (c) => {
    const authRedirect = requireAdmin(services, c);
    if (authRedirect) {
      return authRedirect;
    }

    const missing = missingGoogleEnv(services.config);
    if (missing.length > 0) {
      return c.redirect(
        withMessage(
          services.config,
          "/settings",
          "error",
          `Missing Google config: ${missing.join(", ")}`,
        ),
      );
    }

    const state = services.db.createOauthState("google");
    const forceConsent = !services.db.getTokens("google")?.refreshToken;
    return c.redirect(services.google.getAuthorizeUrl(state, forceConsent));
  });

  app.get("/auth/google/callback", async (c) => {
    const state = c.req.query("state");
    const code = c.req.query("code");
    if (!state || !code || !services.db.consumeOauthState("google", state)) {
      return c.redirect(withMessage(services.config, "/", "error", "Invalid Google OAuth state."));
    }

    try {
      const { email } = await services.google.exchangeCode(code);
      return c.redirect(
        withMessage(services.config, "/settings", "notice", `Google connected as ${email}.`),
      );
    } catch (error) {
      return c.redirect(
        withMessage(
          services.config,
          "/settings",
          "error",
          error instanceof Error ? error.message : "Google connect failed.",
        ),
      );
    }
  });

  app.get("/auth/square/start", (c) => {
    const authRedirect = requireAdmin(services, c);
    if (authRedirect) {
      return authRedirect;
    }

    const missing = missingSquareEnv(services.config);
    if (missing.length > 0) {
      return c.redirect(
        withMessage(
          services.config,
          "/settings",
          "error",
          `Missing Square config: ${missing.join(", ")}`,
        ),
      );
    }

    const state = services.db.createOauthState("square");
    return c.redirect(services.square.getAuthorizeUrl(state));
  });

  app.get("/auth/square/callback", async (c) => {
    const state = c.req.query("state");
    const code = c.req.query("code");
    if (!state || !code || !services.db.consumeOauthState("square", state)) {
      return c.redirect(withMessage(services.config, "/", "error", "Invalid Square OAuth state."));
    }

    try {
      await services.square.exchangeCode(code);
      services.syncService.scheduleDebouncedSync("square-connect", 2_000);
      return c.redirect(withMessage(services.config, "/settings", "notice", "Square connected."));
    } catch (error) {
      return c.redirect(
        withMessage(
          services.config,
          "/settings",
          "error",
          error instanceof Error ? error.message : "Square connect failed.",
        ),
      );
    }
  });

  app.post("/admin/logout", (c) => {
    const session = c.get("session");
    if (session) {
      services.db.deleteSession(session.sessionId);
    }
    deleteCookie(c, services.config.sessionCookieName, { path: "/" });
    return c.redirect(publicPath(services.config, "/"));
  });

  app.post("/admin/account", async (c) => {
    const authRedirect = requireAdmin(services, c);
    if (authRedirect) {
      return authRedirect;
    }

    const existingAdmin = services.db.getAdminUser();
    if (!existingAdmin) {
      return c.redirect(withMessage(services.config, "/admin/login", "error", "Create an admin account first."));
    }

    const formData = await c.req.formData();
    const username = cleanText(formData.get("username"));
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("password_confirm") ?? "");

    if (!username) {
      return c.redirect(
        withMessage(services.config, "/settings/admin", "error", "Admin username cannot be blank."),
      );
    }

    let passwordHash = existingAdmin.passwordHash;
    if (password || confirmPassword) {
      if (password.length < 12) {
        return c.redirect(
          withMessage(
            services.config,
            "/settings/admin",
            "error",
            "Use at least 12 characters for the new admin password.",
          ),
        );
      }

      if (password !== confirmPassword) {
        return c.redirect(
          withMessage(services.config, "/settings/admin", "error", "Passwords do not match."),
        );
      }

      passwordHash = await Bun.password.hash(password);
    }

    services.db.saveAdminUser(username, passwordHash);
    const session = services.db.createSession(username);
    setSessionCookie(c, services.config, session.sessionId);
    return c.redirect(
      withMessage(services.config, "/settings/admin", "notice", "Admin access updated."),
    );
  });

  app.post("/settings/admin/passkeys/register/start", async (c) => {
    const authRedirect = requireAdmin(services, c);
    if (authRedirect) {
      return c.json({ ok: false, error: "Sign in as admin to continue." }, 401);
    }

    const adminUser = services.db.getAdminUser();
    if (!adminUser) {
      return c.json({ ok: false, error: "Create an admin account first." }, 400);
    }

    const label = cleanText((await c.req.json().catch(() => ({})))?.label);
    const options = await generateRegistrationOptions({
      rpName: PASSKEY_RP_NAME,
      rpID: passkeyRpId(services.config),
      userName: adminUser.username,
      userID: PASSKEY_USER_ID,
      userDisplayName: adminUser.username,
      excludeCredentials: services.db.getAdminPasskeys().map((passkey) => ({
        id: passkey.credentialId,
        transports: toAuthenticatorTransports(passkey.transports),
      })),
      authenticatorSelection: {
        residentKey: "preferred",
        userVerification: "preferred",
      },
    });
    const challengeRecord = services.db.createAdminPasskeyChallenge(
      "registration",
      options.challenge,
    );

    return c.json({
      ok: true,
      challengeId: challengeRecord.challengeId,
      label,
      options,
    } satisfies PasskeyStartResponse & { ok: true; label: string });
  });

  app.post("/settings/admin/passkeys/register/finish", async (c) => {
    const authRedirect = requireAdmin(services, c);
    if (authRedirect) {
      return c.json({ ok: false, error: "Sign in as admin to continue." }, 401);
    }

    try {
      const body = (await c.req.json()) as {
        challengeId?: string;
        label?: string;
        response?: RegistrationResponseJSON;
      };
      const challengeId = cleanText(body.challengeId);
      const response = body.response;
      const label = cleanText(body.label);

      if (!challengeId || !response?.id) {
        return c.json({ ok: false, error: "Passkey registration is incomplete." }, 400);
      }

      const challenge = services.db.consumeAdminPasskeyChallenge(challengeId, "registration");
      if (!challenge) {
        return c.json({ ok: false, error: "That passkey registration expired. Try again." }, 400);
      }

      const verification = await verifyRegistrationResponse({
        response,
        expectedChallenge: challenge.challenge,
        expectedOrigin: services.config.appOrigin,
        expectedRPID: passkeyRpId(services.config),
      });

      if (!verification.verified || !verification.registrationInfo) {
        return c.json({ ok: false, error: "Passkey registration could not be verified." }, 400);
      }

      const credential = verification.registrationInfo.credential;
      services.db.saveAdminPasskey({
        credentialId: credential.id,
        label: label || buildPasskeyLabel(c.req.header("user-agent") ?? ""),
        publicKeyB64: bytesToBase64Url(credential.publicKey),
        counter: credential.counter,
        transports: credential.transports ?? [],
      });

      return c.json({
        ok: true,
        redirectTo: withMessage(
          services.config,
          "/settings/admin",
          "notice",
          "Passkey saved.",
        ),
      });
    } catch (error) {
      return c.json(
        {
          ok: false,
          error: error instanceof Error ? error.message : "Passkey registration failed.",
        },
        400,
      );
    }
  });

  app.post("/settings/admin/passkeys/delete", async (c) => {
    const authRedirect = requireAdmin(services, c);
    if (authRedirect) {
      return authRedirect;
    }

    const credentialId = cleanText((await c.req.formData()).get("credential_id"));
    if (!credentialId) {
      return c.redirect(
        withMessage(services.config, "/settings/admin", "error", "Choose a passkey first."),
      );
    }

    services.db.deleteAdminPasskey(credentialId);
    return c.redirect(withMessage(services.config, "/settings/admin", "notice", "Passkey removed."));
  });

  app.post("/settings/admin/whitelist", async (c) => {
    const authRedirect = requireAdmin(services, c);
    if (authRedirect) {
      return authRedirect;
    }

    const formData = await c.req.formData();
    const { origins, invalid } = parseOriginWhitelist(formData.get("allowed_origins"));
    const { addresses, invalid: invalidAddresses } = parseIpWhitelist(
      formData.get("allowed_ip_addresses"),
    );
    const allInvalid = [...invalid, ...invalidAddresses];

    if (allInvalid.length > 0) {
      return c.redirect(
        withMessage(
          services.config,
          "/settings/admin",
          "error",
          `Invalid whitelist entries: ${allInvalid.join(", ")}`,
        ),
      );
    }

    services.db.setJsonState("allowed_origins", origins);
    services.db.setJsonState("allowed_ip_addresses", addresses);
    return c.redirect(
      withMessage(services.config, "/settings/admin", "notice", "CSV access rules updated."),
    );
  });

  app.post("/settings/categories", async (c) => {
    const authRedirect = requireAdmin(services, c);
    if (authRedirect) {
      return authRedirect;
    }

    const formData = await c.req.formData();
    const categories = services.db.getCategories();
    const orderedIds = parseOrderedValues(
      formData.get("selected_categories_order"),
      categories.map((category) => category.squareId),
    );
    const selected =
      orderedIds.length > 0
        ? orderedIds.map((squareId, index) => ({
            squareId,
            sortOrder: index + 1,
          }))
        : categories
            .filter((category) => formData.get(`selected_${category.squareId}`) === "on")
            .map((category) => ({
              squareId: category.squareId,
              sortOrder: Number.parseInt(String(formData.get(`order_${category.squareId}`) ?? "999"), 10),
            }))
            .sort(
              (left, right) => left.sortOrder - right.sortOrder || left.squareId.localeCompare(right.squareId),
            )
            .map((entry, index) => ({
              squareId: entry.squareId,
              sortOrder: index + 1,
            }));

    services.db.saveCategorySelection(selected);
    services.syncService.scheduleDebouncedSync("category-update", 1_000);
    return c.redirect(withMessage(services.config, "/settings", "notice", "Category selection saved."));
  });

  app.post("/settings/mappings", async (c) => {
    const authRedirect = requireAdmin(services, c);
    if (authRedirect) {
      return authRedirect;
    }

    const formData = await c.req.formData();
    const definitionMap = new Map(
      services.db
        .getCustomAttributeDefinitions()
        .map((definition) => [definition.attributeKey, definition] as const),
    );

    const upserts = [];
    for (const descriptor of MAPPING_DESCRIPTORS) {
      const attributeKey = cleanText(formData.get(`mapping_${descriptor.key}`));
      if (!attributeKey) {
        services.db.deleteMapping(descriptor.key);
        continue;
      }

      const definition = definitionMap.get(attributeKey);
      if (!definition) {
        return c.redirect(
          withMessage(
            services.config,
            "/settings",
            "error",
            `Unknown attribute selected for ${descriptor.label}.`,
          ),
        );
      }

      upserts.push({
        mappingKey: descriptor.key,
        attributeKey,
        attributeName: definition.name,
        source: "manual" as const,
        updatedAt: nowIso(),
      });
    }

    services.db.saveMappings(upserts);
    services.syncService.scheduleDebouncedSync("mapping-update", 1_000);
    return c.redirect(withMessage(services.config, "/settings", "notice", "Field mappings saved."));
  });

  app.post("/settings/variations", async (c) => {
    const authRedirect = requireAdmin(services, c);
    if (authRedirect) {
      return authRedirect;
    }

    const variationNames = parseOrderedValues(
      (await c.req.formData()).get("selected_variation_names"),
      services.db.getVariationNames(),
    );
    services.db.setJsonState("selected_variation_names", variationNames);
    services.syncService.scheduleDebouncedSync("variation-filter-update", 1_000);
    return c.redirect(withMessage(services.config, "/settings", "notice", "Variation filter saved."));
  });

  app.post("/settings/columns", async (c) => {
    const authRedirect = requireAdmin(services, c);
    if (authRedirect) {
      return authRedirect;
    }

    const formData = await c.req.formData();
    const availableColumns = buildExportColumns(services.db.getPriceModifierSettings());
    const orderedFromForm = parseOrderedValues(formData.get("export_column_order"), availableColumns);
    const ordered =
      orderedFromForm.length > 0
        ? orderedFromForm
        : availableColumns.map((column) => ({
            column,
            sortOrder: Number.parseInt(String(formData.get(`column_order_${column}`) ?? "999"), 10),
          }))
            .sort(
              (left, right) => left.sortOrder - right.sortOrder || left.column.localeCompare(right.column),
            )
            .map((entry) => entry.column);

    services.db.setJsonState(
      "export_column_order",
      normalizeExportColumnOrder(ordered, availableColumns),
    );
    services.syncService.scheduleDebouncedSync("column-order-update", 1_000);
    return c.redirect(withMessage(services.config, "/settings", "notice", "Column order saved."));
  });

  app.post("/settings/brand-logos", async (c) => {
    const authRedirect = requireAdmin(services, c);
    if (authRedirect) {
      return authRedirect;
    }

    const formData = await c.req.formData();
    const brandName = cleanText(formData.get("brand_name"));
    const file = formData.get("brand_logo");

    if (!brandName) {
      return c.redirect(withMessage(services.config, "/settings", "error", "Choose a brand first."));
    }

    if (!(file instanceof File) || file.size <= 0) {
      return c.redirect(
        withMessage(services.config, "/settings", "error", `Choose a logo file for ${brandName}.`),
      );
    }

    if (file.type && !file.type.startsWith("image/")) {
      return c.redirect(
        withMessage(services.config, "/settings", "error", "Brand logos must be image files."),
      );
    }

    try {
      const relativePath = buildBrandLogoRelativePath(brandName, file);
      const absolutePath = join(services.config.exportDirectory, relativePath);
      const previousLogo = services.db.getBrandLogo(brandName);

      await mkdir(join(services.config.exportDirectory, "brands"), { recursive: true });
      await writeFile(absolutePath, Buffer.from(await file.arrayBuffer()));
      services.db.saveBrandLogo(brandName, relativePath);

      if (previousLogo && previousLogo.relativePath !== relativePath) {
        await removeFileIfPresent(join(services.config.exportDirectory, previousLogo.relativePath));
      }

      services.syncService.scheduleDebouncedSync("brand-logo-update", 1_000);
      return c.redirect(
        withMessage(
          services.config,
          "/settings",
          "notice",
          `Saved logo for ${brandName}. The export will refresh shortly.`,
        ),
      );
    } catch (error) {
      return c.redirect(
        withMessage(
          services.config,
          "/settings",
          "error",
          error instanceof Error ? error.message : "Brand logo upload failed.",
        ),
      );
    }
  });

  app.post("/settings/vintage-notes", async (c) => {
    const authRedirect = requireAdmin(services, c);
    if (authRedirect) {
      return authRedirect;
    }

    const formData = await c.req.formData();
    const currentVintages = services.db.getKnownVintages();
    const existingByVintage = new Map(
      services.db.getVintageNoteSettings().map((setting) => [setting.vintage, setting] as const),
    );
    const updatedAt = nowIso();
    const nextSettings: VintageNoteSetting[] = [];

    for (const vintage of currentVintages) {
      const fieldKey = encodeURIComponent(vintage);
      const note = normalizeTextareaValue(formData.get(`vintage_note_${fieldKey}`));
      const brands = formData
        .getAll(`vintage_brands_${fieldKey}`)
        .map((value) => normalizeTextareaValue(value))
        .filter(Boolean);

      if (!note) {
        continue;
      }

      nextSettings.push({
        vintage,
        note,
        brands: [...new Set(brands)].sort((left, right) => left.localeCompare(right)),
        updatedAt,
      });
    }

    for (const [vintage, existing] of existingByVintage) {
      if (currentVintages.includes(vintage)) {
        continue;
      }
      nextSettings.push(existing);
    }

    services.db.saveVintageNoteSettings(nextSettings);
    services.syncService.scheduleDebouncedSync("vintage-notes-update", 1_000);
    return c.redirect(withMessage(services.config, "/settings", "notice", "Vintage notes saved."));
  });

  app.post("/settings/serving-temperatures", async (c) => {
    const authRedirect = requireAdmin(services, c);
    if (authRedirect) {
      return authRedirect;
    }

    const formData = await c.req.formData();
    const currentWineTypes = services.db.getKnownWineTypes();
    const existingByWineType = new Map(
      services.db
        .getServingTemperatureSettings()
        .map((setting) => [normalizeLookupKey(setting.wineType), setting] as const),
    );
    const updatedAt = nowIso();
    const nextSettings: ServingTemperatureSetting[] = [];

    for (const wineType of currentWineTypes) {
      const fieldKey = encodeURIComponent(wineType);
      const value = normalizeTextareaValue(formData.get(`serving_temperature_${fieldKey}`));

      if (!value) {
        continue;
      }

      nextSettings.push({
        wineType,
        value,
        updatedAt,
      });
    }

    for (const [wineTypeKey, existing] of existingByWineType) {
      if (currentWineTypes.some((wineType) => normalizeLookupKey(wineType) === wineTypeKey)) {
        continue;
      }
      nextSettings.push(existing);
    }

    services.db.saveServingTemperatureSettings(nextSettings);
    services.syncService.scheduleDebouncedSync("serving-temperature-update", 1_000);
    return c.redirect(
      withMessage(services.config, "/settings", "notice", "Serving temperatures saved."),
    );
  });

  app.post("/settings/price-modifiers", async (c) => {
    const authRedirect = requireAdmin(services, c);
    if (authRedirect) {
      return authRedirect;
    }

    const formData = await c.req.formData();
    const labels = formData.getAll("price_modifier_label");
    const percents = formData.getAll("price_modifier_percent_off");
    const nextSettings: PriceModifierSetting[] = [];
    const seen = new Set<string>();
    const reservedColumns = new Set(EXPORT_COLUMNS.map((column) => normalizeLookupKey(column)));
    const updatedAt = nowIso();
    const totalRows = Math.max(labels.length, percents.length);

    for (let index = 0; index < totalRows; index += 1) {
      const label = cleanText(labels[index]);
      const percentText = cleanText(percents[index]);

      if (!label && !percentText) {
        continue;
      }

      if (!label) {
        return c.redirect(
          withMessage(
            services.config,
            "/settings",
            "error",
            `Enter a column name for price modifier row ${index + 1}.`,
          ),
        );
      }

      const labelKey = normalizeLookupKey(label);
      if (reservedColumns.has(labelKey)) {
        return c.redirect(
          withMessage(
            services.config,
            "/settings",
            "error",
            `"${label}" is already used by a built-in export column.`,
          ),
        );
      }

      if (seen.has(labelKey)) {
        return c.redirect(
          withMessage(
            services.config,
            "/settings",
            "error",
            `Duplicate price modifier column: "${label}".`,
          ),
        );
      }

      if (!percentText) {
        return c.redirect(
          withMessage(
            services.config,
            "/settings",
            "error",
            `Enter a percent-off value for "${label}".`,
          ),
        );
      }

      const percentOff = Number.parseFloat(percentText);
      if (!Number.isFinite(percentOff) || percentOff < -100 || percentOff > 100) {
        return c.redirect(
          withMessage(
            services.config,
            "/settings",
            "error",
            `"${label}" must use a percent-off value between -100 and 100.`,
          ),
        );
      }

      seen.add(labelKey);
      nextSettings.push({
        label,
        percentOff,
        updatedAt,
      });
    }

    services.db.savePriceModifierSettings(nextSettings);
    services.syncService.scheduleDebouncedSync("price-modifiers-update", 1_000);
    return c.redirect(
      withMessage(services.config, "/settings", "notice", "Price modifiers saved."),
    );
  });

  app.post("/sync", async (c) => {
    const authRedirect = requireAdmin(services, c);
    if (authRedirect) {
      return authRedirect;
    }

    try {
      await services.syncService.runSync("manual");
      return c.redirect(withMessage(services.config, "/settings", "notice", "Manual sync completed."));
    } catch (error) {
      return c.redirect(
        withMessage(
          services.config,
          "/settings",
          "error",
          error instanceof Error ? error.message : "Manual sync failed.",
        ),
      );
    }
  });

  app.post("/webhooks/square", async (c) => {
    const body = await c.req.text();
    const signature =
      c.req.header("x-square-hmacsha256-signature") ?? c.req.header("x-square-signature");
    const webhookUrl = forwardedExternalUrl(c.req.raw);
    const verified = await services.square.verifyWebhookSignature(webhookUrl, body, signature ?? null);
    if (!verified) {
      return c.text("invalid signature", 401);
    }

    const payload = JSON.parse(body) as { type?: string; event_type?: string };
    const eventType = payload.type ?? payload.event_type ?? "";
    if (eventType === "catalog.version.updated") {
      services.syncService.scheduleDebouncedSync("webhook", 5_000);
    }

    return c.json({ ok: true });
  });

  app.options("/exports/current.csv", (c) => {
    const allowedIpAddresses = services.db.getJsonState<string[]>("allowed_ip_addresses") ?? [];
    const requestIp = extractForwardedIp(c.req.raw.headers);
    if (!isIpAllowed(requestIp, allowedIpAddresses)) {
      return c.text("forbidden", 403);
    }

    const allowedOrigin = resolveCsvAllowedOrigin(
      c.req.header("origin") ?? null,
      services.db.getJsonState<string[]>("allowed_origins") ?? [],
    );
    applyCsvOriginHeaders(c, allowedOrigin);
    c.header("access-control-allow-methods", "GET, OPTIONS");
    c.header("access-control-allow-headers", "Content-Type");
    return c.body(null, 204);
  });

  app.get("/exports/current.csv", (c) => {
    const allowedIpAddresses = services.db.getJsonState<string[]>("allowed_ip_addresses") ?? [];
    const requestIp = extractForwardedIp(c.req.raw.headers);
    if (!isIpAllowed(requestIp, allowedIpAddresses)) {
      return c.text("forbidden", 403);
    }

    const csv = services.db.getState("current_csv");
    if (!csv) {
      return c.text("No export available yet.", 404);
    }

    const allowedOrigin = resolveCsvAllowedOrigin(
      c.req.header("origin") ?? null,
      services.db.getJsonState<string[]>("allowed_origins") ?? [],
    );
    applyCsvOriginHeaders(c, allowedOrigin);
    c.header("content-type", "text/csv; charset=utf-8");
    if (c.req.query("download") === "1") {
      c.header("content-disposition", 'attachment; filename="rack-and-pull-current.csv"');
    }
    return c.body(csv);
  });

  return app;
}

function requireAdmin(services: AppServices, c: Context<{ Variables: AppVariables }>) {
  const session = c.get("session");
  if (!session) {
    return c.redirect(
      withMessage(services.config, "/admin/login", "error", "Sign in as admin to continue."),
    );
  }

  return null;
}

function renderDashboard(
  services: AppServices,
  session: SessionRecord | null,
  requestUrl: string,
  view: DashboardView,
): string {
  const db = services.db;
  const url = new URL(requestUrl);
  const notice = url.searchParams.get("notice");
  const error = url.searchParams.get("error");
  const adminView = view !== "public";
  const dashboardView = view === "settings";
  const adminSettingsView = view === "admin";
  const adminUser = db.getAdminUser();
  const hasAdminUser = Boolean(adminUser);

  const squareToken = db.getTokens("square");
  const googleToken = db.getTokens("google");
  const spreadsheetState = db.getJsonState<{ spreadsheetUrl: string }>("spreadsheet_state");
  const recentSyncRuns = db.getRecentSyncRuns(6);
  const categories = db.getCategories().sort((left, right) => left.name.localeCompare(right.name));
  const definitions = toSquareDefinitions(db.getCustomAttributeDefinitions());
  const resolvedMappings = resolveMappings(definitions, db.getMappings());
  const selectedCategories = db.getSelectedCategories();
  const categoryOptions = categories.map((category) => ({
    id: category.squareId,
    name: category.name,
  }));
  const variationOptions = db.getVariationNames().map((name) => ({
    id: name,
    name,
  }));
  const selectedVariationNames = parseOrderedValues(
    JSON.stringify(db.getJsonState<string[]>("selected_variation_names") ?? []),
    variationOptions.map((option) => option.id),
  );
  const csvDownloadUrl = `${publicPath(services.config, "/exports/current.csv")}?download=1`;
  const csvExists = Boolean(db.getState("current_csv"));
  const priceModifiers = db.getPriceModifierSettings();
  const exportColumns = buildExportColumns(priceModifiers);
  const columnOrder = normalizeExportColumnOrder(
    db.getJsonState<string[]>("export_column_order"),
    exportColumns,
  );
  const webDavAccess = getWebDavAccessDetails(services.config);
  const knownBrands = db.getKnownBrands();
  const knownVintages = db.getKnownVintages();
  const knownWineTypes = db.getKnownWineTypes();
  const allowedOrigins = db.getJsonState<string[]>("allowed_origins") ?? [];
  const allowedIpAddresses = db.getJsonState<string[]>("allowed_ip_addresses") ?? [];
  const vintageNoteSettings = db.getVintageNoteSettings();
  const servingTemperatureSettings = db.getServingTemperatureSettings();
  const adminPasskeys = db.getAdminPasskeys();
  const brandLogosByKey = new Map(
    db.getBrandLogos().map((logo) => [normalizeLookupKey(logo.brandName), logo] as const),
  );

  const setupWarnings: string[] = [];
  if (missingGoogleEnv(services.config).length > 0) {
    setupWarnings.push(`Missing Google env: ${missingGoogleEnv(services.config).join(", ")}`);
  }
  if (missingSquareEnv(services.config).length > 0) {
    setupWarnings.push(`Missing Square env: ${missingSquareEnv(services.config).join(", ")}`);
  }
  if (resolvedMappings.missing.length > 0 && squareToken) {
    setupWarnings.push(`Missing Square field definitions: ${resolvedMappings.missing.join(", ")}`);
  }

  const lastSuccess = db.getState("last_successful_sync_at");
  const lastFailure = db.getState("last_failed_sync_at");
  const lastError = db.getState("last_sync_error");
  const exportCount = db.countExportRows();

  return pageTemplate(
    services.config,
    "Rack & Pull",
    `
      <div class="shell">
        <header class="topbar">
          <h1 class="app-title">${renderIcon("app")}<span>Rack & Pull</span></h1>
          <div class="topbar-actions">
            ${renderThemeToggle()}
            ${session && spreadsheetState ? renderTopbarLink("sheet", spreadsheetState.spreadsheetUrl, "View Spreadsheet") : ""}
            ${session && csvExists ? renderTopbarLink("csv", csvDownloadUrl, "CSV", { download: "rack-and-pull-current.csv" }) : ""}
            ${dashboardView && webDavAccess && session ? renderPanelToggle("server", "webdav-access", "WebDAV", "WebDAV") : ""}
            ${dashboardView && session ? renderTopbarLink("gear", publicPath(services.config, "/settings/admin"), "Settings") : ""}
            ${adminSettingsView && session ? renderTopbarLink("waveform", publicPath(services.config, "/settings"), "Dashboard") : ""}
            ${view === "public" && session ? renderTopbarLink("waveform", publicPath(services.config, "/settings"), "Dashboard") : ""}
            ${!adminView && !session ? renderTopbarLink("sliders", publicPath(services.config, "/admin/login"), hasAdminUser ? "Admin login" : "Create admin account") : ""}
            ${session ? renderTopbarFormButton(services.config, "portal", "Sign out", "/admin/logout") : ""}
          </div>
        </header>

        ${notice ? `<div class="flash notice">${escapeHtml(notice)}</div>` : ""}
        ${error ? `<div class="flash error">${escapeHtml(error)}</div>` : ""}

        <section class="grid cards">
          ${statusCard("square", "Square", squareToken ? "Connected" : "Not connected", squareToken ? "connected" : "idle", squareToken ? "Catalog access ready." : adminView ? "Connect Square OAuth to start importing products." : "Admin login required to connect Square.", adminView && !squareToken ? `<a class="button" href="${publicPath(services.config, "/auth/square/start")}">Connect Square</a>` : "")}
          ${statusCard("google", "Google", googleToken ? "Connected" : "Not connected", googleToken ? "connected" : "idle", googleToken ? adminView ? `Connected as ${escapeHtml(String(googleToken.metadata.email ?? "unknown"))}. Background sync will keep working from the stored token.` : "Managed spreadsheet access is configured. Background sync runs from the stored server token." : adminView ? "Connect Google to create and update the managed spreadsheet." : "Admin login required to connect Google.", adminView && !googleToken ? `<a class="button" href="${publicPath(services.config, "/auth/google/start")}">Connect Google</a>` : "")}
          ${statusCard("sheet", "Exports", exportPreviewSummary(exportCount), csvExists ? "connected" : "idle", `${spreadsheetState ? "Managed spreadsheet is ready." : "Spreadsheet not created yet."}<br>${csvExists ? "Public CSV is published." : "CSV not published yet."}`, "")}
        </section>

        ${
          !adminView
            ? renderCollapsiblePanel({
                id: "admin-controls",
                iconKey: "sliders",
                title: "Admin controls",
                badge: hasAdminUser ? "Secure access" : "Setup required",
                body: `
                  <p>Rack &amp; Pull runs as a background service from the stored Square and Google tokens. Browser sign-in is only for the admin settings area; it does not need to stay open for syncs to continue.</p>
                  <div class="form-actions">
                    <a class="button" href="${publicPath(services.config, "/admin/login")}">${hasAdminUser ? "Admin login" : "Create admin account"}</a>
                  </div>
                `,
              })
            : ""
        }

        ${
          dashboardView && webDavAccess && session
            ? `<section class="panel" id="webdav-access" hidden>
                <div class="panel-header">
                  <div>
                    <h2 class="section-title">${renderIcon("server")}<span>WebDAV export access</span></h2>
                    <p>Use Finder on macOS with <strong>Go</strong> <span aria-hidden="true">&rarr;</span> <strong>Connect to Server</strong>, then enter the WebDAV URL below. This share is read-only and exposes the export bundle with <code>current.csv</code> plus the image folders.</p>
                  </div>
                </div>
                <dl class="stats detail-grid ftp-grid">
                  <div><dt>Protocol</dt><dd>WebDAV over HTTPS</dd></div>
                  <div><dt>Username</dt><dd>${renderCopyField(webDavAccess.username)}</dd></div>
                  <div><dt>Password</dt><dd>${renderCopyField(webDavAccess.password)}</dd></div>
                  <div><dt>Finder URL</dt><dd>${renderCopyField(webDavAccess.url)}</dd></div>
                </dl>
              </section>`
            : ""
        }

        ${
          dashboardView
            ? renderCollapsiblePanel({
                id: "sync-status",
                iconKey: "waveform",
                title: "Sync status",
                badge: `${exportCount} rows`,
                body: `
                  <div class="panel-actions-row">
                    <p>Square webhooks mark the catalog dirty. An hourly reconcile runs in the background.</p>
                    <form method="post" action="${publicPath(services.config, "/sync")}">
                      <button class="button" ${!squareToken || !googleToken ? "disabled" : ""}>${renderButtonLabel("sync", "Sync now")}</button>
                    </form>
                  </div>
                  <dl class="stats">
                    <div><dt>Last success</dt><dd>${escapeHtml(lastSuccess ?? "Never")}</dd></div>
                    <div><dt>Last failure</dt><dd>${escapeHtml(lastFailure ?? "Never")}</dd></div>
                    <div><dt>Last error</dt><dd>${escapeHtml(lastError || "None")}</dd></div>
                    <div><dt>Rows exported</dt><dd>${exportCount}</dd></div>
                  </dl>
                  <table>
                    <thead><tr><th>Started</th><th>Status</th><th>Trigger</th><th>Message</th></tr></thead>
                    <tbody>
                      ${recentSyncRuns
                        .map(
                          (run) => `<tr>
                            <td>${escapeHtml(run.startedAt)}</td>
                            <td><span class="pill ${escapeHtml(run.status)}">${escapeHtml(run.status)}</span></td>
                            <td>${escapeHtml(run.triggerSource)}</td>
                            <td>${escapeHtml(run.message ?? "—")}</td>
                          </tr>`,
                        )
                        .join("")}
                    </tbody>
                  </table>
                `,
              })
            : ""
        }

        ${
          dashboardView
            ? renderCollapsiblePanel({
                id: "square-mappings",
                iconKey: "sliders",
                title: "Square field mappings",
                badge: `${definitions.length} fields`,
                body: `
                  <p>Auto-discovery uses the display names from your Square custom attribute definitions. You can override any mapping manually here.</p>
                  <form method="post" action="${publicPath(services.config, "/settings/mappings")}" class="mapping-grid">
                    ${MAPPING_DESCRIPTORS.map((descriptor) =>
                      renderMappingField(descriptor.key, descriptor.label, definitions, resolvedMappings.byKey.get(descriptor.key)?.key ?? ""),
                    ).join("")}
                    <div class="mapping-actions"><button class="button" ${definitions.length === 0 ? "disabled" : ""}>${renderButtonLabel("save", "Save mappings")}</button></div>
                  </form>
                `,
              })
            : ""
        }

        ${
          dashboardView
            ? renderCollapsiblePanel({
                id: "category-selection",
                iconKey: "tags",
                title: "Category selection",
                badge: `${selectedCategories.length} selected`,
                body: `
                  <p>Search for categories, add them to the selected list, then drag to set precedence when an item belongs to multiple categories.</p>
                  <form
                    method="post"
                    action="${publicPath(services.config, "/settings/categories")}"
                    class="stack-form"
                    data-category-picker
                    data-category-options="${escapeHtml(serializeForAttribute(categoryOptions))}"
                  >
                    <input
                      type="hidden"
                      name="selected_categories_order"
                      value="${escapeHtml(serializeForAttribute(selectedCategories.map((category) => category.squareId)))}"
                      data-category-order
                    >
                    <div class="picker-toolbar">
                      <label class="search-field">
                        <span class="field-label">Find a category</span>
                        <span class="search-shell">${renderIcon("search")}<input type="search" placeholder="Search categories" data-category-search></span>
                      </label>
                    </div>
                    <div class="picker-grid">
                      <div class="picker-panel">
                        <p class="field-label">Matches</p>
                        <div class="search-results" data-category-results></div>
                      </div>
                      <div class="picker-panel">
                        <div class="selected-heading">
                          <p class="field-label">Selected categories</p>
                          <p class="muted">Drag by the handle to reorder.</p>
                        </div>
                        <ul class="sortable-list pill-stack" data-category-selected>
                          ${selectedCategories.map((category) => renderSortablePill(category.squareId, category.name)).join("")}
                        </ul>
                      </div>
                    </div>
                    <div class="form-actions">
                      <button class="button" ${!squareToken ? "disabled" : ""}>${renderButtonLabel("save", "Save categories")}</button>
                    </div>
                  </form>
                `,
              })
            : ""
        }

        ${
          dashboardView
            ? renderCollapsiblePanel({
                id: "variation-filter",
                iconKey: "wine",
                title: "Variation filter",
                badge:
                  selectedVariationNames.length > 0
                    ? `${selectedVariationNames.length} included`
                    : "All variations",
                body: `
                  <p>Search variation names and select only the formats you want exported. Leave this empty to include every variation.</p>
                  <form
                    method="post"
                    action="${publicPath(services.config, "/settings/variations")}"
                    class="stack-form"
                    data-token-picker
                    data-require-query="true"
                    data-empty-message="All variation names are currently included."
                    data-initial-message="Start typing to search variation names."
                    data-search-empty-message="No variation names match that search."
                    data-selected-empty-message="All variation names are currently included."
                    data-options="${escapeHtml(serializeForAttribute(variationOptions))}"
                  >
                    <input
                      type="hidden"
                      name="selected_variation_names"
                      value="${escapeHtml(serializeForAttribute(selectedVariationNames))}"
                      data-token-order
                    >
                    <div class="picker-toolbar">
                      <label class="search-field">
                        <span class="field-label">Find a variation</span>
                        <span class="search-shell">${renderIcon("search")}<input type="search" placeholder="Search variation names" data-token-search></span>
                      </label>
                    </div>
                    <div class="picker-grid">
                      <div class="picker-panel">
                        <p class="field-label">Matches</p>
                        <div class="search-results" data-token-results></div>
                      </div>
                      <div class="picker-panel">
                        <div class="selected-heading">
                          <p class="field-label">Included variation names</p>
                          <p class="muted">Only rows matching these variation names will be exported.</p>
                        </div>
                        <ul class="sortable-list token-stack" data-token-selected>
                          ${selectedVariationNames.map((name) => renderTokenPill(name, name)).join("")}
                        </ul>
                      </div>
                    </div>
                    <div class="form-actions">
                      <button class="button" ${!squareToken ? "disabled" : ""}>${renderButtonLabel("save", "Save variation filter")}</button>
                    </div>
                  </form>
                `,
              })
            : ""
        }

        ${
          dashboardView
            ? renderCollapsiblePanel({
                id: "column-order",
                iconKey: "columns",
                title: "Export column order",
                badge: `${columnOrder.length} columns`,
                body: `
                  <p>Rack & Pull rewrites the sheet values in its saved column order on every sync. Use this instead of moving columns manually in Google Sheets.</p>
                  <form method="post" action="${publicPath(services.config, "/settings/columns")}" class="stack-form" data-column-sorter>
                    <input
                      type="hidden"
                      name="export_column_order"
                      value="${escapeHtml(serializeForAttribute(columnOrder))}"
                      data-column-order
                    >
                    <ul class="sortable-list column-stack" data-column-list>
                      ${columnOrder.map((column) => renderSortablePill(column, column)).join("")}
                    </ul>
                    <p class="fine-print">Formatting in Google Sheets should stay in place because Rack & Pull clears and rewrites values, not formatting. Manually moved columns will be overwritten by the next sync.</p>
                    <div class="form-actions"><button class="button">${renderButtonLabel("save", "Save column order")}</button></div>
                  </form>
                `,
              })
            : ""
        }

        ${
          dashboardView && session
            ? renderBrandLogoPanel(services.config, knownBrands, brandLogosByKey)
            : ""
        }

        ${
          dashboardView && session
            ? renderVintageNotesPanel(
                services.config,
                knownVintages,
                knownBrands,
                vintageNoteSettings,
              )
            : ""
        }

        ${
          dashboardView && session
            ? renderServingTemperaturesPanel(
                services.config,
                knownWineTypes,
                servingTemperatureSettings,
              )
            : ""
        }

        ${
          dashboardView && session
            ? renderPriceModifiersPanel(services.config, priceModifiers)
            : ""
        }

        ${
          dashboardView && setupWarnings.length > 0
            ? renderCollapsiblePanel({
                id: "setup-warnings",
                iconKey: "warning",
                title: "Setup warnings",
                badge: `${setupWarnings.length} issue${setupWarnings.length === 1 ? "" : "s"}`,
                badgeClass: "error",
                panelClass: "warning-panel",
                body: `<ul>${setupWarnings.map((warning) => `<li>${escapeHtml(warning)}</li>`).join("")}</ul>`,
              })
            : ""
        }

        ${adminSettingsView ? renderAdminAccessPanel(services.config, adminUser) : ""}
        ${adminSettingsView ? renderPasskeysPanel(services.config, adminPasskeys) : ""}
        ${adminSettingsView ? renderWhitelistPanel(services.config, allowedOrigins, allowedIpAddresses) : ""}
      </div>
    `,
  );
}

function toSquareDefinitions(records: CustomAttributeDefinitionRecord[]): SquareCustomAttributeDefinition[] {
  return records.map((record) => ({
    id: record.attributeKey,
    key: record.attributeKey,
    name: record.name,
    sellerVisibility: record.visibility,
    appVisibility: record.visibility,
    raw: JSON.parse(record.definitionJson) as SquareCatalogObject,
  }));
}

function renderMappingField(
  key: MappingKey,
  label: string,
  definitions: SquareCustomAttributeDefinition[],
  selectedKey: string,
): string {
  return `<label class="mapping-field">
    <span>${escapeHtml(label)}</span>
    <select name="mapping_${escapeHtml(key)}">
      <option value="">Auto detect / unset</option>
      ${definitions
        .map((definition) => {
          const selected = definition.key === selectedKey ? "selected" : "";
          return `<option value="${escapeHtml(definition.key)}" ${selected}>${escapeHtml(definition.name)} (${escapeHtml(definition.key)})</option>`;
        })
        .join("")}
    </select>
  </label>`;
}

function renderSortablePill(id: string, label: string): string {
  return `<li class="sortable-pill" draggable="true" data-sort-id="${escapeHtml(id)}">
    <button class="drag-handle" type="button" aria-label="Drag to reorder">${renderIcon("grip")}</button>
    <span class="pill-label">${escapeHtml(label)}</span>
    <button class="pill-remove" type="button" aria-label="Remove ${escapeHtml(label)}">&times;</button>
  </li>`;
}

function renderTokenPill(id: string, label: string): string {
  return `<li class="sortable-pill token-pill" data-sort-id="${escapeHtml(id)}">
    <span class="pill-label">${escapeHtml(label)}</span>
    <button class="pill-remove" type="button" aria-label="Remove ${escapeHtml(label)}">&times;</button>
  </li>`;
}

function renderTopbarLink(
  iconKey: IconKey,
  href: string,
  label: string,
  options: { download?: string } = {},
): string {
  const isExternal = /^[a-z][a-z0-9+.-]*:\/\//i.test(href);
  const target = isExternal ? ' target="_blank" rel="noreferrer"' : "";
  const download = options.download ? ` download="${escapeHtml(options.download)}"` : "";
  return `<a class="ghost topbar-link" href="${escapeHtml(href)}"${target}${download}>${renderIcon(iconKey)}<span>${escapeHtml(label)}</span></a>`;
}

function renderTopbarFormButton(
  config: Config,
  iconKey: IconKey,
  label: string,
  action: string,
): string {
  return `<form method="post" action="${publicPath(config, action)}">
    <button class="ghost topbar-link" type="submit">${renderIcon(iconKey)}<span>${escapeHtml(label)}</span></button>
  </form>`;
}

function renderPanelToggle(
  iconKey: IconKey,
  targetId: string,
  showLabel: string,
  hideLabel: string,
): string {
  return `<button
    class="ghost topbar-link"
    type="button"
    data-panel-toggle="${escapeHtml(targetId)}"
    data-show-label="${escapeHtml(showLabel)}"
    data-hide-label="${escapeHtml(hideLabel)}"
    aria-controls="${escapeHtml(targetId)}"
    aria-expanded="false"
  >
    ${renderIcon(iconKey)}
    <span data-panel-toggle-label>${escapeHtml(showLabel)}</span>
  </button>`;
}

function renderThemeToggle(): string {
  return `<button class="ghost topbar-link icon-only theme-toggle" type="button" data-theme-toggle aria-label="Switch to light mode">
    <span class="theme-toggle-icons" aria-hidden="true">
      <span class="theme-icon theme-icon-sun">${renderIcon("sun")}</span>
      <span class="theme-icon theme-icon-moon">${renderIcon("moon")}</span>
    </span>
  </button>`;
}

function renderButtonLabel(iconKey: IconKey, label: string): string {
  return `${renderIcon(iconKey)}<span>${escapeHtml(label)}</span>`;
}

function renderCopyField(value: string): string {
  return `<span class="copy-field">
    <code title="${escapeHtml(value)}">${escapeHtml(value)}</code>
    <button
      class="ghost copy-button"
      type="button"
      data-copy-button
      data-copy-text="${escapeHtml(value)}"
      aria-label="Copy value"
    >
      ${renderIcon("copy")}
      <span>Copy</span>
    </button>
  </span>`;
}

function renderBrandLogoPanel(
  config: Config,
  knownBrands: readonly string[],
  brandLogosByKey: ReadonlyMap<string, BrandLogoRecord>,
): string {
  return renderCollapsiblePanel({
    id: "brand-logos",
    iconKey: "tags",
    title: "Brand logos",
    badge: `${knownBrands.length} brand${knownBrands.length === 1 ? "" : "s"}`,
    body: `
      <p>Upload one logo per brand. Rack & Pull stores them under <code>brands/</code> in the WebDAV export and writes the relative path into the <code>Brand Logo</code> column.</p>
      ${
        knownBrands.length === 0
          ? `<div class="empty-state">No brands are available yet. Run a sync after brand values exist in Square to populate this list.</div>`
          : `<div class="brand-grid">
              ${knownBrands
                .map((brandName) => {
                  const logo = brandLogosByKey.get(normalizeLookupKey(brandName));
                  const previewUrl = logo
                    ? `${publicPath(config, "/settings/brand-logos/preview")}?brand=${encodeURIComponent(brandName)}&v=${encodeURIComponent(logo.updatedAt)}`
                    : null;
                  return `<article class="brand-card">
                    <div class="brand-logo-preview-frame">
                      ${
                        previewUrl
                          ? `<img class="brand-logo-preview" src="${escapeHtml(previewUrl)}" alt="${escapeHtml(brandName)} logo" loading="lazy">`
                          : `<div class="brand-logo-preview-empty">No logo</div>`
                      }
                    </div>
                    <div class="brand-card-copy">
                      <h3>${escapeHtml(brandName)}</h3>
                      <p class="fine-print">${logo ? `Current logo: <code>${escapeHtml(logo.relativePath)}</code>` : "No logo uploaded yet."}</p>
                    </div>
                    <form
                      method="post"
                      action="${publicPath(config, "/settings/brand-logos")}"
                      enctype="multipart/form-data"
                      class="brand-logo-form"
                    >
                      <input type="hidden" name="brand_name" value="${escapeHtml(brandName)}">
                      <label class="file-field">
                        <span class="field-label">Logo file</span>
                        <input type="file" name="brand_logo" accept="image/*" required>
                      </label>
                      <button class="button">${renderButtonLabel("save", "Save logo")}</button>
                    </form>
                  </article>`;
                })
                .join("")}
            </div>`
      }
    `,
  });
}

function renderVintageNotesPanel(
  config: Config,
  knownVintages: readonly string[],
  knownBrands: readonly string[],
  settings: readonly VintageNoteSetting[],
): string {
  const settingsByVintage = new Map(settings.map((setting) => [setting.vintage, setting] as const));

  return renderCollapsiblePanel({
    id: "vintage-notes",
    iconKey: "columns",
    title: "Vintage notes",
    badge: `${knownVintages.length} vintage${knownVintages.length === 1 ? "" : "s"}`,
    body: `
      <p>Save one shared note per vintage year. If you leave the brand list empty, that note applies to every brand with that vintage. Select brands when the note should only appear for certain labels.</p>
      ${
        knownVintages.length === 0
          ? `<div class="empty-state">No vintages are available yet. Run a sync so Rack &amp; Pull can build the current vintage list from the export.</div>`
          : `<form method="post" action="${publicPath(config, "/settings/vintage-notes")}" class="stack-form">
              <div class="vintage-notes-grid">
                ${knownVintages
                  .map((vintage) => {
                    const setting = settingsByVintage.get(vintage);
                    const fieldKey = encodeURIComponent(vintage);
                    const selectedBrands = new Set(setting?.brands ?? []);
                    return `<article class="brand-card vintage-note-card">
                      <div class="brand-card-copy">
                        <h3>${escapeHtml(vintage)}</h3>
                        <p class="fine-print">Leave brands unchecked to apply this note to every exported brand with vintage ${escapeHtml(vintage)}.</p>
                      </div>
                      <label class="mapping-field">
                        <span>Vintage note</span>
                        <textarea
                          name="vintage_note_${fieldKey}"
                          rows="6"
                          placeholder="Add your shared note for ${escapeHtml(vintage)}"
                        >${escapeHtml(setting?.note ?? "")}</textarea>
                      </label>
                      <fieldset class="brand-scope-fieldset">
                        <legend class="field-label">Only include for these brands</legend>
                        ${
                          knownBrands.length === 0
                            ? `<div class="empty-state">No brands are available yet.</div>`
                            : `<div class="checkbox-grid">
                                ${knownBrands
                                  .map((brandName) => {
                                    const isChecked = selectedBrands.has(brandName) ? "checked" : "";
                                    return `<label class="choice-chip">
                                      <input
                                        type="checkbox"
                                        name="vintage_brands_${fieldKey}"
                                        value="${escapeHtml(brandName)}"
                                        ${isChecked}
                                      >
                                      <span>${escapeHtml(brandName)}</span>
                                    </label>`;
                                  })
                                  .join("")}
                              </div>`
                        }
                      </fieldset>
                    </article>`;
                  })
                  .join("")}
              </div>
              <div class="form-actions">
                <button class="button">${renderButtonLabel("save", "Save vintage notes")}</button>
              </div>
            </form>`
      }
    `,
  });
}

function renderServingTemperaturesPanel(
  config: Config,
  knownWineTypes: readonly string[],
  settings: readonly ServingTemperatureSetting[],
): string {
  const settingsByWineType = new Map(
    settings.map((setting) => [normalizeLookupKey(setting.wineType), setting] as const),
  );

  return renderCollapsiblePanel({
    id: "serving-temperatures",
    iconKey: "temperature",
    title: "Serving temperatures",
    badge: `${knownWineTypes.length} type${knownWineTypes.length === 1 ? "" : "s"}`,
    body: `
      <p>Save one serving temperature value per wine type. Rack &amp; Pull will fill the <code>Serving Temperature</code> column for every row that matches that exported wine type.</p>
      ${
        knownWineTypes.length === 0
          ? `<div class="empty-state">No wine types are available yet. Run a sync so Rack &amp; Pull can build the current wine-type list from the export.</div>`
          : `<form method="post" action="${publicPath(config, "/settings/serving-temperatures")}" class="stack-form">
              <div class="vintage-notes-grid">
                ${knownWineTypes
                  .map((wineType) => {
                    const fieldKey = encodeURIComponent(wineType);
                    const setting = settingsByWineType.get(normalizeLookupKey(wineType));
                    return `<article class="brand-card vintage-note-card">
                      <div class="brand-card-copy">
                        <h3>${escapeHtml(wineType)}</h3>
                        <p class="fine-print">This value is applied to every exported row where <code>Wine Type</code> is ${escapeHtml(wineType)}.</p>
                      </div>
                      <label class="mapping-field">
                        <span>Serving temperature</span>
                        <textarea
                          name="serving_temperature_${fieldKey}"
                          rows="4"
                          placeholder="8-10°C / 46-50°F"
                        >${escapeHtml(setting?.value ?? "")}</textarea>
                      </label>
                    </article>`;
                  })
                  .join("")}
              </div>
              <div class="form-actions">
                <button class="button">${renderButtonLabel("save", "Save serving temperatures")}</button>
              </div>
            </form>`
      }
    `,
  });
}

function renderPriceModifiersPanel(
  config: Config,
  settings: readonly PriceModifierSetting[],
): string {
  const rows = settings.length > 0 ? settings : [{ label: "", percentOff: 10 }];

  return renderCollapsiblePanel({
    id: "price-modifiers",
    iconKey: "price",
    title: "Price modifiers",
    badge: settings.length > 0 ? `${settings.length} column${settings.length === 1 ? "" : "s"}` : "None yet",
    body: `
      <p>Define extra export columns derived from <code>Price</code>. A value of <strong>10</strong> means 10% off the row price. Use a negative number if you need a markup instead.</p>
      <form method="post" action="${publicPath(config, "/settings/price-modifiers")}" class="stack-form" data-price-modifiers>
        <div class="modifier-list" data-price-modifier-list>
          ${rows.map((setting) => renderPriceModifierRow(setting)).join("")}
        </div>
        <template data-price-modifier-template>
          ${renderPriceModifierRow({ label: "", percentOff: 10 })}
        </template>
        <div class="form-actions form-actions-split">
          <button class="ghost" type="button" data-price-modifier-add>${renderIcon("price")}<span>Add modifier</span></button>
          <button class="button">${renderButtonLabel("save", "Save price modifiers")}</button>
        </div>
      </form>
    `,
  });
}

function renderPriceModifierRow(setting: Pick<PriceModifierSetting, "label" | "percentOff">): string {
  const percentValue =
    typeof setting.percentOff === "number" && Number.isFinite(setting.percentOff)
      ? String(setting.percentOff)
      : "";

  return `<article class="brand-card modifier-row" data-price-modifier-row>
    <label class="mapping-field">
      <span>Column name</span>
      <input type="text" name="price_modifier_label" value="${escapeHtml(setting.label)}" placeholder="Member Price">
    </label>
    <label class="mapping-field">
      <span>Percent off Price</span>
      <input type="number" name="price_modifier_percent_off" value="${escapeHtml(percentValue)}" step="0.01" min="-100" max="100" placeholder="10">
    </label>
    <div class="modifier-row-actions">
      <button class="ghost" type="button" data-price-modifier-remove>Remove</button>
    </div>
  </article>`;
}

function renderAdminAccessPanel(
  config: Config,
  adminUser: { username: string } | null,
): string {
  return renderCollapsiblePanel({
    id: "admin-access",
    iconKey: "gear",
    title: "Admin access",
    badge: adminUser?.username ?? "Not set",
    body: `
      <p>Use this local admin account for Rack &amp; Pull settings. Google is only used for Sheets access and no longer acts as the dashboard login.</p>
      <form method="post" action="${publicPath(config, "/admin/account")}" class="mapping-grid">
        <label class="mapping-field">
          <span>Username</span>
          <input type="text" name="username" value="${escapeHtml(adminUser?.username ?? "")}" autocomplete="username" required>
        </label>
        <label class="mapping-field">
          <span>New password</span>
          <input type="password" name="password" autocomplete="new-password" placeholder="Leave blank to keep the current password">
        </label>
        <label class="mapping-field">
          <span>Confirm password</span>
          <input type="password" name="password_confirm" autocomplete="new-password" placeholder="Repeat the new password">
        </label>
        <div class="mapping-actions">
          <button class="button">${renderButtonLabel("save", "Save admin access")}</button>
        </div>
      </form>
    `,
  });
}

function renderPasskeysPanel(config: Config, passkeys: readonly AdminPasskeyRecord[]): string {
  return renderCollapsiblePanel({
    id: "admin-passkeys",
    iconKey: "fingerprint",
    title: "Passkeys",
    badge: passkeys.length > 0 ? `${passkeys.length} saved` : "None yet",
    body: `
      <p>Add one or more passkeys for admin sign-in. Password login stays available as a fallback, but passkeys let you keep random browser users out without relying on Google auth.</p>
      <div class="passkey-actions">
        <label class="mapping-field">
          <span>New passkey label</span>
          <input type="text" placeholder="MacBook Pro" data-passkey-label>
        </label>
        <div class="form-actions">
          <button class="button passkey-trigger" type="button" data-passkey-register>${renderIcon("fingerprint")}<span>Add passkey on this device</span></button>
        </div>
      </div>
      <p class="inline-feedback" data-passkey-feedback hidden></p>
      ${
        passkeys.length === 0
          ? `<div class="empty-state">No passkeys are registered yet.</div>`
          : `<div class="brand-grid">
              ${passkeys
                .map(
                  (passkey) => `<article class="brand-card passkey-card">
                    <div class="brand-card-copy">
                      <h3>${escapeHtml(passkey.label)}</h3>
                      <p class="fine-print">Created ${escapeHtml(formatRelativeTimestamp(passkey.createdAt))}</p>
                      <p class="fine-print">${passkey.lastUsedAt ? `Last used ${escapeHtml(formatRelativeTimestamp(passkey.lastUsedAt))}` : "Not used yet."}</p>
                    </div>
                    <form method="post" action="${publicPath(config, "/settings/admin/passkeys/delete")}" class="form-actions">
                      <input type="hidden" name="credential_id" value="${escapeHtml(passkey.credentialId)}">
                      <button class="ghost" type="submit">Remove passkey</button>
                    </form>
                  </article>`,
                )
                .join("")}
            </div>`
      }
    `,
  });
}

function renderWhitelistPanel(
  config: Config,
  allowedOrigins: readonly string[],
  allowedIpAddresses: readonly string[],
): string {
  const ruleCount = allowedOrigins.length + allowedIpAddresses.length;
  return renderCollapsiblePanel({
    id: "allowed-urls",
    iconKey: "server",
    title: "CSV access rules",
    badge: ruleCount > 0 ? `${ruleCount} rules` : "Open access",
    body: `
      <p>Origin rules control which browser-based sites can fetch the CSV with CORS. IP rules are stricter: if you enter any IP addresses here, direct CSV access only works when the request comes through one of those forwarded client IPs.</p>
      <form method="post" action="${publicPath(config, "/settings/admin/whitelist")}" class="stack-form">
        <label class="mapping-field">
          <span>Allowed browser origins</span>
          <textarea
            name="allowed_origins"
            rows="6"
            placeholder="https://example.com&#10;https://studio.example.com"
          >${escapeHtml(allowedOrigins.join("\n"))}</textarea>
        </label>
        <label class="mapping-field">
          <span>Allowed IP addresses</span>
          <textarea
            name="allowed_ip_addresses"
            rows="5"
            placeholder="198.51.100.14&#10;203.0.113.28"
          >${escapeHtml(allowedIpAddresses.join("\n"))}</textarea>
        </label>
        <p class="fine-print">IP rules apply to <code>/exports/current.csv</code> only. WebDAV access is managed separately by the server.</p>
        <div class="form-actions">
          <button class="button">${renderButtonLabel("save", "Save CSV access rules")}</button>
        </div>
      </form>
    `,
  });
}

function renderCollapsiblePanel(options: {
  id: string;
  iconKey: IconKey;
  title: string;
  body: string;
  badge?: string;
  badgeClass?: string;
  panelClass?: string;
}): string {
  const badgeMarkup = options.badge
    ? `<span class="pill ${escapeHtml(options.badgeClass ?? "")}">${escapeHtml(options.badge)}</span>`
    : "";
  const classes = ["panel", "collapsible-panel", options.panelClass].filter(Boolean).join(" ");

  return `<section class="${escapeHtml(classes)}" data-collapsible>
    <button
      class="collapsible-trigger"
      type="button"
      data-collapsible-trigger
      aria-expanded="false"
      aria-controls="${escapeHtml(options.id)}"
    >
      <span class="collapsible-heading">
        <span class="section-title">${renderIcon(options.iconKey)}<span>${escapeHtml(options.title)}</span></span>
      </span>
      <span class="collapsible-meta">
        ${badgeMarkup}
        <span class="collapsible-indicator" aria-hidden="true"></span>
      </span>
    </button>
    <div class="collapsible-body" id="${escapeHtml(options.id)}" data-collapsible-body hidden>
      <div class="collapsible-inner">
        ${options.body}
      </div>
    </div>
  </section>`;
}

function normalizeTextareaValue(value: FormDataEntryValue | null): string {
  return String(value ?? "")
    .replace(/\r\n/g, "\n")
    .trim();
}

function renderAdminLoginPage(services: AppServices, requestUrl: string): string {
  const url = new URL(requestUrl);
  const notice = url.searchParams.get("notice");
  const error = url.searchParams.get("error");
  const hasAdminUser = services.db.hasAdminUser();
  const hasPasskeys = services.db.hasAdminPasskeys();
  const actionLabel = hasAdminUser ? "Admin login" : "Create admin account";
  const helperCopy = hasAdminUser
    ? `Sign in with the local Rack & Pull admin account to manage connections and settings. Google authentication is no longer required for dashboard access.${hasPasskeys ? " You can also use a registered passkey on this device." : ""}`
    : "Create the first local admin account for Rack & Pull. This unlocks the settings page and replaces Google as the dashboard login.";

  return pageTemplate(
    services.config,
    "Rack & Pull Admin Login",
    `
      <div class="shell auth-shell">
        <header class="topbar auth-topbar">
          <h1 class="app-title">${renderIcon("app")}<span>Rack & Pull</span></h1>
          <div class="topbar-actions">
            ${renderThemeToggle()}
          </div>
        </header>

        ${notice ? `<div class="flash notice">${escapeHtml(notice)}</div>` : ""}
        ${error ? `<div class="flash error">${escapeHtml(error)}</div>` : ""}

        <section class="auth-stage auth-panel">
          <div class="auth-intro">
            <h2 class="section-title">${renderIcon("gear")}<span>${escapeHtml(actionLabel)}</span></h2>
            <p>${helperCopy}</p>
          </div>
          <form method="post" action="${publicPath(services.config, "/admin/login")}" class="auth-form">
            <label class="mapping-field">
              <span>Username</span>
              <input type="text" name="username" autocomplete="username webauthn" autofocus required>
            </label>
            <label class="mapping-field">
              <span>Password</span>
              <input type="password" name="password" autocomplete="${hasAdminUser ? "current-password" : "new-password"}" required>
            </label>
            ${
              hasAdminUser
                ? ""
                : `<label class="mapping-field">
                    <span>Confirm password</span>
                    <input type="password" name="password_confirm" autocomplete="new-password" required>
                  </label>`
            }
            <div class="form-actions">
              <button class="button">${escapeHtml(actionLabel)}</button>
            </div>
          </form>
          ${
            hasPasskeys
              ? `<div class="auth-divider"><span>or</span></div>
                 <div class="auth-passkey-block" data-passkey-login-panel data-passkey-autostart="true">
                   <button class="ghost passkey-trigger" type="button" data-passkey-login>${renderIcon("fingerprint")}<span>Use passkey</span></button>
                   <p class="inline-feedback" data-passkey-feedback hidden></p>
                 </div>`
              : ""
          }
        </section>
      </div>
    `,
  );
}

function statusCard(
  iconKey: IconKey,
  title: string,
  status: string,
  tone: string,
  detail: string,
  actionHtml: string,
): string {
  return `<article class="panel status-card">
    <div class="panel-header">
      <h2 class="section-title">${renderIcon(iconKey)}<span>${escapeHtml(title)}</span></h2>
      <span class="pill ${escapeHtml(tone)}">${escapeHtml(status)}</span>
    </div>
    <p>${detail}</p>
    ${actionHtml}
  </article>`;
}

function getWebDavAccessDetails(config: Config): {
  url: string;
  username: string;
  password: string;
} | null {
  const url = cleanText(config.webdav.url);
  const username = cleanText(config.webdav.username);
  const password = cleanText(config.webdav.password);
  if (!url || !username || !password) {
    return null;
  }

  return {
    url,
    username,
    password,
  };
}

function pageTemplate(config: Config, title: string, body: string): string {
  return `<!doctype html>
  <html lang="en">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>${escapeHtml(title)}</title>
      <script>${themeBootstrapScript()}</script>
      <style>
        @font-face {
          font-family: "Bricolage Grotesque";
          src: url("${publicPath(config, "/assets/fonts/bricolage-grotesque.ttf")}") format("truetype");
          font-weight: 200 800;
          font-stretch: 75% 125%;
          font-style: normal;
          font-display: swap;
        }
        :root {
          color-scheme: dark;
          --bg: #070d12;
          --paper: #101923;
          --paper-strong: #16222d;
          --paper-soft: #0d141b;
          --ink: #f5eee3;
          --muted: #98a7b3;
          --line: #243342;
          --line-strong: #355168;
          --accent: #4f9070;
          --accent-deep: #78c196;
          --accent-soft: rgba(79, 144, 112, 0.16);
          --danger: #ff867d;
          --danger-soft: rgba(192, 74, 74, 0.16);
          --notice: #8dc7ff;
          --notice-soft: rgba(42, 96, 142, 0.18);
          --shadow: 0 24px 60px rgba(0, 0, 0, 0.38);
        }
        :root[data-theme="light"] {
          color-scheme: light;
          --bg: #f5efe6;
          --paper: #fff9f1;
          --paper-strong: #fffdf7;
          --paper-soft: #f6ecdf;
          --ink: #1d2731;
          --muted: #5d6b76;
          --line: #d7c9b8;
          --line-strong: #b89e7c;
          --accent: #4e8b6f;
          --accent-deep: #2d6c51;
          --accent-soft: rgba(78, 139, 111, 0.14);
          --danger: #b94743;
          --danger-soft: rgba(185, 71, 67, 0.12);
          --notice: #245f96;
          --notice-soft: rgba(78, 141, 197, 0.12);
          --shadow: 0 24px 60px rgba(84, 60, 29, 0.12);
        }

        * { box-sizing: border-box; }
        body {
          margin: 0;
          min-height: 100vh;
          color: var(--ink);
          font-family: "Bricolage Grotesque", "Avenir Next", "Helvetica Neue", "Segoe UI", sans-serif;
          font-weight: 420;
          font-variation-settings: "opsz" 32, "wdth" 100, "wght" 420;
          background:
            radial-gradient(circle at top left, rgba(97, 122, 146, 0.18), transparent 24%),
            radial-gradient(circle at top right, rgba(42, 76, 110, 0.18), transparent 20%),
            radial-gradient(circle at 50% 120%, rgba(161, 95, 45, 0.1), transparent 28%),
            linear-gradient(180deg, #0b1117 0%, var(--bg) 100%);
        }
        :root[data-theme="light"] body {
          background:
            radial-gradient(circle at top left, rgba(202, 180, 146, 0.22), transparent 22%),
            radial-gradient(circle at top right, rgba(180, 203, 222, 0.28), transparent 24%),
            radial-gradient(circle at 50% 120%, rgba(232, 180, 115, 0.16), transparent 30%),
            linear-gradient(180deg, #fffaf2 0%, var(--bg) 100%);
        }
        a { color: var(--accent-deep); }
        h1, h2, h3, p { margin-top: 0; }
        .shell {
          max-width: 1320px;
          margin: 0 auto;
          padding: 28px 18px 48px;
        }
        .auth-shell {
          max-width: 760px;
          min-height: calc(100vh - 36px);
          display: grid;
          align-content: center;
        }
        .auth-panel {
          max-width: 520px;
          margin: 0 auto;
          background: none;
          border: none;
          border-radius: 0;
          padding: 0;
          box-shadow: none;
        }
        .auth-stage {
          display: grid;
          gap: 22px;
          justify-items: center;
          text-align: center;
        }
        .auth-topbar {
          justify-content: center;
          position: relative;
          margin-bottom: 28px;
        }
        .auth-topbar .topbar-actions {
          position: absolute;
          right: 0;
          top: 50%;
          transform: translateY(-50%);
        }
        .auth-intro {
          display: grid;
          gap: 10px;
          justify-items: center;
        }
        .auth-intro p {
          max-width: 34rem;
          margin-bottom: 0;
        }
        .auth-stage .section-title {
          justify-content: center;
        }
        .auth-form {
          display: grid;
          gap: 14px;
          width: min(100%, 400px);
        }
        .auth-form .mapping-field {
          justify-items: center;
          text-align: center;
        }
        .auth-form .mapping-field span,
        .auth-form .mapping-field input {
          width: 100%;
          max-width: 400px;
        }
        .auth-form input {
          text-align: center;
        }
        .auth-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 18px 0 12px;
          color: var(--muted);
          font-size: 12px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        .auth-divider::before,
        .auth-divider::after {
          content: "";
          flex: 1 1 auto;
          height: 1px;
          background: var(--line);
        }
        .auth-passkey-block {
          display: grid;
          gap: 12px;
          width: min(100%, 400px);
        }
        .topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          margin-bottom: 22px;
        }
        .topbar-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }
        .topbar-actions form {
          margin: 0;
        }
        .topbar-actions .ghost {
          box-shadow: none;
        }
        .topbar-link {
          gap: 10px;
        }
        .topbar-link.icon-only,
        .theme-toggle {
          padding-inline: 12px;
          gap: 0;
        }
        .theme-toggle-icons {
          position: relative;
          width: 16px;
          height: 16px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .theme-icon {
          position: absolute;
          inset: 0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: opacity 140ms ease, transform 140ms ease;
        }
        .theme-icon-sun {
          opacity: 1;
          transform: scale(1);
        }
        .theme-icon-moon {
          opacity: 0;
          transform: scale(0.8);
        }
        :root[data-theme="light"] .theme-icon-sun {
          opacity: 0;
          transform: scale(0.8);
        }
        :root[data-theme="light"] .theme-icon-moon {
          opacity: 1;
          transform: scale(1);
        }
        .topbar-link .icon {
          width: 16px;
          height: 16px;
        }
        .app-title {
          display: inline-flex;
          align-items: center;
          gap: 14px;
          margin: 0;
          font-size: clamp(2rem, 4vw, 3.6rem);
          font-weight: 720;
          line-height: 1;
          letter-spacing: -0.04em;
          font-variation-settings: "opsz" 48, "wdth" 108, "wght" 720;
          white-space: nowrap;
        }
        .app-title .icon {
          width: 46px;
          height: 46px;
          color: #f7f0e6;
        }
        :root[data-theme="light"] .app-title .icon {
          color: #24333f;
        }
        .app-title .icon .icon-svg,
        .app-title .icon .icon-svg * {
          fill: currentColor;
        }
        .grid {
          display: grid;
          gap: 20px;
        }
        .cards {
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          margin-bottom: 20px;
        }
        .panel {
          background: linear-gradient(180deg, rgba(20, 31, 42, 0.96), rgba(13, 20, 27, 0.98));
          border: 1px solid var(--line);
          border-radius: 24px;
          padding: 22px;
          box-shadow: var(--shadow);
          margin-bottom: 20px;
        }
        :root[data-theme="light"] .panel {
          background: linear-gradient(180deg, rgba(255, 251, 244, 0.96), rgba(246, 237, 224, 0.98));
        }
        .collapsible-panel {
          padding: 0;
          overflow: clip;
        }
        .collapsible-trigger {
          width: 100%;
          padding: 22px;
          border-radius: 24px;
          border: none;
          background: transparent;
          color: inherit;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          text-align: left;
          box-shadow: none;
        }
        .collapsible-trigger:hover {
          transform: none;
        }
        .collapsible-trigger:focus-visible {
          outline: 2px solid color-mix(in srgb, var(--accent-deep) 55%, transparent);
          outline-offset: -2px;
        }
        .collapsible-heading {
          display: grid;
          gap: 4px;
          min-width: 0;
        }
        .collapsible-heading .section-title {
          margin-bottom: 0;
        }
        .collapsible-meta {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
        }
        .collapsible-indicator {
          width: 12px;
          height: 12px;
          border-right: 2px solid var(--muted);
          border-bottom: 2px solid var(--muted);
          transform: rotate(45deg);
          transition: transform 180ms ease;
          margin-right: 2px;
        }
        .collapsible-panel.is-open .collapsible-indicator {
          transform: rotate(-135deg);
        }
        .collapsible-body {
          overflow: hidden;
          height: 0;
          opacity: 0;
          transform: translateY(-10px);
          transition: height 240ms ease, opacity 180ms ease, transform 180ms ease;
        }
        .collapsible-inner {
          padding: 0 22px 22px;
          display: grid;
          gap: 16px;
        }
        .warning-panel {
          border-color: color-mix(in srgb, var(--danger) 24%, var(--line));
        }
        .panel-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 18px;
          margin-bottom: 14px;
        }
        .panel-actions-row {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 18px;
        }
        .panel-actions-row p {
          margin-bottom: 0;
          max-width: 760px;
        }
        .panel-actions-row form {
          margin: 0;
        }
        .section-title {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 8px;
          font-size: 1.2rem;
          font-weight: 640;
          letter-spacing: -0.02em;
          font-variation-settings: "opsz" 24, "wdth" 104, "wght" 640;
        }
        .status-card .section-title {
          margin-bottom: 0;
        }
        .icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 20px;
          height: 20px;
          color: var(--accent-deep);
          flex: 0 0 auto;
        }
        .icon svg,
        .icon-svg {
          display: block;
          width: 100%;
          height: 100%;
        }
        .flash {
          border-radius: 16px;
          padding: 14px 16px;
          margin-bottom: 16px;
          font-size: 14px;
          border: 1px solid transparent;
        }
        .flash.notice {
          background: var(--notice-soft);
          color: var(--notice);
          border-color: color-mix(in srgb, var(--notice) 32%, transparent);
        }
        .flash.error {
          background: var(--danger-soft);
          color: var(--danger);
          border-color: color-mix(in srgb, var(--danger) 28%, transparent);
        }
        .pill {
          display: inline-flex;
          align-items: center;
          border-radius: 999px;
          padding: 6px 10px;
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          background: rgba(152, 167, 179, 0.12);
          color: var(--muted);
        }
        .pill.connected, .pill.success {
          background: var(--accent-soft);
          color: var(--accent-deep);
        }
        .pill.error {
          background: var(--danger-soft);
          color: var(--danger);
        }
        .button, button, .ghost {
          appearance: none;
          border: none;
          border-radius: 999px;
          padding: 11px 18px;
          font: inherit;
          font-weight: 560;
          cursor: pointer;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          transition: transform 120ms ease, opacity 120ms ease, box-shadow 120ms ease;
          font-variation-settings: "opsz" 20, "wdth" 102, "wght" 560;
        }
        .button, button {
          background: linear-gradient(180deg, #5ea981 0%, #3f7e60 100%);
          color: #f5fbf7;
          box-shadow: none;
        }
        .ghost {
          background: rgba(19, 30, 40, 0.82);
          border: 1px solid var(--line);
          color: var(--ink);
        }
        :root[data-theme="light"] .ghost {
          background: rgba(255, 251, 244, 0.86);
        }
        button:hover, .button:hover, .ghost:hover {
          transform: translateY(-1px);
        }
        button:disabled {
          opacity: 0.45;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }
        th, td {
          text-align: left;
          padding: 10px 8px;
          border-bottom: 1px solid var(--line);
          vertical-align: top;
        }
        th {
          color: var(--muted);
          font-weight: 620;
          font-size: 12px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          font-variation-settings: "opsz" 16, "wdth" 102, "wght" 620;
        }
        input[type="text"],
        input[type="number"],
        input[type="search"],
        input[type="file"],
        input[type="password"],
        select,
        textarea {
          width: 100%;
          padding: 12px 14px;
          border-radius: 14px;
          border: 1px solid var(--line);
          background: #0d141b;
          font: inherit;
          color: var(--ink);
        }
        :root[data-theme="light"] input[type="text"],
        :root[data-theme="light"] input[type="number"],
        :root[data-theme="light"] input[type="search"],
        :root[data-theme="light"] input[type="file"],
        :root[data-theme="light"] input[type="password"],
        :root[data-theme="light"] select,
        :root[data-theme="light"] textarea {
          background: #fffaf3;
        }
        input:focus,
        select:focus,
        textarea:focus {
          outline: 2px solid color-mix(in srgb, var(--accent-deep) 55%, transparent);
          outline-offset: 1px;
        }
        textarea {
          min-height: 140px;
          resize: vertical;
        }
        .mapping-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 14px;
        }
        .mapping-field {
          display: grid;
          gap: 6px;
        }
        .mapping-actions {
          grid-column: 1 / -1;
          margin-top: 10px;
        }
        .passkey-actions {
          display: grid;
          gap: 14px;
          grid-template-columns: minmax(220px, 1fr) auto;
          align-items: end;
        }
        .brand-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 14px;
        }
        .brand-card {
          display: grid;
          gap: 14px;
          padding: 16px;
          border-radius: 20px;
          border: 1px solid var(--line);
          background: linear-gradient(180deg, rgba(23, 34, 45, 0.94), rgba(14, 22, 30, 0.98));
        }
        :root[data-theme="light"] .brand-card {
          background: linear-gradient(180deg, rgba(255, 250, 243, 0.96), rgba(247, 238, 225, 0.98));
        }
        .brand-card h3 {
          margin-bottom: 8px;
          font-size: 1rem;
          font-weight: 640;
        }
        .passkey-card .form-actions {
          justify-content: flex-start;
        }
        .brand-card-copy code {
          word-break: break-word;
        }
        .brand-logo-preview-frame {
          display: grid;
          place-items: center;
          min-height: 128px;
          padding: 16px;
          border-radius: 18px;
          background: #ffffff;
          border: 1px solid rgba(15, 23, 42, 0.1);
          overflow: hidden;
        }
        .brand-logo-preview {
          display: block;
          max-width: 100%;
          max-height: 96px;
          width: auto;
          height: auto;
          object-fit: contain;
        }
        .brand-logo-preview-empty {
          font-size: 0.84rem;
          font-weight: 620;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: rgba(71, 85, 105, 0.88);
        }
        .brand-logo-form {
          display: grid;
          gap: 12px;
        }
        .modifier-list {
          display: grid;
          gap: 14px;
        }
        .modifier-row {
          grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr) auto;
          align-items: end;
        }
        .modifier-row-actions {
          display: flex;
          justify-content: flex-end;
        }
        .vintage-notes-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 14px;
        }
        .vintage-note-card {
          align-content: start;
        }
        .file-field {
          display: grid;
          gap: 8px;
        }
        .brand-scope-fieldset {
          display: grid;
          gap: 10px;
          border: none;
          padding: 0;
          margin: 0;
          min-width: 0;
        }
        .brand-scope-fieldset legend {
          padding: 0;
        }
        .checkbox-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }
        .choice-chip {
          position: relative;
          display: inline-flex;
          align-items: center;
          min-width: 0;
        }
        .choice-chip input {
          position: absolute;
          inset: 0;
          opacity: 0;
          cursor: pointer;
        }
        .choice-chip span {
          display: inline-flex;
          align-items: center;
          min-height: 40px;
          padding: 10px 14px;
          border-radius: 999px;
          border: 1px solid var(--line);
          background: rgba(16, 25, 34, 0.88);
          color: var(--ink);
          transition: border-color 140ms ease, background 140ms ease, color 140ms ease;
        }
        :root[data-theme="light"] .choice-chip span {
          background: rgba(255, 250, 243, 0.96);
        }
        .choice-chip input:checked + span {
          border-color: color-mix(in srgb, var(--accent-deep) 60%, var(--line));
          background: var(--accent-soft);
          color: var(--accent-deep);
        }
        .choice-chip input:focus-visible + span {
          outline: 2px solid color-mix(in srgb, var(--accent-deep) 55%, transparent);
          outline-offset: 2px;
        }
        .stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 12px;
          margin-bottom: 16px;
        }
        .stats div {
          padding: 14px;
          border-radius: 18px;
          background: linear-gradient(180deg, rgba(23, 35, 46, 0.92), rgba(15, 23, 31, 0.98));
          border: 1px solid var(--line);
        }
        :root[data-theme="light"] .stats div {
          background: linear-gradient(180deg, rgba(255, 251, 244, 0.96), rgba(246, 236, 223, 0.98));
        }
        .stats dt {
          color: var(--muted);
          margin-bottom: 6px;
          font-size: 12px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }
        .stats dd {
          margin: 0;
          font-weight: 700;
        }
        .copy-field {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          gap: 10px;
          align-items: center;
          min-width: 0;
        }
        .copy-field code {
          display: block;
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          padding: 10px 12px;
          border-radius: 14px;
          border: 1px solid var(--line);
          background: rgba(10, 17, 24, 0.84);
          color: var(--ink);
        }
        :root[data-theme="light"] .copy-field code {
          background: rgba(255, 250, 243, 0.94);
        }
        .copy-button {
          padding: 9px 12px;
          gap: 8px;
          min-width: 0;
          flex-shrink: 0;
        }
        .copy-button .icon {
          width: 14px;
          height: 14px;
        }
        .copy-button.is-copied {
          border-color: color-mix(in srgb, var(--accent-deep) 46%, var(--line));
          color: var(--accent-deep);
        }
        .inline-feedback {
          margin: 0;
          padding: 12px 14px;
          border-radius: 14px;
          border: 1px solid var(--line);
          background: rgba(14, 22, 30, 0.86);
          color: var(--muted);
        }
        .inline-feedback.notice {
          border-color: color-mix(in srgb, var(--notice) 28%, var(--line));
          color: var(--notice);
          background: var(--notice-soft);
        }
        .inline-feedback.error {
          border-color: color-mix(in srgb, var(--danger) 28%, var(--line));
          color: var(--danger);
          background: var(--danger-soft);
        }
        .fine-print, .muted {
          color: var(--muted);
          font-size: 14px;
        }
        ul {
          margin: 0;
          padding-left: 20px;
        }
        .stack-form {
          display: grid;
          gap: 16px;
        }
        .picker-toolbar {
          display: flex;
          align-items: end;
          justify-content: space-between;
          gap: 16px;
        }
        .field-label {
          display: block;
          margin-bottom: 8px;
          color: var(--muted);
          font-size: 12px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          font-weight: 620;
          font-variation-settings: "opsz" 16, "wdth" 102, "wght" 620;
        }
        .search-field {
          display: block;
          width: min(460px, 100%);
        }
        .search-shell {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 14px;
          border-radius: 16px;
          border: 1px solid var(--line);
          background: #0c141b;
        }
        :root[data-theme="light"] .search-shell {
          background: rgba(255, 250, 243, 0.98);
          border-color: color-mix(in srgb, var(--line-strong) 72%, transparent);
        }
        .search-shell:focus-within {
          border-color: color-mix(in srgb, var(--accent-deep) 55%, var(--line));
          outline: 2px solid color-mix(in srgb, var(--accent-deep) 40%, transparent);
          outline-offset: 1px;
        }
        .search-shell .icon {
          width: 16px;
          height: 16px;
          color: var(--muted);
        }
        .search-shell input {
          border: none;
          padding-left: 0;
          padding-right: 0;
          background: transparent;
        }
        .search-shell input:focus {
          outline: none;
        }
        .picker-grid {
          display: grid;
          gap: 16px;
          grid-template-columns: minmax(260px, 0.95fr) minmax(320px, 1.2fr);
        }
        .picker-panel {
          border: 1px solid var(--line);
          border-radius: 20px;
          padding: 14px;
          background: linear-gradient(180deg, rgba(23, 34, 45, 0.94), rgba(14, 22, 30, 0.98));
          min-height: 220px;
        }
        :root[data-theme="light"] .picker-panel {
          background: linear-gradient(180deg, rgba(255, 251, 244, 0.96), rgba(246, 236, 223, 0.98));
        }
        .search-results {
          display: grid;
          gap: 10px;
          align-content: start;
          max-height: 360px;
          overflow: auto;
        }
        .search-option {
          border: 1px solid var(--line);
          border-radius: 16px;
          padding: 12px 14px;
          background: linear-gradient(180deg, rgba(28, 41, 53, 0.96), rgba(15, 23, 31, 0.98));
          color: var(--ink);
          width: 100%;
          justify-content: space-between;
          box-shadow: none;
        }
        :root[data-theme="light"] .search-option {
          background: linear-gradient(180deg, rgba(255, 251, 244, 0.98), rgba(244, 234, 220, 0.98));
          border-color: color-mix(in srgb, var(--line-strong) 72%, transparent);
        }
        .search-option:hover {
          transform: none;
          border-color: var(--line-strong);
        }
        .search-option .option-copy {
          display: inline-flex;
          align-items: center;
          gap: 10px;
        }
        .search-option .icon {
          width: 16px;
          height: 16px;
        }
        .sortable-list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: grid;
          gap: 10px;
        }
        .selected-heading {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 10px;
        }
        .sortable-pill {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 14px;
          border-radius: 18px;
          border: 1px solid var(--line);
          background: linear-gradient(180deg, rgba(29, 43, 55, 0.96), rgba(16, 25, 34, 0.98));
          box-shadow: none;
        }
        :root[data-theme="light"] .sortable-pill {
          background: linear-gradient(180deg, rgba(255, 251, 244, 0.98), rgba(243, 233, 219, 0.98));
          border-color: color-mix(in srgb, var(--line-strong) 72%, transparent);
        }
        .sortable-pill.dragging {
          opacity: 0.5;
          transform: scale(0.99);
        }
        .drag-handle,
        .pill-remove {
          border: none;
          background: transparent;
          color: var(--muted);
          padding: 0;
          box-shadow: none;
          border-radius: 0;
        }
        .drag-handle {
          cursor: grab;
        }
        .drag-handle .icon {
          width: 16px;
          height: 16px;
        }
        .pill-label {
          flex: 1 1 auto;
          font-weight: 560;
          font-variation-settings: "opsz" 18, "wdth" 102, "wght" 560;
        }
        .pill-remove {
          font-size: 22px;
          line-height: 1;
        }
        .column-stack .pill-remove {
          display: none;
        }
        .token-pill {
          padding-left: 16px;
        }
        .empty-state {
          border: 1px dashed var(--line-strong);
          border-radius: 18px;
          padding: 16px;
          color: var(--muted);
          background: rgba(18, 28, 36, 0.72);
        }
        :root[data-theme="light"] .empty-state {
          background: rgba(255, 251, 244, 0.9);
        }
        .form-actions {
          display: flex;
          justify-content: flex-start;
        }
        .form-actions-split {
          align-items: flex-start;
          justify-content: flex-start;
          flex-direction: column;
          gap: 12px;
        }
        .status-card p {
          margin-bottom: 0;
        }
        .status-card br {
          display: block;
          content: "";
          margin-bottom: 6px;
        }
        @media (max-width: 960px) {
          .picker-grid {
            grid-template-columns: 1fr;
          }
          .passkey-actions {
            grid-template-columns: 1fr;
          }
          .modifier-row {
            grid-template-columns: 1fr;
          }
          .modifier-row-actions {
            justify-content: flex-start;
          }
        }
        @media (max-width: 720px) {
          .topbar,
          .panel-header,
          .selected-heading,
          .panel-actions-row {
            flex-direction: column;
            align-items: flex-start;
          }
          .auth-topbar {
            justify-content: flex-start;
            margin-bottom: 24px;
          }
          .auth-topbar .topbar-actions {
            position: static;
            transform: none;
          }
          .shell {
            padding-left: 14px;
            padding-right: 14px;
          }
          .app-title {
            font-size: clamp(1.8rem, 8vw, 2.6rem);
          }
          .cards {
            grid-template-columns: 1fr;
          }
        }
      </style>
    </head>
    <body>
      ${body}
      <script>${dashboardScript(config)}</script>
    </body>
  </html>`;
}

type IconKey =
  | "app"
  | "square"
  | "google"
  | "sheet"
  | "fingerprint"
  | "sun"
  | "moon"
  | "warning"
  | "waveform"
  | "tags"
  | "sliders"
  | "gear"
  | "columns"
  | "search"
  | "grip"
  | "wine"
  | "temperature"
  | "price"
  | "save"
  | "sync"
  | "csv"
  | "server"
  | "copy"
  | "portal";

function loadIcons(): Record<IconKey, string> {
  return {
    app: readLocalSvg("logo.svg") || readIcon("custom-icons/square.svg"),
    square: readIcon("custom-icons/square.svg"),
    google: readIcon("brands/google.svg"),
    sheet: readIcon("duotone/sheet-plastic.svg"),
    fingerprint: readIcon("duotone/fingerprint.svg"),
    sun: readIcon("duotone/sun.svg"),
    moon: readIcon("duotone/moon-stars.svg"),
    warning: readIcon("duotone/triangle-exclamation.svg"),
    waveform: readIcon("duotone/waveform-lines.svg"),
    tags: readIcon("duotone/tags.svg"),
    sliders: readIcon("duotone/sliders-up.svg"),
    gear: readIcon("duotone/gear.svg"),
    columns: readIcon("duotone/table-columns.svg"),
    search: readIcon("duotone/magnifying-glass.svg"),
    grip: readIcon("duotone/grip-dots-vertical.svg"),
    wine: readIcon("duotone/wine-glass.svg"),
    temperature: readIcon("duotone/temperature-list.svg"),
    price: readIcon("duotone/badge-dollar.svg"),
    save: readIcon("duotone/floppy-disk.svg"),
    sync: readIcon("duotone/arrows-rotate.svg"),
    csv: readIcon("duotone/file-csv.svg"),
    server: readIcon("duotone/server.svg"),
    copy: readIcon("duotone/copy.svg"),
    portal: readIcon("duotone/person-from-portal.svg"),
  };
}

function readIcon(relativePath: string): string {
  try {
    const iconPath = join(process.cwd(), "kit-8a25f6ee2d-web", "svgs-full", relativePath);
    return readFileSync(iconPath, "utf8").replace(
      "<svg ",
      '<svg class="icon-svg" aria-hidden="true" focusable="false" ',
    );
  } catch {
    return "";
  }
}

function readLocalSvg(relativePath: string): string {
  try {
    const svgPath = join(process.cwd(), relativePath);
    return readFileSync(svgPath, "utf8").replace(
      "<svg ",
      '<svg class="icon-svg" aria-hidden="true" focusable="false" ',
    );
  } catch {
    return "";
  }
}

function renderIcon(key: IconKey): string {
  const svg = ICONS[key];
  if (!svg) {
    return "";
  }

  return `<span class="icon">${svg}</span>`;
}

function serializeForAttribute(value: unknown): string {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

function buildBrandLogoRelativePath(brandName: string, file: File): string {
  const extension = inferImageExtension(
    file.type || null,
    `https://upload.local/${encodeURIComponent(file.name || "brand-logo")}`,
  );
  const baseName = sanitizeFileSegment(brandName) || "Brand";
  return `brands/${baseName}${extension}`;
}

async function removeFileIfPresent(path: string): Promise<void> {
  try {
    await unlink(path);
  } catch {
    return;
  }
}

function applyCsvOriginHeaders(c: Context, allowedOrigin: string | null): void {
  c.header("vary", "Origin");
  if (!allowedOrigin) {
    return;
  }

  c.header("access-control-allow-origin", allowedOrigin);
}

function parseOrderedValues<T extends string>(
  rawValue: FormDataEntryValue | null,
  allowedValues: readonly T[],
): T[] {
  const raw = cleanText(rawValue);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    const valid = new Set<string>(allowedValues);
    const normalized: T[] = [];
    for (const entry of parsed) {
      if (typeof entry !== "string" || !valid.has(entry) || normalized.includes(entry as T)) {
        continue;
      }
      normalized.push(entry as T);
    }

    return normalized;
  } catch {
    return [];
  }
}

function passkeyRpId(config: Config): string {
  return new URL(config.appOrigin).hostname;
}

function toAuthenticatorTransports(
  transports: readonly string[],
): AuthenticatorTransportFuture[] | undefined {
  const allowed = new Set<AuthenticatorTransportFuture>([
    "ble",
    "cable",
    "hybrid",
    "internal",
    "nfc",
    "smart-card",
    "usb",
  ]);
  const normalized = transports.filter(
    (value): value is AuthenticatorTransportFuture => allowed.has(value as AuthenticatorTransportFuture),
  );
  return normalized.length > 0 ? normalized : undefined;
}

function buildPasskeyLabel(userAgent: string): string {
  const agent = userAgent.toLowerCase();
  if (agent.includes("mac os")) {
    return "Mac passkey";
  }
  if (agent.includes("iphone")) {
    return "iPhone passkey";
  }
  if (agent.includes("ipad")) {
    return "iPad passkey";
  }
  if (agent.includes("windows")) {
    return "Windows passkey";
  }
  if (agent.includes("android")) {
    return "Android passkey";
  }
  return "Passkey";
}

function formatRelativeTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function dashboardScript(config: Config): string {
  return `
    const themeStorageKey = 'rackpull-theme';
    const mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

    function resolvePreferredTheme() {
      const stored = window.localStorage ? window.localStorage.getItem(themeStorageKey) : '';
      if (stored === 'light' || stored === 'dark') {
        return stored;
      }
      return mediaQuery && mediaQuery.matches ? 'dark' : 'light';
    }

    function applyTheme(theme) {
      document.documentElement.dataset.theme = theme;
      if (window.localStorage) {
        window.localStorage.setItem(themeStorageKey, theme);
      }
      document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
        if (!(button instanceof HTMLButtonElement)) {
          return;
        }
        button.setAttribute(
          'aria-label',
          theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
        );
      });
    }

    applyTheme(resolvePreferredTheme());

    if (mediaQuery && mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', () => {
        const stored = window.localStorage ? window.localStorage.getItem(themeStorageKey) : '';
        if (!stored) {
          applyTheme(resolvePreferredTheme());
        }
      });
    }

    function createSortable(list, onChange) {
      let dragging = null;

      function wireItem(item) {
        if (item.dataset.sortableBound === 'true') {
          return;
        }
        item.dataset.sortableBound = 'true';
        item.draggable = true;
        item.addEventListener('dragstart', () => {
          dragging = item;
          item.classList.add('dragging');
        });
        item.addEventListener('dragend', () => {
          item.classList.remove('dragging');
          dragging = null;
          onChange();
        });
      }

      list.querySelectorAll('.sortable-pill').forEach(wireItem);

      if (list.dataset.sortableListBound === 'true') {
        return;
      }
      list.dataset.sortableListBound = 'true';

      list.addEventListener('dragover', (event) => {
        event.preventDefault();
        if (!dragging) {
          return;
        }

        const target = event.target instanceof Element ? event.target.closest('.sortable-pill') : null;
        if (!target || target === dragging || !(target instanceof HTMLElement)) {
          return;
        }

        const bounds = target.getBoundingClientRect();
        const insertAfter = event.clientY > bounds.top + bounds.height / 2;
        list.insertBefore(dragging, insertAfter ? target.nextSibling : target);
      });
    }

    function updateListHidden(list, hiddenField) {
      const ids = Array.from(list.querySelectorAll('.sortable-pill')).map((item) => item.dataset.sortId).filter(Boolean);
      hiddenField.value = JSON.stringify(ids);
    }

    function renderEmptyState(list, message) {
      if (list.querySelector('.sortable-pill')) {
        list.querySelectorAll('.empty-state').forEach((node) => node.remove());
        return;
      }

      list.innerHTML = '<li class="empty-state">' + message + '</li>';
    }

    document.querySelectorAll('[data-column-sorter]').forEach((form) => {
      const list = form.querySelector('[data-column-list]');
      const hiddenField = form.querySelector('[data-column-order]');
      if (!(list instanceof HTMLElement) || !(hiddenField instanceof HTMLInputElement)) {
        return;
      }

      createSortable(list, () => updateListHidden(list, hiddenField));
      updateListHidden(list, hiddenField);
    });

    document.querySelectorAll('[data-category-picker]').forEach((form) => {
      const list = form.querySelector('[data-category-selected]');
      const results = form.querySelector('[data-category-results]');
      const hiddenField = form.querySelector('[data-category-order]');
      const search = form.querySelector('[data-category-search]');
      if (!(list instanceof HTMLElement) || !(results instanceof HTMLElement) || !(hiddenField instanceof HTMLInputElement) || !(search instanceof HTMLInputElement)) {
        return;
      }

      const allOptions = JSON.parse(form.dataset.categoryOptions || '[]');
      const selected = new Map();

      function syncHidden() {
        const ids = Array.from(list.querySelectorAll('.sortable-pill')).map((item) => item.dataset.sortId).filter(Boolean);
        hiddenField.value = JSON.stringify(ids);
      }

      function buildSelectedItem(option) {
        const item = document.createElement('li');
        item.className = 'sortable-pill';
        item.draggable = true;
        item.dataset.sortId = option.id;
        item.innerHTML =
          '<button class="drag-handle" type="button" aria-label="Drag to reorder">${renderIcon("grip")}</button>' +
          '<span class="pill-label"></span>' +
          '<button class="pill-remove" type="button" aria-label="Remove">&times;</button>';
        item.querySelector('.pill-label').textContent = option.name;
        item.querySelector('.pill-remove').setAttribute('aria-label', 'Remove ' + option.name);
        item.querySelector('.pill-remove').addEventListener('click', () => {
          selected.delete(option.id);
          item.remove();
          renderResults();
          renderEmptyState(list, 'Search and add categories above.');
          syncHidden();
        });
        return item;
      }

      function addOption(option) {
        if (selected.has(option.id)) {
          return;
        }
        selected.set(option.id, option);
        list.querySelectorAll('.empty-state').forEach((node) => node.remove());
        list.appendChild(buildSelectedItem(option));
        createSortable(list, syncHidden);
        renderResults();
        syncHidden();
      }

      function renderResults() {
        const query = search.value.trim().toLowerCase();
        const matches = allOptions
          .filter((option) => !selected.has(option.id))
          .filter((option) => !query || option.name.toLowerCase().includes(query))
          .sort((left, right) => {
            const leftStarts = query && left.name.toLowerCase().startsWith(query) ? -1 : 0;
            const rightStarts = query && right.name.toLowerCase().startsWith(query) ? -1 : 0;
            return leftStarts - rightStarts || left.name.localeCompare(right.name);
          })
          .slice(0, 14);

        if (matches.length === 0) {
          results.innerHTML = '<div class="empty-state">' + (query ? 'No matches for that search.' : 'All categories are already selected.') + '</div>';
          return;
        }

        results.innerHTML = '';
        matches.forEach((option) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'search-option';
          button.innerHTML =
            '<span class="option-copy">${renderIcon("tags")}<span></span></span>' +
            '<span>Add</span>';
          button.querySelector('.option-copy span:last-child').textContent = option.name;
          button.addEventListener('click', () => addOption(option));
          results.appendChild(button);
        });
      }

      JSON.parse(hiddenField.value || '[]').forEach((id) => {
        const option = allOptions.find((entry) => entry.id === id);
        if (option) {
          selected.set(option.id, option);
        }
      });

      list.innerHTML = '';
      Array.from(selected.values()).forEach((option) => {
        list.appendChild(buildSelectedItem(option));
      });

      createSortable(list, syncHidden);
      renderEmptyState(list, 'Search and add categories above.');
      syncHidden();
      renderResults();
      search.addEventListener('input', renderResults);
      search.addEventListener('focus', renderResults);
    });

    document.querySelectorAll('[data-token-picker]').forEach((form) => {
      const list = form.querySelector('[data-token-selected]');
      const results = form.querySelector('[data-token-results]');
      const hiddenField = form.querySelector('[data-token-order]');
      const search = form.querySelector('[data-token-search]');
      if (!(list instanceof HTMLElement) || !(results instanceof HTMLElement) || !(hiddenField instanceof HTMLInputElement) || !(search instanceof HTMLInputElement)) {
        return;
      }

      const allOptions = JSON.parse(form.dataset.options || '[]');
      const requireQuery = form.dataset.requireQuery === 'true';
      const emptyMessage = form.dataset.emptyMessage || 'Nothing available.';
      const initialMessage = form.dataset.initialMessage || 'Start typing to search.';
      const searchEmptyMessage = form.dataset.searchEmptyMessage || 'No matches found.';
      const selectedEmptyMessage = form.dataset.selectedEmptyMessage || 'Nothing selected yet.';
      const selected = new Map();

      function syncHidden() {
        const ids = Array.from(list.querySelectorAll('.sortable-pill')).map((item) => item.dataset.sortId).filter(Boolean);
        hiddenField.value = JSON.stringify(ids);
      }

      function buildToken(option) {
        const item = document.createElement('li');
        item.className = 'sortable-pill token-pill';
        item.dataset.sortId = option.id;
        item.innerHTML =
          '<span class="pill-label"></span>' +
          '<button class="pill-remove" type="button" aria-label="Remove">&times;</button>';
        item.querySelector('.pill-label').textContent = option.name;
        item.querySelector('.pill-remove').setAttribute('aria-label', 'Remove ' + option.name);
        item.querySelector('.pill-remove').addEventListener('click', () => {
          selected.delete(option.id);
          item.remove();
          renderResults();
          renderEmptyState(list, selectedEmptyMessage);
          syncHidden();
        });
        return item;
      }

      function addOption(option) {
        if (selected.has(option.id)) {
          return;
        }
        selected.set(option.id, option);
        list.querySelectorAll('.empty-state').forEach((node) => node.remove());
        list.appendChild(buildToken(option));
        renderResults();
        syncHidden();
      }

      function renderResults() {
        const query = search.value.trim().toLowerCase();
        if (requireQuery && !query) {
          results.innerHTML = '<div class="empty-state">' + initialMessage + '</div>';
          return;
        }

        const matches = allOptions
          .filter((option) => !selected.has(option.id))
          .filter((option) => !query || option.name.toLowerCase().includes(query))
          .sort((left, right) => left.name.localeCompare(right.name))
          .slice(0, 20);

        if (matches.length === 0) {
          results.innerHTML = '<div class="empty-state">' + (query ? searchEmptyMessage : emptyMessage) + '</div>';
          return;
        }

        results.innerHTML = '';
        matches.forEach((option) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'search-option';
          button.innerHTML =
            '<span class="option-copy">${renderIcon("wine")}<span></span></span>' +
            '<span>Add</span>';
          button.querySelector('.option-copy span:last-child').textContent = option.name;
          button.addEventListener('click', () => addOption(option));
          results.appendChild(button);
        });
      }

      JSON.parse(hiddenField.value || '[]').forEach((id) => {
        const option = allOptions.find((entry) => entry.id === id);
        if (option) {
          selected.set(option.id, option);
        }
      });

      list.innerHTML = '';
      Array.from(selected.values()).forEach((option) => {
        list.appendChild(buildToken(option));
      });

      renderEmptyState(list, selectedEmptyMessage);
      syncHidden();
      renderResults();
      search.addEventListener('input', renderResults);
      search.addEventListener('focus', renderResults);
    });

    document.querySelectorAll('[data-price-modifiers]').forEach((form) => {
      if (!(form instanceof HTMLFormElement)) {
        return;
      }

      const list = form.querySelector('[data-price-modifier-list]');
      const template = form.querySelector('template[data-price-modifier-template]');
      const addButton = form.querySelector('[data-price-modifier-add]');
      if (!(list instanceof HTMLElement) || !(template instanceof HTMLTemplateElement) || !(addButton instanceof HTMLButtonElement)) {
        return;
      }

      function wireRow(row) {
        if (!(row instanceof HTMLElement) || row.dataset.priceModifierBound === 'true') {
          return;
        }

        row.dataset.priceModifierBound = 'true';
        const removeButton = row.querySelector('[data-price-modifier-remove]');
        if (removeButton instanceof HTMLButtonElement) {
          removeButton.addEventListener('click', () => {
            row.remove();
            if (!list.querySelector('[data-price-modifier-row]')) {
              addRow();
            }
          });
        }
      }

      function addRow() {
        const fragment = template.content.cloneNode(true);
        const row = fragment.querySelector('[data-price-modifier-row]');
        if (row instanceof HTMLElement) {
          list.appendChild(fragment);
          wireRow(list.lastElementChild);
        }
      }

      list.querySelectorAll('[data-price-modifier-row]').forEach((row) => wireRow(row));

      addButton.addEventListener('click', () => {
        addRow();
        const lastInput = list.querySelector('[data-price-modifier-row]:last-child input[name="price_modifier_label"]');
        if (lastInput instanceof HTMLInputElement) {
          lastInput.focus();
        }
      });
    });

    document.querySelectorAll('[data-copy-button]').forEach((button) => {
      if (!(button instanceof HTMLButtonElement)) {
        return;
      }

      const label = button.querySelector('span:last-child');
      const originalLabel = label ? label.textContent : 'Copy';

      async function copyValue() {
        const text = button.dataset.copyText || '';
        if (!text) {
          return;
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
          return;
        }

        const helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', 'true');
        helper.style.position = 'absolute';
        helper.style.left = '-9999px';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        helper.remove();
      }

      button.addEventListener('click', async () => {
        try {
          await copyValue();
          button.classList.add('is-copied');
          if (label) {
            label.textContent = 'Copied';
          }
          window.setTimeout(() => {
            button.classList.remove('is-copied');
            if (label) {
              label.textContent = originalLabel;
            }
          }, 1400);
        } catch {
          if (label) {
            label.textContent = 'Failed';
          }
          window.setTimeout(() => {
            if (label) {
              label.textContent = originalLabel;
            }
          }, 1400);
        }
      });
    });

    function base64UrlToBytes(value) {
      const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
      const padding = '='.repeat((4 - (normalized.length % 4)) % 4);
      const binary = window.atob(normalized + padding);
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) {
        bytes[index] = binary.charCodeAt(index);
      }
      return bytes;
    }

    function bytesToBase64Url(bytesLike) {
      const bytes = bytesLike instanceof Uint8Array ? bytesLike : new Uint8Array(bytesLike);
      let binary = '';
      bytes.forEach((value) => {
        binary += String.fromCharCode(value);
      });
      return window.btoa(binary).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/g, '');
    }

    function normaliseCreationOptions(options) {
      return {
        ...options,
        challenge: base64UrlToBytes(options.challenge),
        user: {
          ...options.user,
          id: base64UrlToBytes(options.user.id),
        },
        excludeCredentials: (options.excludeCredentials || []).map((credential) => ({
          ...credential,
          id: base64UrlToBytes(credential.id),
        })),
      };
    }

    function normaliseRequestOptions(options) {
      return {
        ...options,
        challenge: base64UrlToBytes(options.challenge),
        allowCredentials: (options.allowCredentials || []).map((credential) => ({
          ...credential,
          id: base64UrlToBytes(credential.id),
        })),
      };
    }

    function credentialToJson(credential) {
      const response = credential.response;
      const payload = {
        id: credential.id,
        rawId: bytesToBase64Url(credential.rawId),
        type: credential.type,
        authenticatorAttachment: credential.authenticatorAttachment || undefined,
        clientExtensionResults: credential.getClientExtensionResults ? credential.getClientExtensionResults() : {},
      };

      if (response instanceof AuthenticatorAttestationResponse) {
        return {
          ...payload,
          response: {
            clientDataJSON: bytesToBase64Url(response.clientDataJSON),
            attestationObject: bytesToBase64Url(response.attestationObject),
            transports: typeof response.getTransports === 'function' ? response.getTransports() : [],
          },
        };
      }

      return {
        ...payload,
        response: {
          clientDataJSON: bytesToBase64Url(response.clientDataJSON),
          authenticatorData: bytesToBase64Url(response.authenticatorData),
          signature: bytesToBase64Url(response.signature),
          userHandle: response.userHandle ? bytesToBase64Url(response.userHandle) : undefined,
        },
      };
    }

    async function postJson(url, payload) {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || json.ok === false) {
        throw new Error(json.error || 'Request failed.');
      }
      return json;
    }

    function setInlineFeedback(target, tone, message) {
      if (!(target instanceof HTMLElement)) {
        if (message) {
          window.alert(message);
        }
        return;
      }

      target.hidden = !message;
      target.classList.remove('notice', 'error');
      if (!message) {
        target.textContent = '';
        return;
      }

      target.classList.add(tone);
      target.textContent = message;
    }

    function passkeySupported(mode) {
      const available =
        window.PublicKeyCredential &&
        navigator.credentials &&
        (mode === 'create' ? typeof navigator.credentials.create === 'function' : typeof navigator.credentials.get === 'function');
      return Boolean(available);
    }

    document.querySelectorAll('[data-passkey-register]').forEach((button) => {
      if (!(button instanceof HTMLButtonElement)) {
        return;
      }

      const panel = button.closest('[data-collapsible]') || document;
      const labelInput = panel.querySelector('[data-passkey-label]');
      const feedback = panel.querySelector('[data-passkey-feedback]');

      button.addEventListener('click', async () => {
        if (!passkeySupported('create')) {
          setInlineFeedback(feedback, 'error', 'This browser cannot create passkeys.');
          return;
        }

        button.disabled = true;
        setInlineFeedback(feedback, 'notice', 'Waiting for your device to confirm the passkey…');

        try {
          const label = labelInput instanceof HTMLInputElement ? labelInput.value.trim() : '';
          const start = await postJson('${publicPath(config, "/settings/admin/passkeys/register/start")}', { label });
          const credential = await navigator.credentials.create({
            publicKey: normaliseCreationOptions(start.options),
          });
          if (!(credential instanceof PublicKeyCredential)) {
            throw new Error('Passkey registration was cancelled.');
          }

          const finish = await postJson('${publicPath(config, "/settings/admin/passkeys/register/finish")}', {
            challengeId: start.challengeId,
            label,
            response: credentialToJson(credential),
          });
          setInlineFeedback(feedback, 'notice', 'Passkey saved. Reloading…');
          window.location.assign(finish.redirectTo || window.location.href);
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Passkey registration failed.';
          setInlineFeedback(feedback, 'error', message);
        } finally {
          button.disabled = false;
        }
      });
    });

    document.querySelectorAll('[data-passkey-login]').forEach((button) => {
      if (!(button instanceof HTMLButtonElement)) {
        return;
      }

      const panel =
        button.closest('[data-passkey-login-panel]') ||
        button.closest('.auth-panel') ||
        document;
      const feedback = panel.querySelector('[data-passkey-feedback]');
      let activeLogin = null;

      async function beginPasskeyLogin(mode) {
        if (!passkeySupported('get')) {
          setInlineFeedback(feedback, 'error', 'This browser cannot use passkeys.');
          return;
        }

        if (activeLogin) {
          return activeLogin;
        }

        activeLogin = (async () => {
          button.disabled = true;
          if (mode === 'manual') {
            setInlineFeedback(feedback, 'notice', 'Waiting for your passkey…');
          }

          try {
            const start = await postJson('${publicPath(config, "/admin/passkeys/auth/start")}', {});
            const requestOptions = normaliseRequestOptions(start.options);
            const credential = await navigator.credentials.get({
              publicKey: requestOptions,
              mediation: mode === 'conditional' ? 'conditional' : 'optional',
            });
            if (!(credential instanceof PublicKeyCredential)) {
              throw new Error('Passkey sign-in was cancelled.');
            }

            const finish = await postJson('${publicPath(config, "/admin/passkeys/auth/finish")}', {
              challengeId: start.challengeId,
              response: credentialToJson(credential),
            });
            setInlineFeedback(feedback, 'notice', 'Signed in. Redirecting…');
            window.location.assign(finish.redirectTo || '${publicPath(config, "/settings")}');
          } catch (error) {
            const message = error instanceof Error ? error.message : 'Passkey sign-in failed.';
            const silentError =
              mode === 'conditional' &&
              (message === 'Passkey sign-in was cancelled.' ||
                message.includes('conditional') ||
                message.includes('abort') ||
                message.includes('not allowed'));
            if (!silentError) {
              setInlineFeedback(feedback, 'error', message);
            }
          } finally {
            activeLogin = null;
            button.disabled = false;
          }
        })();

        return activeLogin;
      }

      button.addEventListener('click', async () => {
        await beginPasskeyLogin('manual');
      });

      if (
        panel instanceof HTMLElement &&
        panel.dataset.passkeyAutostart === 'true' &&
        typeof PublicKeyCredential !== 'undefined' &&
        typeof PublicKeyCredential.isConditionalMediationAvailable === 'function'
      ) {
        Promise.resolve(PublicKeyCredential.isConditionalMediationAvailable())
          .then((available) => {
            if (available) {
              return beginPasskeyLogin('conditional');
            }
            return null;
          })
          .catch(() => {});
      }
    });

    document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
      if (!(button instanceof HTMLButtonElement)) {
        return;
      }

      button.addEventListener('click', () => {
        const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme);
      });
    });

    document.querySelectorAll('[data-panel-toggle]').forEach((button) => {
      if (!(button instanceof HTMLButtonElement)) {
        return;
      }

      const targetId = button.dataset.panelToggle;
      if (!targetId) {
        return;
      }

      const panel = document.getElementById(targetId);
      if (!(panel instanceof HTMLElement)) {
        return;
      }

      const label = button.querySelector('[data-panel-toggle-label]');
      const showLabel = button.dataset.showLabel || 'Show details';
      const hideLabel = button.dataset.hideLabel || 'Hide details';

      function syncPanelToggle() {
        const expanded = !panel.hasAttribute('hidden');
        button.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        if (label) {
          label.textContent = expanded ? hideLabel : showLabel;
        }
      }

      syncPanelToggle();

      button.addEventListener('click', () => {
        const shouldShow = panel.hasAttribute('hidden');
        if (shouldShow) {
          panel.removeAttribute('hidden');
          panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          panel.setAttribute('hidden', '');
        }
        syncPanelToggle();
      });
    });

    document.querySelectorAll('[data-collapsible]').forEach((panel) => {
      if (!(panel instanceof HTMLElement)) {
        return;
      }

      const trigger = panel.querySelector('[data-collapsible-trigger]');
      const body = panel.querySelector('[data-collapsible-body]');
      if (!(trigger instanceof HTMLButtonElement) || !(body instanceof HTMLElement)) {
        return;
      }

      let isOpen = false;
      let isAnimating = false;

      function finish(open) {
        isAnimating = false;
        isOpen = open;
        panel.classList.toggle('is-open', open);
        trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) {
          body.style.height = 'auto';
          body.style.opacity = '1';
          body.style.transform = 'translateY(0)';
        } else {
          body.hidden = true;
          body.style.height = '0px';
          body.style.opacity = '0';
          body.style.transform = 'translateY(-10px)';
        }
      }

      finish(false);

      trigger.addEventListener('click', () => {
        if (isAnimating) {
          return;
        }

        isAnimating = true;
        const nextOpen = !isOpen;
        panel.classList.toggle('is-open', nextOpen);
        trigger.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');

        if (nextOpen) {
          body.hidden = false;
          body.style.height = '0px';
          body.style.opacity = '0';
          body.style.transform = 'translateY(-10px)';
          requestAnimationFrame(() => {
            body.style.height = body.scrollHeight + 'px';
            body.style.opacity = '1';
            body.style.transform = 'translateY(0)';
          });
        } else {
          body.style.height = body.scrollHeight + 'px';
          body.style.opacity = '1';
          body.style.transform = 'translateY(0)';
          requestAnimationFrame(() => {
            body.style.height = '0px';
            body.style.opacity = '0';
            body.style.transform = 'translateY(-10px)';
          });
        }

        const onTransitionEnd = (event) => {
          if (event.target !== body || event.propertyName !== 'height') {
            return;
          }
          body.removeEventListener('transitionend', onTransitionEnd);
          finish(nextOpen);
        };

        body.addEventListener('transitionend', onTransitionEnd);
      });
    });
  `;
}

function themeBootstrapScript(): string {
  return `
    (function () {
      try {
        var storageKey = 'rackpull-theme';
        var stored = window.localStorage ? window.localStorage.getItem(storageKey) : '';
        var theme = (stored === 'light' || stored === 'dark')
          ? stored
          : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        document.documentElement.dataset.theme = theme;
      } catch (error) {
        document.documentElement.dataset.theme = 'dark';
      }
    })();
  `;
}

function withMessage(config: Config, path: string, key: "notice" | "error", value: string): string {
  const url = new URL(path, "http://local");
  url.searchParams.set(key, value);
  return `${publicPath(config, url.pathname)}${url.search}`;
}

function setSessionCookie(c: Context, config: Config, sessionId: string): void {
  setCookie(c, config.sessionCookieName, sessionId, {
    httpOnly: true,
    sameSite: "Lax",
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });
}

function forwardedExternalUrl(request: Request): string {
  const url = new URL(request.url);
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || request.headers.get("host") || url.host;
  const protocol = forwardedProto || url.protocol.replace(/:$/, "");
  const prefix = normalizeForwardedPrefix(request.headers.get("x-forwarded-prefix"));

  return `${protocol}://${host}${prefix}${url.pathname}${url.search}`;
}

function normalizeForwardedPrefix(value: string | null): string {
  if (!value) {
    return "";
  }

  const trimmed = value.trim().replace(/\/+$/, "");
  if (!trimmed || trimmed === "/") {
    return "";
  }

  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}
