import fs from "fs/promises";
import path from "path";
import { FeedsData, InspirationsData, TagsData } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");

async function ensureDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readJSON<T>(filename: string, fallback: T): Promise<T> {
  await ensureDir();
  const filePath = path.join(DATA_DIR, filename);
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    await writeJSON(filename, fallback);
    return fallback;
  }
}

async function writeJSON<T>(filename: string, data: T): Promise<void> {
  await ensureDir();
  const filePath = path.join(DATA_DIR, filename);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

// ─── 默认值 ───

const DEFAULT_FEEDS: FeedsData = { lastFetchedAt: null, items: [] };

const DEFAULT_INSPIRATIONS: InspirationsData = { items: [] };

const DEFAULT_TAGS: TagsData = {
  items: [
    { name: "选题", color: "#3B82F6", isPreset: true },
    { name: "工具", color: "#10B981", isPreset: true },
    { name: "案例", color: "#F59E0B", isPreset: true },
    { name: "想法", color: "#8B5CF6", isPreset: true },
  ],
};

// ─── 公开 API ───

export async function getFeeds(): Promise<FeedsData> {
  return readJSON<FeedsData>("feeds.json", DEFAULT_FEEDS);
}

export async function saveFeeds(data: FeedsData): Promise<void> {
  return writeJSON("feeds.json", data);
}

export async function getInspirations(): Promise<InspirationsData> {
  return readJSON<InspirationsData>("inspirations.json", DEFAULT_INSPIRATIONS);
}

export async function saveInspirations(
  data: InspirationsData
): Promise<void> {
  return writeJSON("inspirations.json", data);
}

export async function getTags(): Promise<TagsData> {
  return readJSON<TagsData>("tags.json", DEFAULT_TAGS);
}

export async function saveTags(data: TagsData): Promise<void> {
  return writeJSON("tags.json", data);
}
