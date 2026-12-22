import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

const statuses = new Set(["待处理", "已发货", "已完成"]);

export async function PATCH(request: Request, context: RouteContext<"/api/admin/orders/[id]">) {
  if (!(await isAdmin())) return NextResponse.json({ error: "未登录" }, { status: 401 });
  const { id } = await context.params;
  const body = (await request.json()) as { status?: unknown };
  if (typeof body.status !== "string" || !statuses.has(body.status)) {
    return NextResponse.json({ error: "订单状态无效" }, { status: 400 });
  }
  const { error } = await getSupabaseAdmin().from("orders").update({ status: body.status }).eq("id", id);
  if (error) return NextResponse.json({ error: "状态更新失败" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
