export interface FeedSource {
  name: string;
  url: string;
  lang: "zh" | "en";
  enabled: boolean;
}

export const FEED_SOURCES: FeedSource[] = [
  // ─── 英文源 ───
  {
    name: "Hacker News",
    url: "https://hnrss.org/frontpage?points=50",
    lang: "en",
    enabled: true,
  },
  {
    name: "ArXiv cs.AI",
    url: "https://rss.arxiv.org/rss/cs.AI",
    lang: "en",
    enabled: true,
  },
  {
    name: "MIT Tech Review — AI",
    url: "https://www.technologyreview.com/topic/artificial-intelligence/feed/",
    lang: "en",
    enabled: true,
  },
  {
    name: "VentureBeat AI",
    url: "https://venturebeat.com/category/ai/feed/",
    lang: "en",
    enabled: true,
  },
  {
    name: "The Decoder",
    url: "https://the-decoder.com/feed/",
    lang: "en",
    enabled: true,
  },
  // ─── 中文源 ───
  {
    name: "机器之心",
    url: "https://www.jiqizhixin.com/rss",
    lang: "zh",
    enabled: true,
  },
  {
    name: "少数派",
    url: "https://sspai.com/feed",
    lang: "zh",
    enabled: true,
  },
  {
    name: "知乎日报 — AI",
    url: "https://www.zhihu.com/rss/19550235",
    lang: "zh",
    enabled: true,
  },
  {
    name: "AI 工具箱",
    url: "https://ai-bot.cn/feed/",
    lang: "zh",
    enabled: true,
  },
  {
    name: "稀土掘金 — AI",
    url: "https://juejin.cn/tag/人工智能/rss",
    lang: "zh",
    enabled: true,
  },
];
