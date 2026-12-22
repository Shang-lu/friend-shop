import { Suspense } from "react";
import { AccessGate } from "@/components/access-gate";
import { Checkout } from "@/components/checkout";
import { hasAccess } from "@/lib/auth";

async function CheckoutGate() {
  if (!(await hasAccess())) return <AccessGate />;
  return <Checkout />;
}

function CheckoutFallback() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-2xl px-5 py-8">
      <h1 className="text-3xl font-bold">确认订单</h1>
      <p className="mt-8 text-stone-500">正在读取购物车…</p>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutFallback />}>
      <CheckoutGate />
    </Suspense>
  );
}
