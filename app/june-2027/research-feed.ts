import { mergeDataset, validateDataset, type Dataset } from "./evidence.ts";

export const FEED_URL = "https://raw.githubusercontent.com/Ghostfreakxx/ugc-net-war-room/research-feed/public/research-feed.json";
export const FEED_MAX_LENGTH = 8 * 1024 * 1024;
export type Highlight = { title: string; summary: string; sourceIds: string[] };
export type ResearchFeed = { version: 1; publishedAt: string | null; dataset: Dataset; highlights: Highlight[] };
const plain = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const keys = (v: Record<string, unknown>, allowed: string[]) => Object.keys(v).every(k => allowed.includes(k));
const nonempty = (v: unknown, max: number): v is string => typeof v === "string" && v.trim().length > 0 && v.length <= max;

export function validateFeed(value: unknown, base: Dataset): ResearchFeed {
  if (!plain(value) || !keys(value, ["version", "publishedAt", "dataset", "highlights"]) || value.version !== 1 ||
    !plain(value.dataset) || !keys(value.dataset, ["version", "sources", "observations"]) ||
    !Array.isArray(value.dataset.sources) || !Array.isArray(value.dataset.observations) ||
    !Array.isArray(value.highlights) || value.highlights.length > 3) throw new Error("Invalid research feed.");
  for (const source of value.dataset.sources) {
    if (!plain(source) || !keys(source, ["id","title","url","kind","authority","examDate","shift","note"])) throw new Error("Unexpected source fields.");
  }
  for (const row of value.dataset.observations) {
    if (!plain(row) || !keys(row, ["paper","examDate","shift","questionId","unit","topic","paperSourceId","keySourceId","verification"])) throw new Error("Unexpected observation fields.");
  }
  const dataset = validateDataset(value.dataset);
  // Also require compatibility with the bundled sources, not just the feed itself.
  mergeDataset(base, dataset);
  const validPublished = typeof value.publishedAt === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(value.publishedAt) &&
    Number.isFinite(Date.parse(value.publishedAt)) && new Date(value.publishedAt).toISOString() === value.publishedAt;
  if (value.publishedAt !== null && !validPublished) throw new Error("Invalid publication timestamp.");
  if (value.publishedAt === null && (dataset.sources.length || dataset.observations.length || value.highlights.length)) throw new Error("Unpublished feed must be empty.");
  if (value.publishedAt !== null && !dataset.sources.length) throw new Error("Published feed must contain source evidence.");
  const ids = new Set(dataset.sources.map(s => s.id));
  const highlights: Highlight[] = value.highlights.map(h => {
    if (!plain(h) || !keys(h, ["title","summary","sourceIds"]) || !nonempty(h.title, 120) || !nonempty(h.summary, 600) ||
      !Array.isArray(h.sourceIds) || !h.sourceIds.length || h.sourceIds.length > 8 ||
      !h.sourceIds.every(id => typeof id === "string" && ids.has(id))) throw new Error("Highlight is missing valid source references.");
    return { title: h.title.trim(), summary: h.summary.trim(), sourceIds: [...new Set(h.sourceIds as string[])] };
  });
  return { version: 1, publishedAt: value.publishedAt as string | null, dataset, highlights };
}

export function readFeed(raw: string, base: Dataset): ResearchFeed {
  if (raw.length > FEED_MAX_LENGTH) throw new Error("Feed exceeds 8 MB.");
  return validateFeed(JSON.parse(raw), base);
}
