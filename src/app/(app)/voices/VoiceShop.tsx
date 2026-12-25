"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { useToast } from "@/components/toast";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { capitalize, formatMoney } from "@/lib/format";
import { VOICE_KEY } from "@/lib/storage-keys";

export type ShopItem = { id: number; name: string; gender: string; style: string; priceMinor: number; currency: string; owned: boolean };

const formatPrice = (v: ShopItem) => (!v.priceMinor ? "Free" : formatMoney(v.priceMinor, v.currency, 0));

/** Preset voices the API returns for sale. Bought once, then usable in the studio. */
export function VoiceShop({ voices }: { voices: ShopItem[] }) {
  const router = useRouter();
  const toast = useToast();
  const [buying, setBuying] = useState<number | null>(null);
  const [pending, setPending] = useState<ShopItem | null>(null);

  if (!voices.length) return null;

  const buy = async (v: ShopItem) => {
    setBuying(v.id);
    try {
      const res = await fetch(`/api/voices/shop/${v.id}`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return toast(data.error ?? "The purchase didn't go through. Please try again.", "error");
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      toast(`${v.name} is yours. Pick it in the studio.`, "ok", { label: "Open studio", href: `/studio?voice=shop-${v.id}` });
      router.refresh();
    } catch {
      toast("You seem to be offline. Check your connection and try again.", "error");
    } finally {
      setBuying(null);
      setPending(null);
    }
  };

  return (
    <section id="voice-shop" className="card rise flex scroll-mt-[90px] flex-col gap-3.5 p-[22px]">
      <div>
        <h2 className="text-[17px] font-bold">Voice shop</h2>
        <p className="text-sm text-muted">Ready-made voices, recorded with each speaker&apos;s consent. Buy once and use them in the studio.</p>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3">
        {voices.map((v) => (
          <div key={v.id} className="notice m-0 flex flex-col items-stretch gap-2.5">
            <div className="flex items-center gap-2.5">
              <Icon name="voices" size={18} />
              <b className="flex-1">{v.name}</b>
              <span className={`badge ${v.owned ? "badge-accent" : ""}`}>{v.owned ? "Yours" : formatPrice(v)}</span>
            </div>
            <span className="dim text-[13px]">{[capitalize(v.gender), capitalize(v.style)].filter(Boolean).join(" · ") || "Preset voice"}</span>
            {v.owned ? (
              <Link className="btn btn-ghost btn-sm" href={`/studio?voice=shop-${v.id}`} onClick={() => localStorage.setItem(VOICE_KEY, `shop-${v.id}`)}>
                Use in studio
              </Link>
            ) : (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setPending(v)} disabled={buying !== null}>
                {buying === v.id ? "Buying…" : `Buy · ${formatPrice(v)}`}
              </button>
            )}
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={pending !== null}
        title={pending ? `Buy ${pending.name}?` : ""}
        description={pending ? `Unlock ${pending.name} for ${formatPrice(pending)} and use it in the studio.` : ""}
        confirmLabel={pending ? `Buy · ${formatPrice(pending)}` : "Buy"}
        busy={buying !== null}
        onCancel={() => setPending(null)}
        onConfirm={() => pending && buy(pending)}
      />
    </section>
  );
}
