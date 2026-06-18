# Rack & Pull

Rack & Pull is a single-tenant Bun + Hono service that:

- connects to a Square catalog with OAuth
- connects to Google Sheets with OAuth
- syncs selected Square categories into a managed `Rack & Pull` spreadsheet
- publishes a Data Merge-friendly CSV at `/exports/current.csv`
- downloads the current Square-hosted product images into the export bundle directory
- reads Square catalog data only and does not write back to Square

## Stack

- Bun runtime + test runner
- Hono for HTTP routes and server-rendered dashboard UI
- SQLite via `bun:sqlite` for app state, tokens, sync history, category selection, export snapshots, and cached catalog items

## Local setup

1. Copy `.env.example` to `.env` and fill in the Square and Google OAuth credentials.
2. Make sure your Square app redirect URI matches `SQUARE_REDIRECT_URI`.
3. Make sure your Google OAuth redirect URI matches `GOOGLE_REDIRECT_URI`.
4. Register the Square webhook URL as `https://your-app-host/webhooks/square`.
5. Install dependencies:

```bash
bun install
```

6. Run locally:

```bash
bun run dev
```

The dashboard is served at `APP_URL`.
`APP_URL` may include a path prefix if Rack & Pull is reverse-proxied under an existing host, for example `https://birthdaycalendar.me/rack-and-pull`.

## Required environment variables

- `APP_URL`: public base URL used for links and webhook signature verification
- `PORT`: HTTP port
- `DATABASE_PATH`: SQLite file location
- `EXPORT_DIRECTORY`: folder where `current.csv` and downloaded images are written
- `SQUARE_ENVIRONMENT`: `sandbox` or `production`
- `SQUARE_APP_ID`
- `SQUARE_APP_SECRET`
- `SQUARE_REDIRECT_URI`
- `SQUARE_WEBHOOK_SIGNATURE_KEY`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REDIRECT_URI`

## OAuth scopes

Square uses:

- `ITEMS_READ`
- `MERCHANT_PROFILE_READ`

Google uses:

- `openid`
- `email`
- `profile`
- `https://www.googleapis.com/auth/spreadsheets`
- `https://www.googleapis.com/auth/drive.file`

## Export model

- one row per Square item variation
- `Price` uses the default Square catalog variation price
- `Wine Type` is the first selected Square category that matches the item, based on the saved category order
- `Vintage` is parsed from the product name for `19xx`, `20xx`, `NV`, or `N/V`, and will use a Square custom attribute only if one is still present
- the published CSV prefixes the `Image Path` header with `@` so Adobe InDesign Data Merge treats it as an image field
- downloaded images are saved under `EXPORT_DIRECTORY` using `Vintage/Product Name.ext` when a vintage is available, or `Undated/Product Name.ext` otherwise

## Square write safety

Rack & Pull is currently read-only against Square:

- it reads catalog items, categories, and custom attribute definitions
- it does not create hidden custom attributes
- it does not write item metadata back to Square

## Useful routes

- `/`: dashboard
- `/health`: health check
- `POST /webhooks/square`: Square webhook receiver
- `/exports/current.csv`: public Data Merge CSV export

## Verification

```bash
bun test
bunx tsc --noEmit
```
