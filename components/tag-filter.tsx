"use client";

import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tag } from "@/lib/types";

interface Props {
  tags: Tag[];
  selectedTag: string | null;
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
