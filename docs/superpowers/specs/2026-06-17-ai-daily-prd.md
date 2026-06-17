# 每日 AI 灵感日报 — 产品需求文档

**版本**: v1.0  
**日期**: 2026-06-17  
**作者**: 本地项目，暂不发布上线

---

## 1. 产品概述

### 1.1 定位

"每日 AI 灵感日报"是一个本地运行的网页应用，自动聚合多个免费公开的 AI 资讯源（RSS），以排版讲究的电子报纸形式展示当天内容，支持一键收藏和标签管理。

### 1.2 目标用户

开发者本人（个人使用，本地运行）。

### 1.3 核心价值

- **信息聚合**：一站浏览中英文 AI 资讯，不用逐个打开网站
- **灵感沉淀**：看到有价值的内容立刻收藏、打标签，形成可搜索的灵感库
- **日报仪式感**：当天内容排成漂亮的报纸卡片，适合截图分享

---

## 2. 技术选型

| 层面 | 选择 | 理由 |
|------|------|------|
| 框架 | Next.js App Router | 页面 + API 一体，无需独立后端 |
| 样式 | Tailwind CSS + shadcn/ui | 排版控制精细，组件质量高 |
| 存储 | JSON 文件（`data/` 目录） | 零依赖，数据量小，手动可编辑 |
| 截图 | html2canvas | 日报卡片一键导出 PNG |
| 运行方式 | `npm run dev` 本地开发服务器 |

---

## 3. 资讯源配置

### 3.1 英文源（5 个）

| 名称 | RSS URL | 语言 |
|------|---------|------|
| Hacker News | `https://hnrss.org/frontpage?points=50` | en |
| ArXiv cs.AI | `https://rss.arxiv.org/rss/cs.AI` | en |
| MIT Tech Review — AI | `https://www.technologyreview.com/topic/artificial-intelligence/feed/` | en |
| VentureBeat AI | `https://venturebeat.com/category/ai/feed/` | en |
| The Decoder | `https://the-decoder.com/feed/` | en |

### 3.2 中文源（5 个）

| 名称 | RSS URL | 语言 |
|------|---------|------|
| 机器之心 | `https://www.jiqizhixin.com/rss` | zh |
| 少数派 | `https://sspai.com/feed` | zh |
| 知乎日报 — AI | `https://www.zhihu.com/rss/19550235` | zh |
| AI 工具箱 | `https://ai-bot.cn/feed/` | zh |
| 稀土掘金 — AI | `https://juejin.cn/tag/人工智能/rss` | zh |

### 3.3 抓取策略

- **触发时机**：应用启动时自动抓取一次
- **缓存**：当天内多次请求使用缓存，不重复抓取
- **去重**：同一 URL + 来源名生成 SHA256 前 12 位作为唯一 ID
- **清理**：保留最近 30 天缓存，更早的自动移除
- **容错**：单个源抓取失败不影响其他源和页面展示

---

## 4. 页面设计

### 4.1 今日日报（`/`）

首页，报纸头版风格排版。

**布局**：
- 顶部：日报标题 + 日期（含中文星期）
- 头条精选区（左）：当天最新一条资讯的大卡片，含标题、摘要、来源、时间
- 今日收藏区（右）：今天新增的收藏条目
- 资讯区分栏：英文源在左，中文源在右，各自按时间排列
- 页脚：统计行 — "今日共收录 N 条AI资讯 · M 条收藏"
- 右上角截图按钮，点击导出整页为 PNG

**视觉风格**：
- Serif 字体做标题，正文用等宽或无衬线
- 细线分隔，大量留白
- 报纸式多栏布局

### 4.2 资讯流（`/feeds`）

全部资讯浏览，支持筛选和搜索。

**功能**：
- 按日期分组（今天、昨天、……），时间倒序
- 语言筛选：`全部` | `中文` | `英文`
- 关键词搜索：实时过滤标题和摘要
- 每条资讯显示：标题（可点击跳原文）、摘要（截断 200 字）、来源、时间
- 收藏按钮：点击弹出标签选择框（预设 + 自定义可选），确认后加入灵感库
- 已收藏条目显示不同状态，再次点击可取消
- 无限滚动加载更早日期

### 4.3 灵感库（`/inspiration`）

所有收藏的管理页面。

**功能**：
- 标签筛选栏：横向滚动，`全部` + 所有标签，选中高亮
- 关键词搜索：匹配标题、来源名、备注
- 每条收藏显示：标题（点击跳原文）、来源、收藏日期、标签、备注
- 编辑按钮：修改标签和备注
- 删除按钮：二次确认后删除
- 排序：`最新收藏` | `最早收藏`
- 空状态引导："还没有收藏，去资讯流逛逛 →"

---

## 5. 数据模型

### 5.1 类型定义

```typescript
interface FeedItem {
  id: string;
  title: string;
  summary: string;
  url: string;
  sourceName: string;
  sourceUrl: string;
  lang: 'zh' | 'en';
  publishedAt: string;   // ISO
  fetchedAt: string;     // ISO
}

interface Inspiration {
  id: string;
  feedItemId: string;
  feedItem: FeedItem;     // 冗余存储
  tags: string[];
  note: string;
  collectedAt: string;    // ISO
}

interface Tag {
  name: string;
  color: string;
  isPreset: boolean;
}
```

### 5.2 JSON 文件

`data/feeds.json` — 资讯缓存  
`data/inspirations.json` — 收藏数据  
`data/tags.json` — 标签定义（含 4 个预设标签）

---

## 6. API 路由

| 方法 | 路由 | 说明 |
|------|------|------|
| `GET` | `/api/feeds` | 获取资讯列表 `?lang=&page=&search=` |
| `POST` | `/api/feeds/refresh` | 触发 RSS 抓取 |
| `GET` | `/api/inspirations` | 获取收藏列表 `?tag=&search=&sort=` |
| `POST` | `/api/inspirations` | 新增收藏 `{feedItemId, tags, note}` |
| `PUT` | `/api/inspirations/[id]` | 修改收藏 |
| `DELETE` | `/api/inspirations/[id]` | 删除收藏 |
| `GET` | `/api/tags` | 获取所有标签 |
| `POST` | `/api/tags` | 新建自定义标签 |
| `DELETE` | `/api/tags/[name]` | 删除标签（预设标签不可删） |

---

## 7. 非功能性要求

- **响应速度**：本地 JSON 读写，API 响应 < 100ms
- **RSS 抓取**：并行抓取 10 个源，总耗时 < 15s
- **截图质量**：PNG 导出宽度 1200px，适配社交分享
- **浏览器**：Chrome / Edge 最新版，无需兼容 IE
- **数据安全**：所有数据本地存储，不上传任何内容到外部服务器

---

## 8. 项目结构

```
ai-daily/
├── app/
│   ├── layout.tsx
│   ├── page.tsx              # 今日日报
│   ├── feeds/
│   │   └── page.tsx          # 资讯流
│   ├── inspiration/
│   │   └── page.tsx          # 灵感库
│   └── api/
│       ├── feeds/
│       │   ├── route.ts      # GET /api/feeds
│       │   └── refresh/
│       │       └── route.ts  # POST /api/feeds/refresh
│       ├── inspirations/
│       │   ├── route.ts      # GET/POST /api/inspirations
│       │   └── [id]/
│       │       └── route.ts  # PUT/DELETE /api/inspirations/[id]
│       └── tags/
│           ├── route.ts      # GET/POST /api/tags
│           └── [name]/
│               └── route.ts  # DELETE /api/tags/[name]
├── components/
│   ├── daily-header.tsx
│   ├── daily-card.tsx
│   ├── feed-list.tsx
│   ├── feed-item.tsx
│   ├── inspiration-card.tsx
│   ├── tag-filter.tsx
│   ├── tag-selector.tsx
│   ├── search-input.tsx
│   └── screenshot-button.tsx
├── lib/
│   ├── rss.ts               # RSS 抓取与解析
│   ├── storage.ts            # JSON 文件读写
│   ├── feed-sources.ts       # 资讯源配置
│   └── types.ts              # 类型定义
├── data/                     # 运行时 JSON 数据文件
│   ├── feeds.json
│   ├── inspirations.json
│   └── tags.json
├── public/
├── package.json
├── tailwind.config.ts
├── next.config.ts
└── tsconfig.json
```
