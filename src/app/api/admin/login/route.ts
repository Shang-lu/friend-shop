import { NextResponse } from "next/server";
import { loginAdmin } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { password?: unknown };
    if (typeof body.password !== "string" || !(await loginAdmin(body.password))) {
      return NextResponse.json({ error: "密码不正确" }, { status: 401 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    console.error("管理登录配置错误");
    return NextResponse.json({ error: "后台登录暂时不可用" }, { status: 500 });
  }
}
