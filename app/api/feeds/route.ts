import { NextRequest, NextResponse } from "next/server";
import { getFeeds } from "@/lib/storage";

export async function GET(request: NextRequest) {
  const data = await getFeeds();
  const { searchParams } = new URL(request.url);
  const lang = searchParams.get("lang");
  const search = searchParams.get("search")?.toLowerCase();

  let items = data.items;

  if (lang === "zh" || lang === "en") {
    items = items.filter((i) => i.lang === lang);
  }

  if (search) {
    items = items.filter(
      (i) =>
        i.title.toLowerCase().includes(search) ||
        i.summary.toLowerCase().includes(search) ||
        i.sourceName.toLowerCase().includes(search)
    );
  }

  // 按发布时间倒序
  items.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  return NextResponse.json({
    lastFetchedAt: data.lastFetchedAt,
    items,
  });
}
