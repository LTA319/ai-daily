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
              await fetch("/api/tags", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name }),
              });
              setNewTagName("");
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
