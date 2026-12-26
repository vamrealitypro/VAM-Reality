import "server-only";

import { headers } from "next/headers";

type AttemptWindow = {
  attempts: number;
  resetAt: number;
  blockedUntil?: number;
};

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const attemptWindows = new Map<string, AttemptWindow>();

async function getAttemptKey(email: string): Promise<string> {
  const requestHeaders = await headers();
  const forwardedFor =
    requestHeaders.get("x-vercel-forwarded-for") ??
    requestHeaders.get("x-forwarded-for");
  const ipAddress =
    forwardedFor?.split(",")[0]?.trim() ??
    requestHeaders.get("x-real-ip")?.trim() ??
    "unknown";
  const normalizedEmail = email.trim().toLowerCase();

  return `${ipAddress}:${normalizedEmail}`;
}

export async function consumeAdminLoginAttempt(email: string): Promise<boolean> {
  const key = await getAttemptKey(email);
  const now = Date.now();
  const current = attemptWindows.get(key);

  if (current?.blockedUntil && current.blockedUntil > now) {
    return false;
  }

  if (!current || current.resetAt <= now) {
    attemptWindows.set(key, {
      attempts: 1,
      resetAt: now + WINDOW_MS
    });
    return true;
  }

  if (current.attempts >= MAX_ATTEMPTS) {
    current.blockedUntil = now + WINDOW_MS;
    current.resetAt = current.blockedUntil;
    return false;
  }

  current.attempts += 1;
  return true;
}

export async function resetAdminLoginAttempt(email: string): Promise<void> {
  const key = await getAttemptKey(email);
  attemptWindows.delete(key);
}
