"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/toast";
import { requestJson } from "@/lib/http";

/** Calls the backend admin API through /api/admin-api, with a toast on failure. */
export function useAdminCall() {
  const toast = useToast();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const call = async (method: string, path: string, body?: unknown, okText?: string) => {
    setBusy(true);
    try {
      const r = await requestJson<{ relogin?: boolean }>(`/api/admin-api${path}`, { method, body });
      if (!r.ok) {
        toast(r.error, "error");
        if (r.data?.relogin) router.push("/admin/login");
        return null;
      }
      if (okText) toast(okText, "ok");
      router.refresh();
      return r.data ?? {};
    } finally {
      setBusy(false);
    }
  };

  return { call, busy };
}
