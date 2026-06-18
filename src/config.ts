import { dirname, join } from "node:path";

export interface ProviderConfig {
  clientId?: string;
  clientSecret?: string;
  redirectUri?: string;
}

export interface Config {
  appUrl: string;
  appOrigin: string;
  basePath: string;
  port: number;
  databasePath: string;
  exportDirectory: string;
  sessionCookieName: string;
  syncDebounceMs: number;
  webdav: {
    url?: string;
    username?: string;
    password?: string;
  };
  square: ProviderConfig & {
    environment: "sandbox" | "production";
    webhookSignatureKey?: string;
    authBaseUrl: string;
    apiBaseUrl: string;
  };
  google: ProviderConfig & {
    authBaseUrl: string;
    tokenUrl: string;
    userInfoUrl: string;
    sheetsBaseUrl: string;
  };
}

export function createConfig(env: Record<string, string | undefined> = Bun.env): Config {
  const parsedAppUrl = new URL(env.APP_URL ?? "http://localhost:3000");
  const squareEnvironment =
    env.SQUARE_ENVIRONMENT === "production" ? "production" : "sandbox";
  const squareBase =
    squareEnvironment === "production"
      ? "https://connect.squareup.com"
      : "https://connect.squareupsandbox.com";
  const databasePath = env.DATABASE_PATH ?? "./data/rack-and-pull.sqlite";

  return {
    appUrl: parsedAppUrl.toString().replace(/\/$/, ""),
    appOrigin: parsedAppUrl.origin,
    basePath: normalizeBasePath(parsedAppUrl.pathname),
    port: Number.parseInt(env.PORT ?? "3000", 10),
    databasePath,
    exportDirectory: env.EXPORT_DIRECTORY ?? join(dirname(databasePath), "export"),
    sessionCookieName: env.SESSION_COOKIE_NAME ?? "rack_pull_session",
    syncDebounceMs: Number.parseInt(env.SYNC_DEBOUNCE_MS ?? "15000", 10),
    webdav: {
      url: env.WEBDAV_URL?.trim(),
      username: env.WEBDAV_USERNAME?.trim(),
      password: env.WEBDAV_PASSWORD?.trim(),
    },
    square: {
      environment: squareEnvironment,
      clientId: env.SQUARE_APP_ID,
      clientSecret: env.SQUARE_APP_SECRET,
      redirectUri: env.SQUARE_REDIRECT_URI,
      webhookSignatureKey: env.SQUARE_WEBHOOK_SIGNATURE_KEY,
      authBaseUrl: squareBase,
      apiBaseUrl: squareBase,
    },
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
      redirectUri: env.GOOGLE_REDIRECT_URI,
      authBaseUrl: "https://accounts.google.com/o/oauth2/v2/auth",
      tokenUrl: "https://oauth2.googleapis.com/token",
      userInfoUrl: "https://openidconnect.googleapis.com/v1/userinfo",
      sheetsBaseUrl: "https://sheets.googleapis.com/v4",
    },
  };
}

export function publicPath(config: Config, path = "/"): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (!config.basePath) {
    return normalized;
  }

  return normalized === "/" ? config.basePath : `${config.basePath}${normalized}`;
}

export function absoluteUrl(config: Config, path = "/"): string {
  return `${config.appOrigin}${publicPath(config, path)}`;
}

export function missingSquareEnv(config: Config): string[] {
  return missingKeys(config.square, ["clientId", "clientSecret", "redirectUri"]);
}

export function missingGoogleEnv(config: Config): string[] {
  return missingKeys(config.google, ["clientId", "clientSecret", "redirectUri"]);
}

function missingKeys<T extends ProviderConfig>(
  source: T,
  keys: Array<keyof ProviderConfig>,
): string[] {
  return keys.filter((key) => !source[key]).map((key) => String(key));
}

function normalizeBasePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, "");
  if (!trimmed || trimmed === "/") {
    return "";
  }

  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}
