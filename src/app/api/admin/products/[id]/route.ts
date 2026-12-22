import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function PATCH(request: Request, context: RouteContext<"/api/admin/products/[id]">) {
  if (!(await isAdmin())) return NextResponse.json({ error: "未登录" }, { status: 401 });
  const { id } = await context.params;
  const body = (await request.json()) as { active?: unknown };
  if (typeof body.active !== "boolean") {
    return NextResponse.json({ error: "上下架状态无效" }, { status: 400 });
  }
  const { error } = await getSupabaseAdmin().from("products").update({ active: body.active }).eq("id", id);
  if (error) return NextResponse.json({ error: "商品更新失败" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
