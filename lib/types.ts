// ─── 资讯条目 ───
export interface FeedItem {
  id: string;
  title: string;
  summary: string;
  url: string;
  sourceName: string;
  sourceUrl: string;
  lang: "zh" | "en";
  publishedAt: string;
  fetchedAt: string;
}

// ─── 收藏条目 ───
export interface Inspiration {
  id: string;
  feedItemId: string;
  feedItem: FeedItem;
  tags: string[];
  note: string;
  collectedAt: string;
}

// ─── 标签 ───
export interface Tag {
  name: string;
  color: string;
  isPreset: boolean;
}

// ─── JSON 文件顶层结构 ───
export interface FeedsData {
  lastFetchedAt: string | null;
  items: FeedItem[];
}

export interface InspirationsData {
  items: Inspiration[];
}

export interface TagsData {
  items: Tag[];
}
