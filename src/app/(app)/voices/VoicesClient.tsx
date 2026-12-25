"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/toast";
import { VoiceCard } from "@/components/voice";
import { ViewAllVoices, VoiceFilters, useVoiceFilter } from "@/components/VoiceFilters";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { VOICE_KEY } from "@/lib/storage-keys";
import type { VoiceDTO } from "@/lib/voices";

export function VoicesClient({ voices: initial, shop, myVoice }: { voices: VoiceDTO[]; shop?: React.ReactNode; myVoice?: React.ReactNode }) {
  const [voices, setVoices] = useState(initial);
  const f = useVoiceFilter(voices);
  const router = useRouter();
  const toast = useToast();

  const toggleFav = async (v: VoiceDTO) => {
    const next = !v.favourite;
    setVoices((l) => l.map((x) => (x.slug === v.slug ? { ...x, favourite: next } : x)));
    const res = await fetch(`/api/voices/${v.slug}/favourite`, { method: next ? "POST" : "DELETE" });
    if (!res.ok) {
      setVoices((l) => l.map((x) => (x.slug === v.slug ? { ...x, favourite: !next } : x)));
      toast("Couldn't update favourites. Try again.", "error");
    } else toast(next ? `${v.name} added to favourites` : `${v.name} removed from favourites`, "ok");
  };

  return (
    <div className="editor max-w-[1200px]">
      <PageHeader title="Hear before you generate" description="Every voice comes from the ContentVoice API. Tap a card to use it in the studio." />
      {myVoice}
      {shop}
      <div className="rise" style={{ ["--d" as string]: 1 } as React.CSSProperties}>
        <VoiceFilters f={f} />
      </div>
      <p className="dim num text-[13px]" aria-live="polite">
        {f.list.length} {f.list.length === 1 ? "voice" : "voices"}
      </p>
      <div className="voice-grid" role="listbox" aria-label="Voices">
        {f.visible.map((v, i) => (
          <div key={v.slug} className="rise" style={{ ["--d" as string]: Math.min(i, 10) } as React.CSSProperties}>
            <VoiceCard
              v={v}
              onSelect={() => {
                localStorage.setItem(VOICE_KEY, v.slug);
                router.push(`/studio?voice=${v.slug}`);
              }}
              onFavourite={() => toggleFav(v)}
            />
          </div>
        ))}
      </div>
      <ViewAllVoices f={f} />
      {f.list.length === 0 && (
        <EmptyState
          title={voices.length ? "No voices match your search" : "Voices aren't available right now"}
          description={voices.length ? undefined : "The voice service didn't return any options. Please check back shortly."}
          action={
            voices.length ? (
              <button type="button" className="link" onClick={f.reset}>
                Clear search and favourites
              </button>
            ) : undefined
          }
        />
      )}
    </div>
  );
}
