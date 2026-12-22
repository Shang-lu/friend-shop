import "server-only";
import type { OrderItem } from "@/lib/types";

export async function sendOrderNotification(input: {
  orderNo: string;
  buyerName: string;
  address: string;
  items: OrderItem[];
}) {
  const sendKey = process.env.SERVERCHAN_SENDKEY;
  if (!sendKey) throw new Error("缺少环境变量：SERVERCHAN_SENDKEY");

  const items = input.items
    .map((item) => `- ${item.product_name} × ${item.quantity}`)
    .join("\n");
  const body = new URLSearchParams({
    title: `新订单 ${input.orderNo}`,
    desp: [
      `**订单号：** ${input.orderNo}`,
      `**姓名：** ${input.buyerName}`,
      "",
      "**商品：**",
      items,
      "",
      `**地址：** ${input.address}`,
    ].join("\n"),
  });

  const response = await fetch(`https://sctapi.ftqq.com/${encodeURIComponent(sendKey)}.send`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Server酱请求失败：${response.status}`);
  }
  const result = (await response.json()) as { code?: number; message?: string };
  if (result.code !== 0) {
    throw new Error(`Server酱推送失败：${result.message ?? "未知错误"}`);
  }
}
