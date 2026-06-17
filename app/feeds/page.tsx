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
