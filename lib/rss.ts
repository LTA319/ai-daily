import Parser from "rss-parser";
import crypto from "crypto";
import { FeedItem, FeedsData } from "./types";
import { FEED_SOURCES } from "./feed-sources";
import { getFeeds, saveFeeds } from "./storage";

const parser = new Parser();

function generateId(url: string, sourceName: string): string {
  return crypto
    .createHash("sha256")
    .update(`${url}|${sourceName}`)
    .digest("hex")
    .slice(0, 12);
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

async function fetchSingleSource(
  source: (typeof FEED_SOURCES)[number]
): Promise<FeedItem[]> {
  try {
    const feed = await parser.parseURL(source.url);
    const now = new Date().toISOString();

    return (feed.items || []).map((item) => ({
      id: generateId(item.link || item.title || "", source.name),
      title: item.title || "无标题",
      summary: stripHtml(
        item.contentSnippet || item.content || ""
      ).slice(0, 200),
      url: item.link || "",
      sourceName: source.name,
      sourceUrl: source.url,
      lang: source.lang,
      publishedAt: item.pubDate
        ? new Date(item.pubDate).toISOString()
        : item.isoDate || now,
      fetchedAt: now,
    }));
  } catch (err) {
    console.error(`Failed to fetch ${source.name}:`, (err as Error).message);
    return [];
  }
}

export async function fetchAllFeeds(): Promise<{
  newCount: number;
  totalItems: number;
}> {
  const allResults = await Promise.all(
    FEED_SOURCES.filter((s) => s.enabled).map(fetchSingleSource)
  );

  const newItems = allResults.flat();

  const existing = await getFeeds();
  const existingIds = new Set(existing.items.map((i) => i.id));
  const actuallyNew = newItems.filter((i) => !existingIds.has(i.id));

  const thirtyDaysAgo = new Date(
    Date.now() - 30 * 24 * 60 * 60 * 1000
  ).toISOString();

  const merged = [
    ...actuallyNew,
    ...existing.items,
  ].filter((i) => i.publishedAt >= thirtyDaysAgo);

  const updated: FeedsData = {
    lastFetchedAt: new Date().toISOString(),
    items: merged,
  };

  await saveFeeds(updated);

  return {
    newCount: actuallyNew.length,
    totalItems: updated.items.length,
  };
}

export function shouldRefresh(feedsData: FeedsData): boolean {
  if (!feedsData.lastFetchedAt) return true;
  const lastFetch = new Date(feedsData.lastFetchedAt);
  const now = new Date();
  const todayStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  return lastFetch < todayStart;
}
