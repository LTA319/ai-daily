import { NextRequest, NextResponse } from "next/server";
import { getInspirations, saveInspirations } from "@/lib/storage";

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const data = await getInspirations();
  const index = data.items.findIndex((i) => i.id === params.id);

  if (index === -1) {
    return NextResponse.json({ error: "收藏不存在" }, { status: 404 });
  }

  const body = await request.json();
  const { tags, note } = body;

  if (tags !== undefined) data.items[index].tags = tags;
  if (note !== undefined) data.items[index].note = note;

  await saveInspirations(data);
  return NextResponse.json(data.items[index]);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const data = await getInspirations();
  const index = data.items.findIndex((i) => i.id === params.id);

  if (index === -1) {
    return NextResponse.json({ error: "收藏不存在" }, { status: 404 });
  }

  data.items.splice(index, 1);
  await saveInspirations(data);

  return NextResponse.json({ success: true });
}
