import { OpenUIApiError, OpenUIClient } from "@openuidev/server";
import { cookies } from "next/headers";

/** Reads THESYS_API_KEY. APP_ID keeps this app's threads apart from other apps on the same key. */
export const openui = new OpenUIClient({ appId: process.env.APP_ID || undefined });

const VISITOR_COOKIE = "ab_visitor";

/**
 * No sign-in: each browser gets its own anonymous id in an httpOnly cookie, so
 * visitors only see their own chat history. Call from a route handler.
 */
export async function visitorId(): Promise<string> {
  const jar = await cookies();
  const existing = jar.get(VISITOR_COOKIE)?.value;
  if (existing && /^v_[a-f0-9-]{36}$/.test(existing)) return existing;
  const id = `v_${crypto.randomUUID()}`;
  jar.set(VISITOR_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return id;
}

/** Whether the thread is this visitor's. The id comes from the browser, so check before using it. */
export async function ownsThread(
  threadId: string,
  userId: string,
  signal?: AbortSignal,
): Promise<boolean> {
  try {
    return (await openui.conversations.get(threadId, { signal })).userId === userId;
  } catch (error) {
    if (error instanceof OpenUIApiError && error.status === 404) return false;
    throw error;
  }
}
