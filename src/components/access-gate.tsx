"use client";

import { useState } from "react";

export function AccessGate() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(formData: FormData) {
    setPending(true);
    setError("");
    const response = await fetch("/api/access", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: formData.get("code") }),
    });
    if (response.ok) {
      window.location.reload();
      return;
    }
    const result = (await response.json()) as { error?: string };
    setError(result.error ?? "邀请码无效");
    setPending(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-5">
      <form action={submit} className="w-full max-w-sm rounded-3xl bg-white p-7 shadow-sm">
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-2xl">
          ✦
        </div>
        <h1 className="text-2xl font-bold">朋友小商店</h1>
        <p className="mt-2 text-sm leading-6 text-stone-500">这是朋友间的小店，请输入店主给你的邀请码。</p>
        <label className="mt-6 block text-sm font-medium">
          邀请码
          <input
            name="code"
            required
            autoComplete="off"
            className="mt-2 w-full rounded-xl border border-stone-200 px-4 py-3 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
            placeholder="请输入邀请码"
          />
        </label>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        <button
          disabled={pending}
          className="mt-5 w-full rounded-xl bg-stone-900 px-4 py-3 font-medium text-white disabled:opacity-60"
        >
          {pending ? "验证中…" : "进入小店"}
        </button>
      </form>
    </main>
  );
}
