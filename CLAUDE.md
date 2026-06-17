# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

「每日 AI 灵感日报」— 本地运行的网页应用，自动抓取 10 个中英文 AI 资讯 RSS 源，以电子报纸排版展示，支持收藏+标签管理和截图导出。仅供个人使用，不发布上线。

## 常用命令

```bash
npm run dev          # 启动开发服务器 (localhost:3000)
npm run build        # 生产构建
npx tsc --noEmit     # TypeScript 类型检查
npx next lint        # ESLint 检查
```

## 技术栈

- **Next.js 14** App Router（`app/` 目录，Server Component 优先）
- **TypeScript** strict mode，路径别名 `@/*` → 项目根目录
- **Tailwind CSS 3.4** + **shadcn v4**（组件库在 `components/ui/`）
- **Noto Serif SC** 字体（Google Fonts），全文用 serif，报纸排版风格
- **数据存储**：`data/` 目录下的 JSON 文件（`feeds.json`, `inspirations.json`, `tags.json`），零数据库依赖，`.gitignore` 已排除

## 架构

### 三层结构

```
app/          # Next.js App Router — 页面 + API routes
  ├── page.tsx              # / (今日日报，Server Component)
  ├── feeds/page.tsx        # /feeds (资讯流，Client Component)
  ├── inspiration/page.tsx  # /inspiration (灵感库，Client Component)
  └── api/                  # RESTful API routes
        ├── tags/           # 标签 CRUD (预设标签不可删除)
        ├── feeds/          # 资讯列表 + refresh 触发 RSS 抓取
        └── inspirations/   # 收藏 CRUD (按 tag/search/sort 过滤)
lib/          # 核心业务逻辑（纯函数，无 UI 依赖）
  ├── types.ts              # 6 个接口: FeedItem, Inspiration, Tag + 3 个容器
  ├── storage.ts            # JSON 文件读写 + 4 个预设标签默认值
  ├── rss.ts                # RSS 抓取(10 源并行)、去重(SHA256 ID)、30 天清理
  └── feed-sources.ts       # 10 个资讯源配置(5 中 + 5 英)
components/   # React 组件
  ├── ui/                   # shadcn 基础组件(button, badge, dialog, input...)
  ├── daily-header.tsx      # 日报页头(日期+截图按钮)
  ├── screenshot-button.tsx # html2canvas 动态导入，截取 #daily-content 为 PNG
  ├── feed-item.tsx         # 单条资讯(标题、摘要、来源、收藏按钮、TagSelector 弹窗)
  ├── feed-list.tsx         # 按日期分组的资讯列表
  ├── inspiration-card.tsx  # 收藏卡片(标签展示、编辑/删除弹窗)
  ├── tag-filter.tsx        # 横向滚动标签筛选栏
  ├── tag-selector.tsx      # 收藏时的标签选择弹窗(含新建标签)
  └── search-input.tsx      # 搜索框
```

### 数据流

1. **首页 `/`** 是 Server Component — `page.tsx` 直接调 `getFeeds()` / `getInspirations()` 读 JSON，每次请求检查 `shouldRefresh()`，需要时触发 `fetchAllFeeds()`
2. **资讯流 `/feeds` 和灵感库 `/inspiration`** 是 Client Component — `useEffect` 调 API routes，客户端渲染交互
3. **RSS 抓取** — 首次页面访问或手动点刷新 → `POST /api/feeds/refresh` → `fetchAllFeeds()` 并行抓 10 个源，去重后写入 `feeds.json`
4. **收藏操作** — 客户端 `fetch()` 调 `/api/inspirations` CRUD，Inspiration 冗余存储完整 `feedItem` 对象，灵感库不用 join
5. **截图** — `html2canvas` 动态导入（SSR 兼容），抓取 `#daily-content` 元素，2x 缩放，PNG 下载

### 关键约束

- **页面是 Server Component**（无 `"use client"`），两个子页面是 Client Component（有交互）
- **RSS 容错**：单个源抓取失败不影响其他源和页面渲染
- **数据去重**：`SHA256(url|sourceName)` 前 12 位为唯一 ID
- **30 天自动清理**：`fetchAllFeeds()` 合并时过滤 30 天前的条目
- **预设标签**（选题/工具/案例/想法）在 `storage.ts` 中定义，`isPreset: true` 的标签 API 拒绝 DELETE
- **日报页** `export const dynamic = "force-dynamic"` 确保每次请求新鲜渲染
- **`data/` 目录** 运行时自动创建，首次读取时写入 fallback 默认值

### 样式约定

- 报纸风格：`font-serif` 全局，`stone` 色系，`border-t-2 border-stone-900` 粗分隔线，`border-t border-stone-300` 细分隔线
- 自定义 utility classes 在 `app/globals.css` 的 `@layer components` 中：`.newspaper-columns`, `.newspaper-divider`, `.newspaper-thin-divider`
- 中英文双栏用 `grid grid-cols-1 md:grid-cols-2 gap-8` 实现

### RSS 源配置

源列表在 `lib/feed-sources.ts`，每个源有 `enabled` 字段。已配置：
- 英文：Hacker News, ArXiv cs.AI, MIT Tech Review, VentureBeat, The Decoder
- 中文：机器之心, 少数派, 知乎日报, AI 工具箱, 稀土掘金

如某个源长期失效，将对应 `enabled` 设为 `false` 即可禁用。
