"use client";

import { useState } from "react";

export function AdminLogin() {
  const [error, setError] = useState("");
  async function submit(formData: FormData) {
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: formData.get("password") }),
    });
    if (response.ok) {
      window.location.reload();
      return;
    }
    const result = (await response.json()) as { error?: string };
    setError(result.error ?? "登录失败");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-5">
      <form action={submit} className="w-full max-w-sm rounded-3xl bg-white p-7 shadow-sm">
        <p className="text-sm font-medium text-amber-700">仅店主使用</p>
        <h1 className="mt-2 text-2xl font-bold">管理后台</h1>
        <input
          name="password"
          type="password"
          required
          placeholder="管理密码"
          className="mt-6 w-full rounded-xl border border-stone-200 px-4 py-3 outline-none focus:border-amber-500"
        />
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        <button className="mt-5 w-full rounded-xl bg-stone-900 px-4 py-3 font-medium text-white">登录</button>
      </form>
    </main>
  );
}
