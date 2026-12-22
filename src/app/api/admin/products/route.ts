import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { cleanText } from "@/lib/shop";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "未登录" }, { status: 401 });
  const { data, error } = await getSupabaseAdmin()
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: "商品读取失败" }, { status: 500 });
  return NextResponse.json(data?.map((product) => ({ ...product, price: Number(product.price) })) ?? []);
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "未登录" }, { status: 401 });
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const name = cleanText(body.name, "商品名称", 100);
    const description = typeof body.description === "string" ? body.description.trim().slice(0, 500) : "";
    const price = Number(body.price);
    if (!Number.isFinite(price) || price <= 0 || price > 999999.99) throw new Error("价格无效");
    const imageUrl = typeof body.imageUrl === "string" ? body.imageUrl.trim() : "";
    if (imageUrl && !/^https?:\/\//.test(imageUrl)) throw new Error("图片 URL 必须以 http 或 https 开头");

    const { error } = await getSupabaseAdmin().from("products").insert({
      name,
      description: description || null,
      price,
      image_url: imageUrl || null,
      active: true,
    });
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "新增商品失败" },
      { status: 400 },
    );
  }
}
