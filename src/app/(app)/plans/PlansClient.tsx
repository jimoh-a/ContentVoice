"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { useToast } from "@/components/toast";
import { EmptyState } from "@/components/ui/EmptyState";
import type { BackendPlan } from "@/lib/cvapi";
import { formatMoney } from "@/lib/format";
import { startCheckout } from "@/lib/plans";
import { track } from "@/lib/track";

const check = <Icon name="check" size={16} className="text-ok" />;
const dash = <span className="dim w-4 text-center">—</span>;

const formatPlanPrice = (p: BackendPlan) => (p.is_free || !p.price_minor ? "Free" : formatMoney(p.price_minor, p.currency || "NGN", 0));

export function PlansClient({ plans, current }: { plans: BackendPlan[]; current: string }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState<number | null>(null);

  const buy = async (p: BackendPlan) => {
    track("upgrade_click", { from: "plans", plan: p.name });
    setBusy(p.id);
    const res = await startCheckout(p);
    if (!res.ok) {
      setBusy(null);
      return toast(res.error, "error");
    }
    if (res.url) {
      window.location.href = res.url;
      return;
    }
    setBusy(null);
    toast(`You're on ${p.name}.`, "ok");
    router.push("/account");
    router.refresh();
  };

  if (!plans.length) {
    return <EmptyState title="Plans aren't available right now" description="Please check back in a little while." />;
  }

  return (
    <div className="grid-3 w-full items-stretch">
      {plans.map((p) => {
        const mine = p.name.toLowerCase() === current.toLowerCase();
        const tokens = p.is_free ? p.free_token_allowance : p.monthly_allowance;
        const perToken = p.is_free ? p.free_gtts_characters_per_unit : p.gtts_characters_per_unit;
        return (
          <div key={p.id} className={`card plan ${mine ? "is-hot" : ""}`}>
            <div className="flex items-center justify-between">
              <b>{p.name}</b>
              {mine && <span className="badge badge-accent">Your plan</span>}
            </div>
            <div className="price">
              {formatPlanPrice(p)}
              {!p.is_free && p.price_minor > 0 && (
                <span className="text-[15px] font-medium tracking-normal text-muted"> / month</span>
              )}
            </div>
            <span className="text-sm text-muted">
              {tokens.toLocaleString()} tokens a month · {perToken.toLocaleString()} characters per token
            </span>
            <ul className="list">
              <li>{check}Up to {p.max_words_per_request.toLocaleString()} words per generation</li>
              <li>{p.gtts_enabled ? check : dash}Standard voices from the API catalogue</li>
              <li>{p.developer_api_enabled ? check : dash}<span className={p.developer_api_enabled ? undefined : "dim"}>Developer API key</span></li>
              <li>{p.is_free ? dash : check}<span className={p.is_free ? "dim" : undefined}>Commercial use</span></li>
            </ul>
            {mine ? (
              <span className="btn btn-ghost btn-block mt-auto" aria-disabled>
                Current plan
              </span>
            ) : p.is_free ? (
              <span className="btn btn-ghost btn-block mt-auto" aria-disabled>
                Included
              </span>
            ) : (
              <button type="button" className="btn btn-primary btn-block mt-auto" onClick={() => buy(p)} disabled={busy !== null}>
                {busy === p.id ? "Opening checkout…" : `Choose ${p.name}`}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
