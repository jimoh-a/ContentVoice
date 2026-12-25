"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { useToast } from "@/components/toast";
import { SALES_EMAIL } from "@/lib/config";
import { naira, PLANS, startCheckout, type CheckoutPlan, type Period } from "@/lib/plans";
import { track } from "@/lib/track";

const check = <Icon name="check" size={16} className="text-ok" />;
const dash = <span className="dim w-4 text-center">—</span>;

export function PricingCards({ signedIn, currentPlan, plans }: { signedIn: boolean; currentPlan?: string; plans?: CheckoutPlan[] }) {
  const [period, setPeriod] = useState<Period>("MONTHLY");
  const [busy, setBusy] = useState(false);
  const creator = PLANS.CREATOR;
  const price = creator.priceKobo![period];
  const saving = Math.round((1 - creator.priceKobo!.ANNUAL / (creator.priceKobo!.MONTHLY * 12)) * 100);
  const router = useRouter();
  const toast = useToast();

  const buy = async () => {
    track("upgrade_click", { from: "pricing", period });
    if (!signedIn) {
      window.location.href = `/signup?next=${encodeURIComponent("/plans")}`;
      return;
    }
    if (plans) {
      const match = plans.find((p) => p.name.toLowerCase() === creator.name.toLowerCase());
      if (!match) {
        toast(`The ${creator.name} plan isn't available on your account yet. Email ${SALES_EMAIL} to upgrade.`, "info");
        return;
      }
      setBusy(true);
      const res = await startCheckout(match);
      if (!res.ok) {
        setBusy(false);
        return toast(res.error, "error");
      }
      if (res.url) {
        window.location.href = res.url;
        return;
      }
      toast(`You're on ${match.name}.`, "ok");
      router.push("/account");
      router.refresh();
      return;
    }
    window.location.href = "/plans";
  };

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("buy");
    if (signedIn && (p === "MONTHLY" || p === "ANNUAL")) {
      setPeriod(p);
      window.history.replaceState(null, "", "/pricing");
    }
  }, [signedIn]);

  const idx = period === "MONTHLY" ? 0 : 1;
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="seg w-[320px]" role="group" aria-label="Billing period">
        <span className="seg-thumb" style={{ width: "calc((100% - 8px) / 2)", transform: `translateX(${idx * 100}%)` }} />
        <button type="button" aria-pressed={period === "MONTHLY"} onClick={() => setPeriod("MONTHLY")}>
          Monthly
        </button>
        <button type="button" aria-pressed={period === "ANNUAL"} onClick={() => setPeriod("ANNUAL")}>
          Annual <span className="badge badge-ok">−{saving}%</span>
        </button>
      </div>
      <div className="grid-3 w-full items-stretch">
        <div className="card plan">
          <b>Free</b>
          <div className="price">₦0</div>
          <span className="text-sm text-muted">Free tokens every month</span>
          <ul className="list">
            <li>{check}Standard voices with previews</li>
            <li>{check}MP3 downloads</li>
            <li>{check}Speed control</li>
            <li>{dash}<span className="dim">Commercial use</span></li>
          </ul>
          <Link href={signedIn ? "/studio" : "/signup"} className="btn btn-ghost btn-block mt-auto">
            {currentPlan === "FREE" ? "Your plan" : signedIn ? "Open studio" : "Start free"}
          </Link>
        </div>
        <div className="card plan is-hot">
          <div className="flex items-center justify-between">
            <b>Creator</b>
            <span className="badge badge-accent">Most popular</span>
          </div>
          <div className="price">
            <span key={period} className="price-swap">
              {naira(price)}
            </span>
            <span className="text-[15px] font-medium tracking-normal text-muted"> / {period === "MONTHLY" ? "month" : "year"}</span>
          </div>
          <span className="text-sm text-muted">More tokens every month · commercial rights</span>
          <ul className="list">
            <li>{check}Everything in Free</li>
            <li>{check}Longer scripts per generation</li>
            <li>{check}Expression styles for preset voices</li>
            <li>{check}Developer API key</li>
            <li>{check}Priority generation</li>
          </ul>
          <button type="button" className="btn btn-primary btn-block mt-auto" onClick={buy} disabled={busy}>
            {busy ? "Opening checkout…" : currentPlan === "CREATOR" ? "Change plan" : "Upgrade to Creator"}
          </button>
        </div>
        <div className="card plan">
          <b>Business</b>
          <div className="price">Let&apos;s talk</div>
          <span className="text-sm text-muted">For teams, radio stations and schools</span>
          <ul className="list">
            <li>{check}Everything in Creator</li>
            <li>{check}Custom token allowance</li>
            <li>{check}Team seats and invoices</li>
            <li>{check}Priority support</li>
          </ul>
          <a href={`mailto:${SALES_EMAIL}?subject=ContentVoice%20Business`} className="btn btn-ghost btn-block mt-auto">
            Contact sales
          </a>
        </div>
      </div>
    </div>
  );
}
