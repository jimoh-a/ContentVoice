import "server-only";
import type { Quota } from "./cvapi";

/** The token balance, as the backend reports it. `unit` is the backend's word for it ("tokens"). */
export type Usage = { used: number; allowance: number; left: number; resetsAt: string; unit: string };

const nonNeg = (n: number | undefined | null) => (typeof n === "number" && Number.isFinite(n) && n > 0 ? n : 0);

export function usageFrom(q: Quota): Usage {
  const paidLeft = nonNeg(q.tokens_remaining);
  const freeLeft = nonNeg(q.free_tokens_remaining);
  const left = paidLeft + freeLeft;
  const baseAllowance = nonNeg(q.monthly_allowance) + nonNeg(q.free_token_allowance);
  const allowance = Math.max(left, baseAllowance);
  const resetsAt = (q.is_free_plan ? q.free_tokens_reset_at : q.tokens_reset_at) ?? q.free_tokens_reset_at ?? q.tokens_reset_at ?? new Date().toISOString();
  return { used: Math.max(0, allowance - left), allowance, left, resetsAt, unit: q.unit || "tokens" };
}
