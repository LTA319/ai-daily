import { NextResponse } from "next/server";
import { fetchAllFeeds } from "@/lib/rss";

export async function POST() {
  try {
    const result = await fetchAllFeeds();
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: `抓取失败: ${(err as Error).message}` },
      { status: 500 }
    );
  }
}
