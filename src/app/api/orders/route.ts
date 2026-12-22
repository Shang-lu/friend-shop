import { NextResponse } from "next/server";
import { hasAccess } from "@/lib/auth";
import { sendOrderNotification } from "@/lib/serverchan";
import { cleanText, validateCart } from "@/lib/shop";
import { getSupabaseAdmin } from "@/lib/supabase";
import type { OrderItem } from "@/lib/types";

export async function POST(request: Request) {
  if (!(await hasAccess())) return NextResponse.json({ error: "请先输入邀请码" }, { status: 401 });
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const cart = validateCart(body.cart);
    const buyerName = cleanText(body.buyerName, "姓名", 50);
    const phone = cleanText(body.phone, "电话", 30);
    const address = cleanText(body.address, "地址", 300);
    const note = typeof body.note === "string" ? body.note.trim().slice(0, 300) : "";
    if (!/^[+0-9() -]{6,30}$/.test(phone)) throw new Error("电话格式不正确");

    const { data, error } = await getSupabaseAdmin().rpc("create_shop_order", {
      p_buyer_name: buyerName,
      p_phone: phone,
      p_address: address,
      p_note: note || null,
      p_items: cart.map((item) => ({ product_id: item.productId, quantity: item.quantity })),
    });
    if (error) throw new Error(error.message);
    const order = Array.isArray(data) ? data[0] : data;
    if (!order?.order_no || !Array.isArray(order.items)) throw new Error("订单结果异常");

    try {
      await sendOrderNotification({
        orderNo: order.order_no,
        buyerName,
        address,
        items: order.items as OrderItem[],
      });
    } catch (notificationError) {
      console.error("订单已创建，但微信通知失败", notificationError);
    }

    return NextResponse.json({ orderNo: order.order_no }, { status: 201 });
  } catch (error) {
    console.error("创建订单失败", error);
    const message = error instanceof Error ? error.message : "下单失败";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
