import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "未登录" }, { status: 401 });
  const { data, error } = await getSupabaseAdmin()
    .from("orders")
    .select("id,order_no,buyer_name,phone,address,note,status,created_at,order_items(id,product_name,price,quantity)")
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: "订单读取失败" }, { status: 500 });
  return NextResponse.json(data?.map((order) => ({
    ...order,
    order_items: order.order_items.map((item) => ({ ...item, price: Number(item.price) })),
  })) ?? []);
}
