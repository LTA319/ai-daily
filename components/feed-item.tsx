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
