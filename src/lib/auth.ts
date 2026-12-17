import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { consumeAttempt } from "./rate-limit";

const COOKIE = "fd_admin";
const MAX_AGE = 60 * 60 * 12;
const DEFAULT_PASSWORDS = new Set(["change-me", "password", "admin", "changeme", "password123"]);

export const adminConfigured = () => {
  const password = process.env.ADMIN_PASSWORD || "";
  return Boolean(password && !DEFAULT_PASSWORDS.has(password.toLowerCase()) && (process.env.NODE_ENV !== "production" || password.length >= 12));
};

function signature(payload: string) {
  return createHmac("sha256", process.env.ADMIN_PASSWORD || "").update(`fd-admin-v2:${payload}`).digest("hex");
}
function safeEqual(a: string, b: string) {
  return timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
}

export async function isAdmin() {
  const value = (await cookies()).get(COOKIE)?.value;
  if (!adminConfigured()) return false;
  if (!value || value.length > 160) return false;
  const match = /^(\d{10})\.([a-f0-9]{32})\.([a-f0-9]{64})$/.exec(value);
  if (!match) return false;
  const expires = Number(match[1]), now = Math.floor(Date.now() / 1000);
  if (expires <= now || expires > now + MAX_AGE) return false;
  return safeEqual(match[3], signature(`${match[1]}.${match[2]}`));
}

export async function signIn(password: string) {
  // Single-admin shared bucket avoids trusting spoofable IP headers. The bound is
  // per running instance, not a substitute for deployment-level rate limiting.
  if (!consumeAttempt("admin-login", 10, 10 * 60 * 1000)) return false;
  if (!adminConfigured() || password.length > 512 || !safeEqual(password, process.env.ADMIN_PASSWORD!)) return false;
  const payload = `${Math.floor(Date.now() / 1000) + MAX_AGE}.${randomBytes(16).toString("hex")}`;
  (await cookies()).set(COOKIE, `${payload}.${signature(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: MAX_AGE,
  });
  return true;
}

export async function signOut() {
  (await cookies()).delete(COOKIE);
}
