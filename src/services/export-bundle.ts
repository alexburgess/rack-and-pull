import { mkdir, readFile, rm, stat, unlink, writeFile } from "node:fs/promises";
import { dirname, extname, join } from "node:path";
import {
  toDataMergeCsv,
  type ExportColumn,
  type ExportRow,
} from "../domain";

const MANIFEST_FILENAME = ".assets-manifest.json";
const CSV_FILENAME = "current.csv";

interface AssetManifestEntry {
  sourceUrl: string;
  relativePath: string;
}

interface AssetRequest {
  sourceUrl: string;
  row: ExportRow;
  baseCandidates: string[];
}

export interface PublishedExportBundle {
  csv: string;
  rows: ExportRow[];
  csvPath: string;
  imageCount: number;
}

export async function publishExportBundle(
  exportDirectory: string,
  rows: ExportRow[],
  columns: readonly ExportColumn[],
): Promise<PublishedExportBundle> {
  await mkdir(exportDirectory, { recursive: true });

  const previousManifest = await readManifest(exportDirectory);
  const previousBySourceUrl = new Map(
    previousManifest.map((entry) => [entry.sourceUrl, entry] as const),
  );
  const requests = planAssetRequests(rows);
  const usedPaths = new Map<string, string>();
  const nextManifest: AssetManifestEntry[] = [];
  const resolvedPaths = new Map<string, string>();

  for (const request of requests) {
    const reused = await reuseExistingAsset(
      exportDirectory,
      request.sourceUrl,
      previousBySourceUrl.get(request.sourceUrl),
      usedPaths,
    );

    if (reused) {
      resolvedPaths.set(request.sourceUrl, reused);
      nextManifest.push({ sourceUrl: request.sourceUrl, relativePath: reused });
      continue;
    }

    const response = await fetch(request.sourceUrl);
    if (!response.ok) {
      throw new Error(
        `Image download failed for ${request.row.productName}: ${response.status} ${response.statusText}`,
      );
    }

    const extension = inferImageExtension(
      response.headers.get("content-type"),
      request.sourceUrl,
    );
    const relativePath = allocateRelativePath(
      request.baseCandidates,
      extension,
      usedPaths,
      request.sourceUrl,
    );
    const absolutePath = join(exportDirectory, relativePath);
    const bytes = Buffer.from(await response.arrayBuffer());

    await mkdir(dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, bytes);

    resolvedPaths.set(request.sourceUrl, relativePath);
    nextManifest.push({ sourceUrl: request.sourceUrl, relativePath });
  }

  const rowsWithPaths = rows.map((row) =>
    row.squareImageUrl
      ? {
          ...row,
          imagePath: resolvedPaths.get(row.squareImageUrl) ?? "",
        }
      : row,
  );
  const csv = toDataMergeCsv(rowsWithPaths, columns);
  const csvPath = join(exportDirectory, CSV_FILENAME);

  await writeFile(csvPath, csv, "utf8");
  await removeStaleAssets(exportDirectory, previousManifest, nextManifest);
  await writeFile(
    join(exportDirectory, MANIFEST_FILENAME),
    JSON.stringify(nextManifest, null, 2),
    "utf8",
  );

  return {
    csv,
    rows: rowsWithPaths,
    csvPath,
    imageCount: nextManifest.length,
  };
}

export function buildImageDirectory(vintage: string): string {
  if (/^\d{4}$/.test(vintage.trim())) {
    return vintage.trim();
  }

  if (vintage.trim().toUpperCase() === "N/V") {
    return "NV";
  }

  return "Undated";
}

export function buildImageBaseCandidates(row: ExportRow): string[] {
  const directory = buildImageDirectory(row.vintage);
  const productName = sanitizeFileSegment(row.productName) || `item-${row.itemId.slice(0, 8)}`;
  const sku = sanitizeFileSegment(row.sku);
  const candidates = [
    `${directory}/${productName}`,
    sku ? `${directory}/${productName} ${sku}` : "",
    `${directory}/${productName} ${row.itemId.slice(0, 8)}`,
  ];

  return [...new Set(candidates.filter(Boolean))];
}

export function sanitizeFileSegment(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function inferImageExtension(
  contentType: string | null | undefined,
  sourceUrl: string,
): string {
  const normalizedType = contentType?.split(";")[0]?.trim().toLowerCase() ?? "";
  switch (normalizedType) {
    case "image/jpeg":
      return ".jpg";
    case "image/png":
      return ".png";
    case "image/webp":
      return ".webp";
    case "image/gif":
      return ".gif";
    case "image/tiff":
      return ".tif";
    case "image/svg+xml":
      return ".svg";
    case "image/avif":
      return ".avif";
  }

  try {
    const extension = extname(new URL(sourceUrl).pathname).trim().toLowerCase();
    return extension || ".jpg";
  } catch {
    return ".jpg";
  }
}

function planAssetRequests(rows: ExportRow[]): AssetRequest[] {
  const seen = new Set<string>();
  const planned: AssetRequest[] = [];

  for (const row of rows) {
    if (!row.squareImageUrl || seen.has(row.squareImageUrl)) {
      continue;
    }

    seen.add(row.squareImageUrl);
    planned.push({
      sourceUrl: row.squareImageUrl,
      row,
      baseCandidates: buildImageBaseCandidates(row),
    });
  }

  return planned;
}

async function reuseExistingAsset(
  exportDirectory: string,
  sourceUrl: string,
  previous: AssetManifestEntry | undefined,
  usedPaths: Map<string, string>,
): Promise<string | null> {
  if (!previous) {
    return null;
  }

  const absolutePath = join(exportDirectory, previous.relativePath);
  if (!(await pathExists(absolutePath))) {
    return null;
  }

  const existingOwner = usedPaths.get(previous.relativePath);
  if (existingOwner && existingOwner !== sourceUrl) {
    return null;
  }

  usedPaths.set(previous.relativePath, sourceUrl);
  return previous.relativePath;
}

function allocateRelativePath(
  baseCandidates: string[],
  extension: string,
  usedPaths: Map<string, string>,
  sourceUrl: string,
): string {
  for (const base of baseCandidates) {
    const relativePath = `${base}${extension}`;
    const owner = usedPaths.get(relativePath);
    if (!owner || owner === sourceUrl) {
      usedPaths.set(relativePath, sourceUrl);
      return relativePath;
    }
  }

  const fallbackBase = baseCandidates[baseCandidates.length - 1] ?? "Undated/image";
  let suffix = 2;
  while (true) {
    const relativePath = `${fallbackBase} ${suffix}${extension}`;
    const owner = usedPaths.get(relativePath);
    if (!owner || owner === sourceUrl) {
      usedPaths.set(relativePath, sourceUrl);
      return relativePath;
    }
    suffix += 1;
  }
}

async function readManifest(exportDirectory: string): Promise<AssetManifestEntry[]> {
  try {
    const raw = await readFile(join(exportDirectory, MANIFEST_FILENAME), "utf8");
    const parsed = JSON.parse(raw) as AssetManifestEntry[];
    return Array.isArray(parsed)
      ? parsed.filter(
          (entry): entry is AssetManifestEntry =>
            Boolean(entry?.sourceUrl) && Boolean(entry?.relativePath),
        )
      : [];
  } catch {
    return [];
  }
}

async function removeStaleAssets(
  exportDirectory: string,
  previous: AssetManifestEntry[],
  next: AssetManifestEntry[],
): Promise<void> {
  const activePaths = new Set(next.map((entry) => entry.relativePath));

  for (const entry of previous) {
    if (activePaths.has(entry.relativePath)) {
      continue;
    }

    const absolutePath = join(exportDirectory, entry.relativePath);
    if (!(await pathExists(absolutePath))) {
      continue;
    }

    await unlink(absolutePath);
    await removeEmptyDirectories(exportDirectory, dirname(absolutePath));
  }
}

async function removeEmptyDirectories(rootDirectory: string, directory: string): Promise<void> {
  if (directory === rootDirectory) {
    return;
  }

  try {
    await rm(directory);
  } catch {
    return;
  }

  await removeEmptyDirectories(rootDirectory, dirname(directory));
}

async function pathExists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}
