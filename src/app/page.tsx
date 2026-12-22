import { Suspense } from "react";
import { Shop } from "@/components/shop";
import { AccessGate } from "@/components/access-gate";
import { hasAccess } from "@/lib/auth";
import { listActiveProducts } from "@/lib/shop";

async function ShopGate() {
  if (!(await hasAccess())) {
    return <AccessGate />;
  }

  const products = await listActiveProducts();
  return <Shop products={products} />;
}

function ShopFallback() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-5 pt-12 sm:px-8">
      <p className="text-sm font-medium text-amber-700">朋友专享</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">今天的小店好物</h1>
      <p className="mt-2 text-stone-500">正在准备小店…</p>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<ShopFallback />}>
      <ShopGate />
    </Suspense>
  );
}
