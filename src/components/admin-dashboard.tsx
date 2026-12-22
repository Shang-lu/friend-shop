"use client";

import { useCallback, useEffect, useState } from "react";
import type { Order, Product } from "@/lib/types";

export function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const [orderResponse, productResponse] = await Promise.all([
      fetch("/api/admin/orders"),
      fetch("/api/admin/products"),
    ]);
    if (!orderResponse.ok || !productResponse.ok) throw new Error("数据读取失败，请重新登录");
    setOrders((await orderResponse.json()) as Order[]);
    setProducts((await productResponse.json()) as Product[]);
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      load().catch((reason) => setError(reason instanceof Error ? reason.message : "加载失败"));
    });
  }, [load]);

  async function patch(url: string, body: object) {
    const response = await fetch(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      const result = (await response.json()) as { error?: string };
      throw new Error(result.error ?? "操作失败");
    }
    await load();
  }

  async function addProduct(formData: FormData) {
    setError("");
    try {
      const response = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          description: formData.get("description"),
          price: Number(formData.get("price")),
          imageUrl: formData.get("imageUrl"),
          active: true,
        }),
      });
      if (!response.ok) {
        const result = (await response.json()) as { error?: string };
        throw new Error(result.error ?? "新增失败");
      }
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "新增失败");
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-5 py-10">
      <p className="text-sm font-medium text-amber-700">朋友小商店</p>
      <h1 className="mt-2 text-3xl font-bold">管理后台</h1>
      {error && <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <section>
          <h2 className="text-xl font-bold">订单 · {orders.length}</h2>
          <div className="mt-4 space-y-4">
            {orders.map((order) => (
              <article key={order.id} className="rounded-3xl bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-sm font-bold">{order.order_no}</p>
                    <p className="mt-1 text-xs text-stone-400">{new Date(order.created_at).toLocaleString("zh-CN")}</p>
                  </div>
                  <select
                    value={order.status}
                    onChange={(event) =>
                      patch(`/api/admin/orders/${order.id}`, { status: event.target.value }).catch((reason) =>
                        setError(reason instanceof Error ? reason.message : "更新失败"),
                      )
                    }
                    className="rounded-lg border border-stone-200 px-3 py-2 text-sm"
                  >
                    <option>待处理</option><option>已发货</option><option>已完成</option>
                  </select>
                </div>
                <div className="mt-4 grid gap-3 border-y border-stone-100 py-4 text-sm sm:grid-cols-2">
                  <p><span className="text-stone-400">姓名：</span>{order.buyer_name}</p>
                  <p><span className="text-stone-400">电话：</span>{order.phone}</p>
                  <p className="sm:col-span-2"><span className="text-stone-400">地址：</span>{order.address}</p>
                  {order.note && <p className="sm:col-span-2"><span className="text-stone-400">备注：</span>{order.note}</p>}
                </div>
                <div className="mt-4 space-y-2 text-sm">
                  {order.order_items.map((item) => (
                    <div key={item.id} className="flex justify-between gap-3">
                      <span>{item.product_name} × {item.quantity}</span>
                      <span>¥{(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </article>
            ))}
            {orders.length === 0 && <p className="rounded-3xl bg-white p-8 text-center text-stone-500">还没有订单。</p>}
          </div>
        </section>

        <aside className="space-y-8">
          <section className="rounded-3xl bg-white p-5">
            <h2 className="text-lg font-bold">新增商品</h2>
            <form action={addProduct} className="mt-4 space-y-3">
              <input name="name" required maxLength={100} placeholder="商品名称" className="w-full rounded-xl border border-stone-200 px-3 py-2" />
              <textarea name="description" maxLength={500} placeholder="商品描述" rows={3} className="w-full rounded-xl border border-stone-200 px-3 py-2" />
              <input name="price" required type="number" min="0.01" step="0.01" placeholder="价格" className="w-full rounded-xl border border-stone-200 px-3 py-2" />
              <input name="imageUrl" type="url" maxLength={2000} placeholder="图片 URL（选填）" className="w-full rounded-xl border border-stone-200 px-3 py-2" />
              <button className="w-full rounded-xl bg-stone-900 px-4 py-3 font-medium text-white">新增并上架</button>
            </form>
          </section>

          <section className="rounded-3xl bg-white p-5">
            <h2 className="text-lg font-bold">商品管理</h2>
            <div className="mt-4 space-y-3">
              {products.map((product) => (
                <div key={product.id} className="flex items-center justify-between gap-3 rounded-xl bg-stone-50 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{product.name}</p>
                    <p className="mt-1 text-xs text-stone-500">¥{product.price.toFixed(2)}</p>
                  </div>
                  <button
                    onClick={() =>
                      patch(`/api/admin/products/${product.id}`, { active: !product.active }).catch((reason) =>
                        setError(reason instanceof Error ? reason.message : "更新失败"),
                      )
                    }
                    className={`rounded-lg px-3 py-2 text-xs font-medium ${product.active ? "bg-green-100 text-green-800" : "bg-stone-200 text-stone-600"}`}
                  >
                    {product.active ? "已上架" : "已下架"}
                  </button>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
