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
