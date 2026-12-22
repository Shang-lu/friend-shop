import "server-only";
import type { CartItem, Product } from "@/lib/types";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function listActiveProducts(): Promise<Product[]> {
  const { data, error } = await getSupabaseAdmin()
    .from("products")
    .select("id,name,description,price,image_url,active,created_at")
    .eq("active", true)
    .order("created_at", { ascending: true });

  if (error) throw new Error(`读取商品失败：${error.message}`);
  return (data ?? []).map((product) => ({ ...product, price: Number(product.price) }));
}

export function validateCart(value: unknown): CartItem[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > 50) {
    throw new Error("购物车不能为空");
  }

  const seen = new Set<string>();
  return value.map((item) => {
    if (!item || typeof item !== "object") throw new Error("购物车格式错误");
    const { productId, quantity } = item as Record<string, unknown>;
    if (typeof productId !== "string" || !/^[0-9a-f-]{36}$/i.test(productId)) {
      throw new Error("商品编号无效");
    }
    if (!Number.isInteger(quantity) || Number(quantity) < 1 || Number(quantity) > 99) {
      throw new Error("商品数量必须在 1 到 99 之间");
    }
    if (seen.has(productId)) throw new Error("购物车商品重复");
    seen.add(productId);
    return { productId, quantity: Number(quantity) };
  });
}

export function cleanText(value: unknown, label: string, maxLength: number) {
  if (typeof value !== "string") throw new Error(`${label}不能为空`);
  const text = value.trim();
  if (!text || text.length > maxLength) throw new Error(`${label}格式不正确`);
  return text;
}
