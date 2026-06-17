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
      <div className="p-4 rounded-lg backdrop-blur-md border-2 border-white/30 shadow-[0_8px_32px_rgba(34,211,238,0.08),inset_0_1px_1px_rgba(255,255,255,0.4)] bg-gradient-to-br from-cyan-50/40 via-emerald-50/30 to-violet-50/40 hover:shadow-[0_12px_40px_rgba(34,211,238,0.15),inset_0_1px_1px_rgba(255,255,255,0.5)] hover:from-cyan-50/60 hover:via-emerald-50/50 hover:to-violet-50/60 hover:border-white/50 transition-all duration-500">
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
