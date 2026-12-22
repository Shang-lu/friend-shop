import { NextResponse } from "next/server";
import { grantAccess } from "@/lib/auth";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求格式错误" }, { status: 400 });
  }
  const code = body && typeof body === "object" ? (body as { code?: unknown }).code : undefined;
  try {
    if (typeof code !== "string" || !(await grantAccess(code))) {
      return NextResponse.json({ error: "邀请码不正确" }, { status: 401 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    console.error("邀请码验证配置错误");
    return NextResponse.json({ error: "邀请码验证暂时不可用" }, { status: 500 });
  }
}
