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
