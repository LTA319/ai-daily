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
