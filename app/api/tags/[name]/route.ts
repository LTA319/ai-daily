import { NextRequest, NextResponse } from "next/server";
import { getTags, saveTags } from "@/lib/storage";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { name: string } }
) {
  const name = decodeURIComponent(params.name);
  const data = await getTags();

  const tag = data.items.find((t) => t.name === name);
  if (!tag) {
    return NextResponse.json({ error: "标签不存在" }, { status: 404 });
  }
  if (tag.isPreset) {
    return NextResponse.json({ error: "预设标签不可删除" }, { status: 403 });
  }

  data.items = data.items.filter((t) => t.name !== name);
  await saveTags(data);

  return NextResponse.json({ success: true });
}
