"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { CartItem, Product } from "@/lib/types";

const CART_KEY = "friend-shop-cart";

export function Shop({ products }: { products: Product[] }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(CART_KEY) ?? "[]") as CartItem[];
        setCart(Array.isArray(saved) ? saved : []);
      } catch {
        localStorage.removeItem(CART_KEY);
      }
    });
  }, []);

  function save(next: CartItem[]) {
    setCart(next);
    localStorage.setItem(CART_KEY, JSON.stringify(next));
  }

  function add(productId: string) {
    const quantity = quantities[productId] ?? 1;
    const existing = cart.find((item) => item.productId === productId);
    const next = existing
      ? cart.map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity + quantity } : item,
        )
      : [...cart, { productId, quantity }];
    save(next);
  }

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl pb-28">
      <header className="px-5 pb-7 pt-12 sm:px-8">
        <p className="text-sm font-medium text-amber-700">朋友专享</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">今天的小店好物</h1>
        <p className="mt-2 text-stone-500">挑选喜欢的商品，简单填写收货信息即可下单。</p>
      </header>

      <section className="grid grid-cols-1 gap-4 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-3">
        {products.map((product) => (
          <article key={product.id} className="overflow-hidden rounded-3xl bg-white shadow-sm">
            <div className="relative aspect-[4/3] bg-stone-100">
              {product.image_url ? (
                <Image
                  src={product.image_url}
                  alt={product.name}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-4xl text-stone-300">商品</div>
              )}
            </div>
            <div className="p-5">
              <h2 className="text-lg font-semibold">{product.name}</h2>
              {product.description && (
                <p className="mt-2 min-h-10 text-sm leading-5 text-stone-500">{product.description}</p>
              )}
              <div className="mt-5 flex items-center justify-between">
                <span className="text-xl font-bold text-amber-700">¥{product.price.toFixed(2)}</span>
                <div className="flex items-center rounded-full bg-stone-100 p-1">
                  <button
                    aria-label={`减少${product.name}数量`}
                    className="h-8 w-8 rounded-full"
                    onClick={() =>
                      setQuantities((current) => ({
                        ...current,
                        [product.id]: Math.max(1, (current[product.id] ?? 1) - 1),
                      }))
                    }
                  >
                    −
                  </button>
                  <span className="w-7 text-center text-sm">{quantities[product.id] ?? 1}</span>
                  <button
                    aria-label={`增加${product.name}数量`}
                    className="h-8 w-8 rounded-full"
                    onClick={() =>
                      setQuantities((current) => ({
                        ...current,
                        [product.id]: Math.min(99, (current[product.id] ?? 1) + 1),
                      }))
                    }
                  >
                    +
                  </button>
                </div>
              </div>
              <button
                onClick={() => add(product.id)}
                className="mt-4 w-full rounded-xl bg-stone-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-stone-700"
              >
                加入购物车
              </button>
            </div>
          </article>
        ))}
      </section>

      {products.length === 0 && (
        <div className="mx-5 rounded-3xl bg-white p-10 text-center text-stone-500">
          店主还没有上架商品，请稍后再来。
        </div>
      )}

      {itemCount > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-stone-200 bg-white/95 p-4 backdrop-blur">
          <Link
            href="/checkout"
            className="mx-auto flex max-w-2xl items-center justify-between rounded-2xl bg-amber-500 px-5 py-4 font-semibold text-stone-950"
          >
            <span>购物车 · {itemCount} 件</span>
            <span>去结算 →</span>
          </Link>
        </div>
      )}
    </main>
  );
}
