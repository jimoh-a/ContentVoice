"use client";

export type JsonResult<T = Record<string, unknown>> =
  | { ok: true; status: number; data: T }
  | { ok: false; status: number; error: string; data: Partial<T> & { error?: string } };

/**
 * Shared client-side fetch helper with safe JSON parsing and offline error handling.
 */
export async function requestJson<T = Record<string, unknown>>(
  url: string,
  options: { method?: string; body?: unknown; signal?: AbortSignal } = {},
): Promise<JsonResult<T>> {
  const isForm = options.body instanceof FormData;
  try {
    const res = await fetch(url, {
      method: options.method ?? (options.body !== undefined ? "POST" : "GET"),
      headers: options.body !== undefined && !isForm ? { "Content-Type": "application/json" } : undefined,
      body: options.body === undefined ? undefined : isForm ? (options.body as FormData) : JSON.stringify(options.body),
      signal: options.signal,
    });
    const data = (await res.json().catch(() => ({}))) as T & { error?: string };
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: typeof data?.error === "string" && data.error.trim() ? data.error : "Something went wrong. Please try again.",
        data,
      };
    }
    return { ok: true, status: res.status, data };
  } catch {
    return {
      ok: false,
      status: 0,
      error: "You seem to be offline. Check your connection and try again.",
      data: {},
    };
  }
}
