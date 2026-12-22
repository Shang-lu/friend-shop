import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { requiredEnv } from "@/lib/env";

const ACCESS_COOKIE = "friend_shop_access";
const ADMIN_COOKIE = "friend_shop_admin";

function digest(value: string, secret: string) {
  return createHmac("sha256", secret)
    .update(value)
    .digest("hex");
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

export async function hasAccess() {
  if (!process.env.ACCESS_CODE) return false;
  const cookie = (await cookies()).get(ACCESS_COOKIE)?.value;
  return Boolean(cookie && safeEqual(cookie, digest("access", process.env.ACCESS_CODE)));
}

export async function grantAccess(code: string) {
  const expected = requiredEnv("ACCESS_CODE");
  if (!safeEqual(code.trim(), expected)) return false;

  (await cookies()).set(ACCESS_COOKIE, digest("access", expected), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return true;
}

export async function isAdmin() {
  if (!process.env.ADMIN_PASSWORD) return false;
  const cookie = (await cookies()).get(ADMIN_COOKIE)?.value;
  const token = digest("admin", process.env.ADMIN_PASSWORD);
  return Boolean(cookie && safeEqual(cookie, token));
}

export async function loginAdmin(password: string) {
  const expected = requiredEnv("ADMIN_PASSWORD");
  if (!safeEqual(password, expected)) return false;

  (await cookies()).set(ADMIN_COOKIE, digest("admin", expected), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: 60 * 60 * 12,
  });
  return true;
}
