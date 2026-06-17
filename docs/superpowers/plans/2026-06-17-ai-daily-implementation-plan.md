# 每日 AI 灵感日报 — 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个本地运行的"每日 AI 灵感日报"网页应用，自动抓取 10 个中英文 AI 资讯 RSS 源，以报纸排版展示，支持收藏+标签管理和截图导出。

**Architecture:** Next.js 14 App Router，服务端组件直读 JSON 文件获取数据，客户端组件处理交互。RSS 抓取通过 API route 触发，html2canvas 实现日报截图。全部数据存于项目 `data/` 目录的 JSON 文件中。

**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS, shadcn/ui, rss-parser, html2canvas, Noto Serif SC + Noto Serif (Google Fonts)

---

## 文件结构总览

```
ai-daily/
├── app/
│   ├── layout.tsx              # 根布局 (字体 + 导航)
│   ├── page.tsx                # / (今日日报)
│   ├── globals.css             # 全局样式 + 报纸排版 tokens
│   ├── feeds/
│   │   └── page.tsx            # /feeds (资讯流)
│   ├── inspiration/
│   │   └── page.tsx            # /inspiration (灵感库)
│   └── api/
│       ├── tags/
│       │   ├── route.ts        # GET/POST /api/tags
│       │   └── [name]/
│       │       └── route.ts    # DELETE /api/tags/[name]
│       ├── feeds/
│       │   ├── route.ts        # GET /api/feeds
│       │   └── refresh/
│       │       └── route.ts    # POST /api/feeds/refresh
│       └── inspirations/
│           ├── route.ts        # GET/POST /api/inspirations
│           └── [id]/
│               └── route.ts    # PUT/DELETE /api/inspirations/[id]
├── components/
│   ├── search-input.tsx
│   ├── tag-filter.tsx
│   ├── tag-selector.tsx
│   ├── screenshot-button.tsx
│   ├── feed-item.tsx
│   ├── feed-list.tsx
│   ├── inspiration-card.tsx
│   └── daily-header.tsx
├── lib/
│   ├── types.ts
│   ├── storage.ts
│   ├── feed-sources.ts
│   └── rss.ts
├── data/                       # 运行时 JSON (自动生成)
│   ├── feeds.json
│   ├── inspirations.json
│   └── tags.json
├── public/
├── package.json
├── tailwind.config.ts
├── next.config.ts
├── tsconfig.json
└── components.json             # shadcn/ui 配置
```

---

## Task 1: 初始化 Next.js 14 项目

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `postcss.config.mjs`

- [ ] **Step 1: 使用 create-next-app 脚手架**

```bash
cd D:\code\ai-daily
npx create-next-app@14 . --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*" --no-turbopack
```

- [ ] **Step 2: 验证项目启动**

```bash
npm run dev
```

打开 `http://localhost:3000`，确认看到 Next.js 默认首页。

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: scaffold Next.js 14 with TypeScript and Tailwind"
```

---

## Task 2: 安装依赖并配置 shadcn/ui + 字体

**Files:**
- Create: `components.json`, `lib/utils.ts`
- Modify: `tailwind.config.ts`, `app/globals.css`, `app/layout.tsx`
- Install: `rss-parser`, `html2canvas`, shadcn/ui components

- [ ] **Step 1: 安装核心依赖**

```bash
npm install rss-parser html2canvas
```

- [ ] **Step 2: 初始化 shadcn/ui**

```bash
npx shadcn-ui@latest init
```

交互选项：
- Style: `Default`
- Base color: `Stone`
- CSS variables: `Yes`
- CSS variables prefix: 留空（默认）

这会创建 `components.json` 和 `lib/utils.ts`，并更新 `tailwind.config.ts` 和 `app/globals.css`。

- [ ] **Step 3: 添加 shadcn/ui 组件**

```bash
npx shadcn-ui@latest add button badge card dialog input select scroll-area separator
```

- [ ] **Step 4: 配置字体 — 修改 `tailwind.config.ts`**

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Noto Serif SC"', '"Noto Serif"', "Georgia", "serif"],
        sans: ['"Noto Serif SC"', '"Noto Serif"', "Georgia", "serif"],
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
```

- [ ] **Step 5: 加载字体 — 修改 `app/globals.css`**

```css
@import url('https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;500;700&family=Noto+Serif:ital,wght@0,400;0,700;1,400&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply font-serif bg-stone-50 text-stone-900 antialiased;
  }

  h1, h2, h3, h4 {
    @apply font-serif font-bold;
  }

  a {
    @apply text-stone-900 hover:text-stone-600 transition-colors;
  }
}

@layer components {
  .newspaper-columns {
    columns: 2;
    column-gap: 2rem;
    column-rule: 1px solid #d6d3d1;
  }

  @media (max-width: 768px) {
    .newspaper-columns {
      columns: 1;
    }
  }

  .newspaper-divider {
    @apply border-t-2 border-stone-900 my-6;
  }

  .newspaper-thin-divider {
    @apply border-t border-stone-300 my-4;
  }
}
```

- [ ] **Step 6: 删除默认首页内容，替换 `app/page.tsx` 占位**

```tsx
export default function Home() {
  return (
    <main className="min-h-screen">
      <p className="text-center text-stone-400 mt-40">每日 AI 灵感日报</p>
    </main>
  );
}
```

- [ ] **Step 7: 验证字体加载**

```bash
npm run dev
```

打开 `http://localhost:3000`，用 DevTools 检查 Elements > Computed > font-family 确认 Noto Serif SC 已加载。

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: add shadcn/ui, fonts, and newspaper base styles"
```

---

## Task 3: 定义类型 (lib/types.ts)

**Files:**
- Create: `lib/types.ts`

- [ ] **Step 1: 编写类型定义**

```ts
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
```

- [ ] **Step 2: 验证 TypeScript 编译**

```bash
npx tsc --noEmit
```

预期：无类型错误。

- [ ] **Step 3: Commit**

```bash
git add lib/types.ts
git commit -m "feat: add type definitions for feeds, inspirations, and tags"
```

---

## Task 4: 实现数据存储层 (lib/storage.ts)

**Files:**
- Create: `lib/storage.ts`, `data/` 目录（运行时自动创建）

- [ ] **Step 1: 编写存储层**

```ts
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
```

- [ ] **Step 2: 快速测试 — 创建测试脚本**

创建 `lib/storage.test.ts`：

```ts
import { getTags, saveTags, getFeeds, saveFeeds } from "./storage";

async function test() {
  // 测试 tags
  const tags = await getTags();
  console.log("Tags:", tags.items.length); // 期望: 4

  // 测试 feeds
  const feeds = await getFeeds();
  console.log("Feeds:", feeds.items.length); // 期望: 0

  // 测试写入
  await saveFeeds({ lastFetchedAt: "2026-06-17T00:00:00Z", items: [] });
  const feeds2 = await getFeeds();
  console.log("Last fetched:", feeds2.lastFetchedAt); // 期望: 2026-06-17T00:00:00Z

  console.log("All storage tests passed");
}

test();
```

```bash
npx tsx lib/storage.test.ts
```

预期输出：Tags: 4, Feeds: 0, Last fetched: 2026-06-17T00:00:00Z, All storage tests passed

- [ ] **Step 3: 清理测试文件**

```bash
rm lib/storage.test.ts
```

- [ ] **Step 4: Commit**

```bash
git add lib/storage.ts data/
git commit -m "feat: implement JSON file storage layer with fallback defaults"
```

---

## Task 5: 配置 RSS 源 + 初始化种子数据 (lib/feed-sources.ts)

**Files:**
- Create: `lib/feed-sources.ts`

- [ ] **Step 1: 编写资讯源配置**

```ts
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
```

- [ ] **Step 2: 确认编译通过**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add lib/feed-sources.ts
git commit -m "feat: add 10 RSS feed sources (5 EN + 5 ZH)"
```

---

## Task 6: 实现 RSS 抓取 (lib/rss.ts)

**Files:**
- Create: `lib/rss.ts`

- [ ] **Step 1: 编写 RSS 抓取逻辑**

```ts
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

  const now = new Date().toISOString();
  const thirtyDaysAgo = new Date(
    Date.now() - 30 * 24 * 60 * 60 * 1000
  ).toISOString();

  const merged = [
    ...actuallyNew,
    ...existing.items,
  ].filter((i) => i.publishedAt >= thirtyDaysAgo);

  const updated: FeedsData = {
    lastFetchedAt: now,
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
```

- [ ] **Step 2: 验证编译**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add lib/rss.ts
git commit -m "feat: implement RSS fetching with dedup and 30-day cleanup"
```

---

## Task 7: API — 标签路由

**Files:**
- Create: `app/api/tags/route.ts`, `app/api/tags/[name]/route.ts`

- [ ] **Step 1: GET/POST `/api/tags` — 创建 `app/api/tags/route.ts`**

```ts
import { NextRequest, NextResponse } from "next/server";
import { getTags, saveTags } from "@/lib/storage";
import { Tag } from "@/lib/types";

export async function GET() {
  const data = await getTags();
  return NextResponse.json(data.items);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { name, color } = body;

  if (!name || typeof name !== "string" || name.trim().length === 0) {
    return NextResponse.json({ error: "标签名不能为空" }, { status: 400 });
  }

  const data = await getTags();
  const existing = data.items.find((t) => t.name === name.trim());
  if (existing) {
    return NextResponse.json({ error: "标签已存在" }, { status: 409 });
  }

  const newTag: Tag = {
    name: name.trim(),
    color: color || "#6B7280",
    isPreset: false,
  };

  data.items.push(newTag);
  await saveTags(data);

  return NextResponse.json(newTag, { status: 201 });
}
```

- [ ] **Step 2: DELETE `/api/tags/[name]` — 创建 `app/api/tags/[name]/route.ts`**

```ts
import { NextRequest, NextResponse } from "next/server";
import { getTags, saveTags } from "@/lib/storage";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { name: string } }
) {
  const name = decodeURIComponent(params.name);
  const data = await getTags();

  const tag = data.items.find((t) => t.name === name);
  if (!tag) {
    return NextResponse.json({ error: "标签不存在" }, { status: 404 });
  }
  if (tag.isPreset) {
    return NextResponse.json({ error: "预设标签不可删除" }, { status: 403 });
  }

  data.items = data.items.filter((t) => t.name !== name);
  await saveTags(data);

  return NextResponse.json({ success: true });
}
```

- [ ] **Step 3: 测试 API — 启动 dev server 并用 curl 测试**

```bash
# 终端1: 启动服务
npm run dev

# 终端2: 测试 GET
curl http://localhost:3000/api/tags
# 预期: [{"name":"选题","color":"#3B82F6","isPreset":true}, ...] 4 个

# 测试 POST 新建标签
curl -X POST http://localhost:3000/api/tags \
  -H "Content-Type: application/json" \
  -d '{"name":"速读","color":"#EF4444"}'
# 预期: {"name":"速读","color":"#EF4444","isPreset":false}

# 测试删除预设标签（应被拒）
curl -X DELETE http://localhost:3000/api/tags/选题
# 预期: {"error":"预设标签不可删除"}

# 测试删除自定义标签
curl -X DELETE http://localhost:3000/api/tags/%E9%80%9F%E8%AF%BB
# 预期: {"success":true}
```

- [ ] **Step 4: Commit**

```bash
git add app/api/tags/
git commit -m "feat: add tags API routes (GET/POST + DELETE)"
```

---

## Task 8: API — 资讯路由

**Files:**
- Create: `app/api/feeds/route.ts`, `app/api/feeds/refresh/route.ts`

- [ ] **Step 1: GET `/api/feeds` — 创建 `app/api/feeds/route.ts`**

```ts
import { NextRequest, NextResponse } from "next/server";
import { getFeeds } from "@/lib/storage";

export async function GET(request: NextRequest) {
  const data = await getFeeds();
  const { searchParams } = new URL(request.url);
  const lang = searchParams.get("lang");
  const search = searchParams.get("search")?.toLowerCase();

  let items = data.items;

  if (lang === "zh" || lang === "en") {
    items = items.filter((i) => i.lang === lang);
  }

  if (search) {
    items = items.filter(
      (i) =>
        i.title.toLowerCase().includes(search) ||
        i.summary.toLowerCase().includes(search) ||
        i.sourceName.toLowerCase().includes(search)
    );
  }

  // 按发布时间倒序
  items.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  return NextResponse.json({
    lastFetchedAt: data.lastFetchedAt,
    items,
  });
}
```

- [ ] **Step 2: POST `/api/feeds/refresh` — 创建 `app/api/feeds/refresh/route.ts`**

```ts
import { NextResponse } from "next/server";
import { fetchAllFeeds } from "@/lib/rss";

export async function POST() {
  try {
    const result = await fetchAllFeeds();
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: `抓取失败: ${(err as Error).message}` },
      { status: 500 }
    );
  }
}
```

- [ ] **Step 3: 测试 API**

```bash
# 确保 dev server 在运行

# 测试 GET（初始为空）
curl http://localhost:3000/api/feeds
# 预期: {"lastFetchedAt":null,"items":[]}

# 测试 POST refresh（抓取所有源）
curl -X POST http://localhost:3000/api/feeds/refresh
# 预期: {"newCount":<N>,"totalItems":<N>}

# 再次 GET（应有数据了）
curl "http://localhost:3000/api/feeds?lang=zh"
# 预期: 只返回中文源的内容
```

- [ ] **Step 4: Commit**

```bash
git add app/api/feeds/
git commit -m "feat: add feeds API routes (GET with filters + POST refresh)"
```

---

## Task 9: API — 灵感库路由

**Files:**
- Create: `app/api/inspirations/route.ts`, `app/api/inspirations/[id]/route.ts`

- [ ] **Step 1: GET/POST `/api/inspirations` — 创建 `app/api/inspirations/route.ts`**

```ts
import { NextRequest, NextResponse } from "next/server";
import { getInspirations, saveInspirations } from "@/lib/storage";
import { Inspiration } from "@/lib/types";
import crypto from "crypto";

export async function GET(request: NextRequest) {
  const data = await getInspirations();
  const { searchParams } = new URL(request.url);
  const tag = searchParams.get("tag");
  const search = searchParams.get("search")?.toLowerCase();
  const sort = searchParams.get("sort") || "newest";

  let items = data.items;

  if (tag) {
    items = items.filter((i) => i.tags.includes(tag));
  }

  if (search) {
    items = items.filter(
      (i) =>
        i.feedItem.title.toLowerCase().includes(search) ||
        i.feedItem.sourceName.toLowerCase().includes(search) ||
        i.note.toLowerCase().includes(search)
    );
  }

  // 排序
  items.sort((a, b) => {
    const diff =
      new Date(b.collectedAt).getTime() - new Date(a.collectedAt).getTime();
    return sort === "oldest" ? -diff : diff;
  });

  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { feedItemId, feedItem, tags = [], note = "" } = body;

  if (!feedItem || !feedItemId) {
    return NextResponse.json(
      { error: "feedItem 和 feedItemId 为必填" },
      { status: 400 }
    );
  }

  const data = await getInspirations();

  // 检查重复
  const exists = data.items.find((i) => i.feedItemId === feedItemId);
  if (exists) {
    return NextResponse.json({ error: "已收藏过此条目" }, { status: 409 });
  }

  const inspiration: Inspiration = {
    id: crypto.randomUUID().slice(0, 12),
    feedItemId,
    feedItem,
    tags,
    note,
    collectedAt: new Date().toISOString(),
  };

  data.items.push(inspiration);
  await saveInspirations(data);

  return NextResponse.json(inspiration, { status: 201 });
}
```

- [ ] **Step 2: PUT/DELETE `/api/inspirations/[id]` — 创建 `app/api/inspirations/[id]/route.ts`**

```ts
import { NextRequest, NextResponse } from "next/server";
import { getInspirations, saveInspirations } from "@/lib/storage";

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const data = await getInspirations();
  const index = data.items.findIndex((i) => i.id === params.id);

  if (index === -1) {
    return NextResponse.json({ error: "收藏不存在" }, { status: 404 });
  }

  const body = await request.json();
  const { tags, note } = body;

  if (tags !== undefined) data.items[index].tags = tags;
  if (note !== undefined) data.items[index].note = note;

  await saveInspirations(data);
  return NextResponse.json(data.items[index]);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const data = await getInspirations();
  const index = data.items.findIndex((i) => i.id === params.id);

  if (index === -1) {
    return NextResponse.json({ error: "收藏不存在" }, { status: 404 });
  }

  data.items.splice(index, 1);
  await saveInspirations(data);

  return NextResponse.json({ success: true });
}
```

- [ ] **Step 3: 验证编译**

```bash
npx tsc --noEmit
```

- [ ] **Step 4: Commit**

```bash
git add app/api/inspirations/
git commit -m "feat: add inspirations API routes (CRUD with tag/search/sort)"
```

---

## Task 10: 共享 UI 组件 — SearchInput, TagFilter, TagSelector

**Files:**
- Create: `components/search-input.tsx`, `components/tag-filter.tsx`, `components/tag-selector.tsx`

- [ ] **Step 1: SearchInput — 创建 `components/search-input.tsx`**

```tsx
"use client";

import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SearchInput({ value, onChange, placeholder = "搜索..." }: Props) {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="pl-10 border-stone-300 focus:border-stone-500 bg-white"
      />
    </div>
  );
}
```

注意：确保 `lucide-react` 已安装：

```bash
npm install lucide-react
```

- [ ] **Step 2: TagFilter — 创建 `components/tag-filter.tsx`**

```tsx
"use client";

import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tag } from "@/lib/types";

interface Props {
  tags: Tag[];
  selectedTag: string | null; // null = 全部
  onSelect: (tag: string | null) => void;
}

export function TagFilter({ tags, selectedTag, onSelect }: Props) {
  return (
    <ScrollArea className="w-full whitespace-nowrap">
      <div className="flex gap-2 pb-2">
        <Badge
          variant={selectedTag === null ? "default" : "outline"}
          className="cursor-pointer text-sm px-3 py-1"
          onClick={() => onSelect(null)}
        >
          全部
        </Badge>
        {tags.map((tag) => (
          <Badge
            key={tag.name}
            variant={selectedTag === tag.name ? "default" : "outline"}
            className="cursor-pointer text-sm px-3 py-1"
            style={
              selectedTag === tag.name
                ? { backgroundColor: tag.color, borderColor: tag.color }
                : { borderColor: tag.color, color: tag.color }
            }
            onClick={() => onSelect(tag.name)}
          >
            {tag.name}
          </Badge>
        ))}
      </div>
    </ScrollArea>
  );
}
```

- [ ] **Step 3: TagSelector（收藏时选择标签的弹窗）— 创建 `components/tag-selector.tsx`**

```tsx
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tag } from "@/lib/types";

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: (tags: string[]) => void;
  allTags: Tag[];
}

export function TagSelector({ open, onClose, onConfirm, allTags }: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [newTagName, setNewTagName] = useState("");

  useEffect(() => {
    if (open) setSelected(new Set());
  }, [open]);

  const toggle = (name: string) => {
    const next = new Set(selected);
    if (next.has(name)) next.delete(name);
    else next.add(name);
    setSelected(next);
  };

  const handleConfirm = () => {
    onConfirm(Array.from(selected));
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif">选择标签</DialogTitle>
        </DialogHeader>

        <div className="flex flex-wrap gap-2 my-4">
          {allTags.map((tag) => (
            <Badge
              key={tag.name}
              variant={selected.has(tag.name) ? "default" : "outline"}
              className="cursor-pointer"
              style={
                selected.has(tag.name)
                  ? { backgroundColor: tag.color, borderColor: tag.color }
                  : { borderColor: tag.color, color: tag.color }
              }
              onClick={() => toggle(tag.name)}
            >
              {tag.name}
            </Badge>
          ))}
        </div>

        <div className="flex gap-2">
          <Input
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            placeholder="新建标签..."
            className="text-sm"
          />
          <Button
            variant="outline"
            size="sm"
            disabled={!newTagName.trim()}
            onClick={async () => {
              const name = newTagName.trim();
              if (!name) return;
              // 调用 API 创建标签
              await fetch("/api/tags", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name }),
              });
              setNewTagName("");
              // 刷新页面级标签列表需要由父组件处理，这里简单处理
              toggle(name);
            }}
          >
            添加
          </Button>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            取消
          </Button>
          <Button onClick={handleConfirm}>确认收藏</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

- [ ] **Step 4: 验证编译**

```bash
npx tsc --noEmit
```

- [ ] **Step 5: Commit**

```bash
git add components/
git commit -m "feat: add shared UI components (SearchInput, TagFilter, TagSelector)"
```

---

## Task 11: 资讯 UI 组件 — FeedItem, FeedList

**Files:**
- Create: `components/feed-item.tsx`, `components/feed-list.tsx`

- [ ] **Step 1: FeedItem — 创建 `components/feed-item.tsx`**

```tsx
"use client";

import { FeedItem as FeedItemType, Tag } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bookmark, BookmarkCheck, ExternalLink } from "lucide-react";
import { TagSelector } from "./tag-selector";
import { useState } from "react";

interface Props {
  item: FeedItemType;
  allTags: Tag[];
  isCollected: boolean;
  onCollect: (item: FeedItemType, tags: string[]) => void;
  onUncollect: (feedItemId: string) => void;
}

export function FeedItem({
  item,
  allTags,
  isCollected,
  onCollect,
  onUncollect,
}: Props) {
  const [showTagSelector, setShowTagSelector] = useState(false);

  return (
    <>
      <div className="py-3 px-1 group border-b border-stone-200 last:border-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-base font-medium leading-snug hover:text-stone-600 transition-colors"
            >
              {item.title}
              <ExternalLink className="inline-block ml-1 h-3 w-3 text-stone-400" />
            </a>
            {item.summary && (
              <p className="text-sm text-stone-500 mt-1 line-clamp-2">
                {item.summary}
              </p>
            )}
            <div className="flex items-center gap-2 mt-1.5">
              <span className="text-xs text-stone-400">{item.sourceName}</span>
              <span className="text-xs text-stone-300">·</span>
              <span className="text-xs text-stone-400">
                {new Date(item.publishedAt).toLocaleTimeString("zh-CN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                {item.lang === "zh" ? "中文" : "EN"}
              </Badge>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            className="shrink-0"
            onClick={() => {
              if (isCollected) {
                onUncollect(item.id);
              } else {
                setShowTagSelector(true);
              }
            }}
          >
            {isCollected ? (
              <BookmarkCheck className="h-4 w-4 text-stone-900" />
            ) : (
              <Bookmark className="h-4 w-4 text-stone-400 group-hover:text-stone-700" />
            )}
          </Button>
        </div>
      </div>

      <TagSelector
        open={showTagSelector}
        onClose={() => setShowTagSelector(false)}
        onConfirm={(tags) => onCollect(item, tags)}
        allTags={allTags}
      />
    </>
  );
}
```

- [ ] **Step 2: FeedList — 创建 `components/feed-list.tsx`**

```tsx
"use client";

import { FeedItem as FeedItemType, Tag } from "@/lib/types";
import { FeedItem as FeedItemComponent } from "./feed-item";

interface Props {
  items: FeedItemType[];
  allTags: Tag[];
  collectedIds: Set<string>;
  onCollect: (item: FeedItemType, tags: string[]) => void;
  onUncollect: (feedItemId: string) => void;
}

function groupByDate(items: FeedItemType[]): Map<string, FeedItemType[]> {
  const groups = new Map<string, FeedItemType[]>();
  for (const item of items) {
    const date = item.publishedAt.slice(0, 10);
    const list = groups.get(date) || [];
    list.push(item);
    groups.set(date, list);
  }
  return groups;
}

function formatDateLabel(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (dateStr === today.toISOString().slice(0, 10)) return "今天";
  if (dateStr === yesterday.toISOString().slice(0, 10)) return "昨天";

  return date.toLocaleDateString("zh-CN", {
    month: "long",
    day: "numeric",
    weekday: "long",
  });
}

export function FeedList({
  items,
  allTags,
  collectedIds,
  onCollect,
  onUncollect,
}: Props) {
  const groups = groupByDate(items);

  if (groups.size === 0) {
    return (
      <div className="text-center py-20 text-stone-400">
        <p className="text-lg">暂无资讯</p>
        <p className="text-sm mt-2">点击右上角刷新按钮获取最新内容</p>
      </div>
    );
  }

  return (
    <div>
      {Array.from(groups.entries()).map(([date, dateItems]) => (
        <div key={date} className="mb-8">
          <h3 className="font-serif text-sm font-bold text-stone-500 mb-3 sticky top-0 bg-stone-50 py-1">
            ● {formatDateLabel(date)} · {dateStr(date)}
          </h3>
          <div>
            {dateItems.map((item) => (
              <FeedItemComponent
                key={item.id}
                item={item}
                allTags={allTags}
                isCollected={collectedIds.has(item.id)}
                onCollect={onCollect}
                onUncollect={onUncollect}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function dateStr(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
}
```

- [ ] **Step 3: 验证编译**

```bash
npx tsc --noEmit
```

- [ ] **Step 4: Commit**

```bash
git add components/feed-item.tsx components/feed-list.tsx
git commit -m "feat: add FeedItem and FeedList components with date grouping"
```

---

## Task 12: InspirationCard 和 ScreenshotButton

**Files:**
- Create: `components/inspiration-card.tsx`, `components/screenshot-button.tsx`

- [ ] **Step 1: InspirationCard — 创建 `components/inspiration-card.tsx`**

```tsx
"use client";

import { Inspiration, Tag } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Pencil, Trash2, ExternalLink } from "lucide-react";
import { useState } from "react";

interface Props {
  inspiration: Inspiration;
  allTags: Tag[];
  onEdit: (id: string, tags: string[], note: string) => void;
  onDelete: (id: string) => void;
}

export function InspirationCard({
  inspiration,
  allTags,
  onEdit,
  onDelete,
}: Props) {
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [editTags, setEditTags] = useState<Set<string>>(
    new Set(inspiration.tags)
  );
  const [editNote, setEditNote] = useState(inspiration.note);

  const { feedItem } = inspiration;

  return (
    <>
      <div className="p-4 border border-stone-200 rounded-lg bg-white hover:border-stone-400 transition-colors">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <a
              href={feedItem.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium hover:text-stone-600"
            >
              ⭐ {feedItem.title}
              <ExternalLink className="inline-block ml-1 h-3 w-3 text-stone-400" />
            </a>

            <div className="text-xs text-stone-400 mt-1">
              {feedItem.sourceName} · 收藏于{" "}
              {new Date(inspiration.collectedAt).toLocaleDateString("zh-CN")}
            </div>

            {inspiration.note && (
              <p className="text-sm text-stone-600 mt-2 italic">
                {inspiration.note}
              </p>
            )}

            <div className="flex flex-wrap gap-1 mt-2">
              {inspiration.tags.map((t) => {
                const tag = allTags.find((tg) => tg.name === t);
                return (
                  <Badge
                    key={t}
                    variant="secondary"
                    className="text-xs"
                    style={
                      tag ? { borderColor: tag.color, color: tag.color } : {}
                    }
                  >
                    {t}
                  </Badge>
                );
              })}
            </div>
          </div>

          <div className="flex gap-1 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditTags(new Set(inspiration.tags));
                setEditNote(inspiration.note);
                setShowEdit(true);
              }}
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDelete(true)}
            >
              <Trash2 className="h-3.5 w-3.5 text-red-500" />
            </Button>
          </div>
        </div>
      </div>

      {/* 编辑弹窗 */}
      <Dialog open={showEdit} onOpenChange={setShowEdit}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">编辑收藏</DialogTitle>
          </DialogHeader>

          <div>
            <p className="text-sm text-stone-500 mb-3">标签</p>
            <div className="flex flex-wrap gap-2">
              {allTags.map((tag) => (
                <Badge
                  key={tag.name}
                  variant={editTags.has(tag.name) ? "default" : "outline"}
                  className="cursor-pointer"
                  style={
                    editTags.has(tag.name)
                      ? {
                          backgroundColor: tag.color,
                          borderColor: tag.color,
                        }
                      : { borderColor: tag.color, color: tag.color }
                  }
                  onClick={() => {
                    const next = new Set(editTags);
                    if (next.has(tag.name)) next.delete(tag.name);
                    else next.add(tag.name);
                    setEditTags(next);
                  }}
                >
                  {tag.name}
                </Badge>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <p className="text-sm text-stone-500 mb-1">备注</p>
            <Input
              value={editNote}
              onChange={(e) => setEditNote(e.target.value)}
              placeholder="添加备注..."
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEdit(false)}>
              取消
            </Button>
            <Button
              onClick={() => {
                onEdit(inspiration.id, Array.from(editTags), editNote);
                setShowEdit(false);
              }}
            >
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认弹窗 */}
      <Dialog open={showDelete} onOpenChange={setShowDelete}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-serif">确认删除</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-stone-500">
            确定要删除收藏「{feedItem.title.slice(0, 30)}...」吗？此操作不可撤销。
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDelete(false)}>
              取消
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                onDelete(inspiration.id);
                setShowDelete(false);
              }}
            >
              删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
```

- [ ] **Step 2: ScreenshotButton — 创建 `components/screenshot-button.tsx`**

```tsx
"use client";

import { Button } from "@/components/ui/button";
import { Camera } from "lucide-react";
import { useState } from "react";

export function ScreenshotButton() {
  const [loading, setLoading] = useState(false);

  const handleScreenshot = async () => {
    setLoading(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const element = document.getElementById("daily-content");
      if (!element) return;

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#fafaf9",
      });

      const today = new Date().toISOString().slice(0, 10);
      const link = document.createElement("a");
      link.download = `ai-daily-${today}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (err) {
      console.error("Screenshot failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleScreenshot}
      disabled={loading}
      className="font-serif"
    >
      <Camera className="h-4 w-4 mr-1.5" />
      {loading ? "导出中..." : "截图"}
    </Button>
  );
}
```

- [ ] **Step 3: 验证编译**

```bash
npx tsc --noEmit
```

- [ ] **Step 4: Commit**

```bash
git add components/inspiration-card.tsx components/screenshot-button.tsx
git commit -m "feat: add InspirationCard and ScreenshotButton components"
```

---

## Task 13: 根布局 + 导航 (app/layout.tsx)

**Files:**
- Modify: `app/layout.tsx`

- [ ] **Step 1: 编写根布局**

```tsx
import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "每日 AI 灵感日报",
  description: "聚合中英文 AI 资讯，沉淀灵感",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <nav className="border-b-2 border-stone-900 bg-white sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <Link href="/" className="text-xl font-bold font-serif tracking-wide">
              每日 AI 灵感日报
            </Link>
            <div className="flex gap-6 text-sm font-medium">
              <Link
                href="/"
                className="hover:text-stone-500 transition-colors"
              >
                日报
              </Link>
              <Link
                href="/feeds"
                className="hover:text-stone-500 transition-colors"
              >
                资讯流
              </Link>
              <Link
                href="/inspiration"
                className="hover:text-stone-500 transition-colors"
              >
                灵感库
              </Link>
            </div>
          </div>
        </nav>
        <div className="max-w-6xl mx-auto px-6 py-8">{children}</div>
      </body>
    </html>
  );
}
```

- [ ] **Step 2: 启动 dev server 确认导航**

```bash
npm run dev
```

打开 `http://localhost:3000`，确认顶部导航栏显示，三个链接均可点击。

- [ ] **Step 3: Commit**

```bash
git add app/layout.tsx
git commit -m "feat: add root layout with navigation and newspaper styling"
```

---

## Task 14: 今日日报页 (app/page.tsx)

**Files:**
- Create/Modify: `app/page.tsx`, `components/daily-header.tsx`

- [ ] **Step 1: DailyHeader — 创建 `components/daily-header.tsx`**

```tsx
import { ScreenshotButton } from "./screenshot-button";

interface Props {
  totalFeeds: number;
  totalInspirations: number;
}

export function DailyHeader({ totalFeeds, totalInspirations }: Props) {
  const today = new Date();
  const weekdays = [
    "星期日",
    "星期一",
    "星期二",
    "星期三",
    "星期四",
    "星期五",
    "星期六",
  ];

  return (
    <div className="mb-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold font-serif tracking-wider">
            每日 AI 灵感日报
          </h1>
          <p className="text-stone-500 mt-1 font-serif">
            {today.getFullYear()}年{today.getMonth() + 1}月{today.getDate()}日 ·{" "}
            {weekdays[today.getDay()]}
          </p>
        </div>
        <ScreenshotButton />
      </div>
      <div className="newspaper-divider" />
    </div>
  );
}
```

- [ ] **Step 2: 日报主页 — 替换 `app/page.tsx`**

```tsx
import { getFeeds, getInspirations, getTags } from "@/lib/storage";
import { shouldRefresh } from "@/lib/rss";
import { DailyHeader } from "@/components/daily-header";

export const dynamic = "force-dynamic";

export default async function DailyPage() {
  let feedsData = await getFeeds();

  // 首次访问或今天还没抓过 → 后台抓取
  if (shouldRefresh(feedsData)) {
    const { fetchAllFeeds } = await import("@/lib/rss");
    const result = await fetchAllFeeds();
    feedsData = await getFeeds();
  }

  const inspirationsData = await getInspirations();
  const today = new Date().toISOString().slice(0, 10);

  const todayItems = feedsData.items.filter((i) =>
    i.publishedAt.startsWith(today)
  );
  const todayInspirations = inspirationsData.items.filter((i) =>
    i.collectedAt.startsWith(today)
  );

  // 按发布时间倒序
  todayItems.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  const enItems = todayItems.filter((i) => i.lang === "en");
  const zhItems = todayItems.filter((i) => i.lang === "zh");

  return (
    <>
      <DailyHeader
        totalFeeds={todayItems.length}
        totalInspirations={todayInspirations.length}
      />

      <div id="daily-content">
        {/* 头条 + 今日收藏 双栏 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* 头条精选 */}
          {todayItems[0] && (
            <div className="md:col-span-2 border border-stone-300 p-6 rounded-lg bg-white">
              <p className="text-xs text-stone-400 uppercase tracking-widest mb-3">
                头条精选
              </p>
              <h2 className="text-2xl font-bold font-serif leading-snug mb-3">
                <a
                  href={todayItems[0].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-stone-600"
                >
                  {todayItems[0].title}
                </a>
              </h2>
              <p className="text-stone-600 leading-relaxed mb-4">
                {todayItems[0].summary}
              </p>
              <div className="flex items-center gap-3 text-sm text-stone-400">
                <span className="font-medium text-stone-700">
                  {todayItems[0].sourceName}
                </span>
                <span>
                  {new Date(todayItems[0].publishedAt).toLocaleTimeString(
                    "zh-CN",
                    { hour: "2-digit", minute: "2-digit" }
                  )}
                </span>
                <span className="text-xs bg-stone-100 px-2 py-0.5 rounded">
                  {todayItems[0].lang === "zh" ? "中文" : "EN"}
                </span>
              </div>
            </div>
          )}

          {/* 今日收藏 */}
          <div className="border border-stone-300 p-6 rounded-lg bg-white">
            <p className="text-xs text-stone-400 uppercase tracking-widest mb-3">
              今日收藏
            </p>
            {todayInspirations.length === 0 ? (
              <p className="text-sm text-stone-400 italic">
                今天还没有收藏
                <br />
                去资讯流逛逛吧 →
              </p>
            ) : (
              <ul className="space-y-3">
                {todayInspirations.map((insp) => (
                  <li key={insp.id} className="text-sm border-b border-stone-100 pb-2 last:border-0">
                    <a
                      href={insp.feedItem.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-stone-600 block"
                    >
                      {insp.feedItem.title}
                    </a>
                    <div className="flex gap-1 mt-1">
                      {insp.tags.map((t) => (
                        <span
                          key={t}
                          className="text-[10px] bg-stone-100 px-1.5 py-0.5 rounded"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* 今日资讯 — 报纸分栏 */}
        <div className="border-t-2 border-stone-900 pt-6">
          <h3 className="font-serif text-lg font-bold mb-4">今日资讯</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* 英文源 */}
            <div>
              <h4 className="font-serif text-sm font-bold text-stone-400 uppercase tracking-wider mb-4 pb-2 border-b border-stone-300">
                English Sources
              </h4>
              {enItems.length === 0 ? (
                <p className="text-sm text-stone-400">暂无内容</p>
              ) : (
                <div className="space-y-3">
                  {enItems.map((item) => (
                    <div
                      key={item.id}
                      className="border-b border-stone-100 pb-3 last:border-0"
                    >
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium hover:text-stone-600 leading-snug"
                      >
                        {item.title}
                      </a>
                      <div className="text-xs text-stone-400 mt-1">
                        {item.sourceName}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 中文源 */}
            <div>
              <h4 className="font-serif text-sm font-bold text-stone-400 uppercase tracking-wider mb-4 pb-2 border-b border-stone-300">
                中文源
              </h4>
              {zhItems.length === 0 ? (
                <p className="text-sm text-stone-400">暂无内容</p>
              ) : (
                <div className="space-y-3">
                  {zhItems.map((item) => (
                    <div
                      key={item.id}
                      className="border-b border-stone-100 pb-3 last:border-0"
                    >
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium hover:text-stone-600 leading-snug"
                      >
                        {item.title}
                      </a>
                      <div className="text-xs text-stone-400 mt-1">
                        {item.sourceName}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 页脚统计 */}
      <div className="newspaper-thin-divider" />
      <p className="text-center text-sm text-stone-400 font-serif">
        今日共收录 {todayItems.length} 条 AI 资讯 · {todayInspirations.length}{" "}
        条收藏
      </p>
    </>
  );
}
```

- [ ] **Step 3: 启动并验证**

```bash
npm run dev
```

打开 `http://localhost:3000`，预期：
- 顶部日期、标题、截图按钮显示正常
- 头条区显示最新一条资讯（如果有数据）
- 今日收藏区显示（初始为空）
- 中英文资讯分两栏展示
- 页脚统计行

- [ ] **Step 4: Commit**

```bash
git add app/page.tsx components/daily-header.tsx
git commit -m "feat: implement daily newspaper page with featured article and bilingual layout"
```

---

## Task 15: 资讯流页 (app/feeds/page.tsx)

**Files:**
- Create: `app/feeds/page.tsx`

- [ ] **Step 1: 编写资讯流页面**

```tsx
"use client";

import { useEffect, useState, useCallback } from "react";
import { FeedItem, Inspiration, Tag } from "@/lib/types";
import { SearchInput } from "@/components/search-input";
import { FeedList } from "@/components/feed-list";

export default function FeedsPage() {
  const [items, setItems] = useState<FeedItem[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [inspirations, setInspirations] = useState<Inspiration[]>([]);
  const [langFilter, setLangFilter] = useState<"all" | "zh" | "en">("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    const [feedsRes, tagsRes, inspRes] = await Promise.all([
      fetch("/api/feeds"),
      fetch("/api/tags"),
      fetch("/api/inspirations"),
    ]);
    const feedsData = await feedsRes.json();
    const tagsData = await tagsRes.json();
    const inspData = await inspRes.json();

    setItems(feedsData.items || []);
    setTags(tagsData || []);
    setInspirations(inspData.items || []);
    setLoading(false);
  }

  const collectedIds = new Set(inspirations.map((i) => i.feedItemId));

  const handleCollect = useCallback(
    async (item: FeedItem, selectedTags: string[]) => {
      const res = await fetch("/api/inspirations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          feedItemId: item.id,
          feedItem: item,
          tags: selectedTags,
          note: "",
        }),
      });
      if (res.ok) {
        const insp = await res.json();
        setInspirations((prev) => [...prev, insp]);
      }
    },
    []
  );

  const handleUncollect = useCallback(async (feedItemId: string) => {
    const insp = inspirations.find((i) => i.feedItemId === feedItemId);
    if (!insp) return;
    await fetch(`/api/inspirations/${insp.id}`, { method: "DELETE" });
    setInspirations((prev) => prev.filter((i) => i.feedItemId !== feedItemId));
  }, [inspirations]);

  const filtered = items.filter((i) => {
    if (langFilter !== "all" && i.lang !== langFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        i.title.toLowerCase().includes(q) ||
        i.summary.toLowerCase().includes(q) ||
        i.sourceName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold font-serif">资讯流</h1>
        <button
          onClick={async () => {
            await fetch("/api/feeds/refresh", { method: "POST" });
            await loadData();
          }}
          className="text-sm text-stone-500 hover:text-stone-700 underline font-serif"
        >
          刷新资讯
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex gap-2">
          {(["all", "zh", "en"] as const).map((opt) => (
            <button
              key={opt}
              onClick={() => setLangFilter(opt)}
              className={`px-3 py-1 text-sm border rounded font-serif transition-colors ${
                langFilter === opt
                  ? "bg-stone-900 text-white border-stone-900"
                  : "border-stone-300 text-stone-600 hover:border-stone-500"
              }`}
            >
              {opt === "all" ? "全部" : opt === "zh" ? "中文" : "English"}
            </button>
          ))}
        </div>
        <div className="flex-1">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="搜索标题、摘要、来源..."
          />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-stone-400 font-serif">
          加载中...
        </div>
      ) : (
        <FeedList
          items={filtered}
          allTags={tags}
          collectedIds={collectedIds}
          onCollect={handleCollect}
          onUncollect={handleUncollect}
        />
      )}
    </div>
  );
}
```

- [ ] **Step 2: 验证页面**

```bash
npm run dev
```

打开 `http://localhost:3000/feeds`，确认：
- 语言筛选按钮可用
- 搜索框可输入过滤
- 资讯按日期分组展示
- 收藏按钮弹出标签选择器
- 刷新按钮可触发 RSS 抓取

- [ ] **Step 3: Commit**

```bash
git add app/feeds/page.tsx
git commit -m "feat: implement feeds page with language filter, search, and collect"
```

---

## Task 16: 灵感库页 (app/inspiration/page.tsx)

**Files:**
- Create: `app/inspiration/page.tsx`

- [ ] **Step 1: 编写灵感库页面**

```tsx
"use client";

import { useEffect, useState, useCallback } from "react";
import { Inspiration, Tag } from "@/lib/types";
import { SearchInput } from "@/components/search-input";
import { TagFilter } from "@/components/tag-filter";
import { InspirationCard } from "@/components/inspiration-card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import Link from "next/link";

export default function InspirationPage() {
  const [inspirations, setInspirations] = useState<Inspiration[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [loading, setLoading] = useState(true);
  const [showNewTag, setShowNewTag] = useState(false);
  const [newTagName, setNewTagName] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    const [inspRes, tagsRes] = await Promise.all([
      fetch("/api/inspirations"),
      fetch("/api/tags"),
    ]);
    const inspData = await inspRes.json();
    const tagsData = await tagsRes.json();
    setInspirations(inspData.items || []);
    setTags(tagsData || []);
    setLoading(false);
  }

  const handleEdit = useCallback(
    async (id: string, newTags: string[], note: string) => {
      await fetch(`/api/inspirations/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tags: newTags, note }),
      });
      setInspirations((prev) =>
        prev.map((i) =>
          i.id === id ? { ...i, tags: newTags, note } : i
        )
      );
    },
    []
  );

  const handleDelete = useCallback(async (id: string) => {
    await fetch(`/api/inspirations/${id}`, { method: "DELETE" });
    setInspirations((prev) => prev.filter((i) => i.id !== id));
  }, []);

  // 筛选 + 搜索 + 排序
  let filtered = inspirations;
  if (selectedTag) {
    filtered = filtered.filter((i) => i.tags.includes(selectedTag));
  }
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (i) =>
        i.feedItem.title.toLowerCase().includes(q) ||
        i.feedItem.sourceName.toLowerCase().includes(q) ||
        i.note.toLowerCase().includes(q)
    );
  }
  filtered.sort((a, b) => {
    const diff =
      new Date(b.collectedAt).getTime() - new Date(a.collectedAt).getTime();
    return sort === "oldest" ? -diff : diff;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold font-serif">灵感库</h1>
        <div className="flex gap-3 items-center">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as "newest" | "oldest")}
            className="text-sm border border-stone-300 rounded px-2 py-1 bg-white font-serif"
          >
            <option value="newest">最新收藏</option>
            <option value="oldest">最早收藏</option>
          </select>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowNewTag(true)}
          >
            <Plus className="h-4 w-4 mr-1" />新建标签
          </Button>
        </div>
      </div>

      <div className="mb-4">
        <TagFilter
          tags={tags}
          selectedTag={selectedTag}
          onSelect={setSelectedTag}
        />
      </div>

      <div className="mb-6 max-w-md">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="搜索标题、来源、备注..."
        />
      </div>

      {loading ? (
        <div className="text-center py-20 text-stone-400 font-serif">
          加载中...
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-lg text-stone-400 font-serif">还没有收藏</p>
          <Link
            href="/feeds"
            className="text-sm text-stone-500 hover:text-stone-700 underline mt-2 inline-block"
          >
            去资讯流逛逛 →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((insp) => (
            <InspirationCard
              key={insp.id}
              inspiration={insp}
              allTags={tags}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <div className="text-center text-sm text-stone-400 mt-8 font-serif">
        共 {filtered.length} 条收藏
        {selectedTag && ` · 标签: ${selectedTag}`}
      </div>

      {/* 新建标签弹窗 */}
      <Dialog open={showNewTag} onOpenChange={setShowNewTag}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-serif">新建标签</DialogTitle>
          </DialogHeader>
          <Input
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            placeholder="标签名..."
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNewTag(false)}>
              取消
            </Button>
            <Button
              disabled={!newTagName.trim()}
              onClick={async () => {
                const name = newTagName.trim();
                if (!name) return;
                const res = await fetch("/api/tags", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ name }),
                });
                if (res.ok) {
                  setNewTagName("");
                  setShowNewTag(false);
                  // 刷新标签列表
                  const tagsRes = await fetch("/api/tags");
                  const tagsData = await tagsRes.json();
                  setTags(tagsData || []);
                }
              }}
            >
              创建
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
```

- [ ] **Step 2: 验证页面**

```bash
npm run dev
```

打开 `http://localhost:3000/inspiration`，确认：
- 标签筛选栏横向展示
- 搜索框可过滤
- 空状态引导文案
- "新建标签"按钮可用
- 排序下拉可用

需先在 `/feeds` 页收藏几条数据后，回 `/inspiration` 验证：
- 收藏卡片展示标题、标签、备注、来源
- 编辑按钮可修改标签和备注
- 删除按钮二次确认后删除

- [ ] **Step 3: Commit**

```bash
git add app/inspiration/page.tsx
git commit -m "feat: implement inspiration library page with tag filter, search, and edit/delete"
```

---

## Task 17: 最终样式打磨 + 全局验证

**Files:**
- Modify: `app/globals.css`, `app/layout.tsx`（微调）

- [ ] **Step 1: 添加报纸排版细节样式**

在 `app/globals.css` 的 `@layer components` 块末尾追加：

```css
  /* 报纸卡片悬停效果 */
  .feed-card {
    @apply transition-all duration-200;
  }
  .feed-card:hover {
    @apply bg-stone-50;
  }

  /* 截图区域优化 — 确保导出时背景正确 */
  #daily-content {
    @apply bg-stone-50;
  }

  /* 标题截断 */
  .line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  /* 选中文本颜色 */
  ::selection {
    @apply bg-stone-200 text-stone-900;
  }
```

- [ ] **Step 2: 全流程测试**

按以下路径完整走一遍：

1. **首次打开** → `http://localhost:3000`
   - 日报页自动触发 RSS 抓取（首次无缓存）
   - 等待几秒后刷新，应看到内容
   - 确认中英文分栏、头条区、页脚统计

2. **资讯流** → `/feeds`
   - 切换语言筛选
   - 输入关键词搜索
   - 点击收藏按钮 → 选择标签 → 确认
   - 确认已收藏条目图标变化
   - 点击"刷新资讯"按钮

3. **灵感库** → `/inspiration`
   - 按标签筛选
   - 搜索收藏
   - 编辑标签和备注
   - 删除一条收藏
   - 新建一个自定义标签

4. **回到日报** → `/`
   - 今日收藏区应显示刚才收藏的条目
   - 点击截图按钮 → 下载 PNG
   - 打开 PNG 确认内容完整

- [ ] **Step 3: 修复发现的问题**

逐一修复 Step 2 中发现的问题，直到全流程无报错、无 UI 错乱。

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: final polish — newspaper styles, selection, and hover effects"
```

---

## 附录

### 快捷启动命令

```bash
cd D:\code\ai-daily
npm run dev
```

浏览器打开 `http://localhost:3000`。

### 常用 npm 脚本

| 命令 | 用途 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本 |
| `npx tsc --noEmit` | 类型检查 |
| `npx shadcn-ui@latest add <name>` | 添加 shadcn 组件 |

### 数据文件位置

```
D:\code\ai-daily\data\
  ├── feeds.json        # 可通过文本编辑器手动编辑
  ├── inspirations.json
  └── tags.json
```

### 如果某个 RSS 源长期失效

编辑 `lib/feed-sources.ts`，将对应源的 `enabled` 设为 `false` 即可禁用，不影响其他源。

---

> **计划结束** — 共 17 个任务，按顺序执行。每个任务完成后 commit 一次，保持可回滚。
