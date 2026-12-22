import { Suspense } from "react";
import { AdminLogin } from "@/components/admin-login";
import { AdminDashboard } from "@/components/admin-dashboard";
import { isAdmin } from "@/lib/auth";

async function AdminGate() {
  return (await isAdmin()) ? <AdminDashboard /> : <AdminLogin />;
}

function AdminFallback() {
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-5 py-10">
      <p className="text-sm font-medium text-amber-700">朋友小商店</p>
      <h1 className="mt-2 text-3xl font-bold">管理后台</h1>
      <p className="mt-5 text-stone-500">正在加载…</p>
    </main>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminFallback />}>
      <AdminGate />
    </Suspense>
  );
}
