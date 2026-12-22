import { NextResponse } from "next/server";
import { hasAccess } from "@/lib/auth";
import { listActiveProducts } from "@/lib/shop";

export async function GET() {
  if (!(await hasAccess())) return NextResponse.json({ error: "请先输入邀请码" }, { status: 401 });
  try {
    return NextResponse.json(await listActiveProducts());
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "商品读取失败" }, { status: 500 });
  }
}
