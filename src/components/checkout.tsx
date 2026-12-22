"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { CartItem, Product } from "@/lib/types";

const CART_KEY = "friend-shop-cart";

export function Checkout() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [orderNo, setOrderNo] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const saved = JSON.parse(localStorage.getItem(CART_KEY) ?? "[]") as CartItem[];
        setCart(Array.isArray(saved) ? saved : []);
        const response = await fetch("/api/products");
        const result = (await response.json()) as Product[] & { error?: string };
        if (!response.ok) throw new Error(result.error ?? "商品读取失败");
        setProducts(result);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "页面加载失败");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  const lines = cart.flatMap((item) => {
    const product = products.find((candidate) => candidate.id === item.productId);
    return product ? [{ ...product, quantity: item.quantity }] : [];
  });
  const total = lines.reduce((sum, item) => sum + item.price * item.quantity, 0);

  async function submit(formData: FormData) {
    setPending(true);
    setError("");
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        buyerName: formData.get("buyerName"),
        phone: formData.get("phone"),
        address: formData.get("address"),
        note: formData.get("note"),
        cart,
      }),
    });
    const result = (await response.json()) as { error?: string; orderNo?: string };
    if (!response.ok || !result.orderNo) {
      setError(result.error ?? "下单失败");
      setPending(false);
      return;
    }
    localStorage.removeItem(CART_KEY);
    setOrderNo(result.orderNo);
  }

  if (orderNo) {
    return (
      <main className="flex min-h-screen items-center justify-center px-5">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-700">
            ✓
          </div>
          <h1 className="mt-5 text-2xl font-bold">下单成功</h1>
          <p className="mt-3 text-stone-500">订单号</p>
          <p className="mt-1 font-mono text-lg font-semibold">{orderNo}</p>
          <p className="mt-4 text-sm leading-6 text-stone-500">店主已经收到订单通知，会尽快与你联系。</p>
          <Link href="/" className="mt-7 block rounded-xl bg-stone-900 px-4 py-3 font-medium text-white">
            返回小店
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-2xl px-5 py-8">
      <Link href="/" className="text-sm font-medium text-stone-600">← 继续购物</Link>
      <h1 className="mt-6 text-3xl font-bold">确认订单</h1>
      {loading ? (
        <p className="mt-8 text-stone-500">正在读取购物车…</p>
      ) : lines.length === 0 ? (
        <div className="mt-8 rounded-3xl bg-white p-8 text-center">
          <p className="text-stone-500">购物车里还没有商品。</p>
          <Link href="/" className="mt-5 inline-block rounded-xl bg-stone-900 px-6 py-3 text-white">去挑选商品</Link>
        </div>
      ) : (
        <form action={submit} className="mt-6 space-y-6">
          <section className="rounded-3xl bg-white p-5">
            {lines.map((item) => (
              <div key={item.id} className="flex items-center justify-between border-b border-stone-100 py-3 last:border-0">
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="mt-1 text-sm text-stone-500">¥{item.price.toFixed(2)} × {item.quantity}</p>
                </div>
                <span className="font-semibold">¥{(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div className="mt-3 flex justify-between text-lg font-bold">
              <span>合计</span><span className="text-amber-700">¥{total.toFixed(2)}</span>
            </div>
            <p className="mt-2 text-xs text-stone-400">最终价格将在提交时由服务器重新核对。</p>
          </section>

          <section className="space-y-4 rounded-3xl bg-white p-5">
            <Field label="收件人姓名" name="buyerName" required maxLength={50} />
            <Field label="联系电话" name="phone" required maxLength={30} inputMode="tel" />
            <label className="block text-sm font-medium">
              邮寄地址
              <textarea
                name="address"
                required
                maxLength={300}
                rows={3}
                className="mt-2 w-full rounded-xl border border-stone-200 px-4 py-3 outline-none focus:border-amber-500"
                placeholder="省市区、街道、门牌号"
              />
            </label>
            <label className="block text-sm font-medium">
              备注（选填）
              <textarea name="note" maxLength={300} rows={2} className="mt-2 w-full rounded-xl border border-stone-200 px-4 py-3 outline-none focus:border-amber-500" />
            </label>
          </section>
          {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button disabled={pending} className="w-full rounded-2xl bg-stone-900 px-5 py-4 font-semibold text-white disabled:opacity-60">
            {pending ? "正在提交…" : `提交订单 · ¥${total.toFixed(2)}`}
          </button>
        </form>
      )}
    </main>
  );
}

function Field({
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input
        {...props}
        className="mt-2 w-full rounded-xl border border-stone-200 px-4 py-3 outline-none focus:border-amber-500"
      />
    </label>
  );
}
