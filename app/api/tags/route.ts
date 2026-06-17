import { NextRequest, NextResponse } from "next/server";
import { getTags, saveTags } from "@/lib/storage";
import { Tag } from "@/lib/types";

export async function GET() {
  const data = await getTags();
  return NextResponse.json(data.items);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { name, color } = body;

  if (!name || typeof name !== "string" || name.trim().length === 0) {
    return NextResponse.json({ error: "标签名不能为空" }, { status: 400 });
  }

  const data = await getTags();
  const existing = data.items.find((t) => t.name === name.trim());
  if (existing) {
    return NextResponse.json({ error: "标签已存在" }, { status: 409 });
  }

  const newTag: Tag = {
    name: name.trim(),
    color: color || "#6B7280",
    isPreset: false,
  };

  data.items.push(newTag);
  await saveTags(data);

  return NextResponse.json(newTag, { status: 201 });
}
