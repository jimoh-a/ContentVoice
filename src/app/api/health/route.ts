import { ENDPOINTS } from "@/lib/api/endpoints";
import { ok } from "@/lib/api";
import { api } from "@/lib/cvapi";

export const runtime = "nodejs";

/** Health & service info check covering GET /health and GET / on the ContentVoice backend. */
export async function GET() {
  const [upstream, info] = await Promise.all([
    api(ENDPOINTS.system.health, { timeoutMs: 5000 }),
    api<Record<string, unknown>>(ENDPOINTS.system.serviceInfo, { timeoutMs: 5000 }),
  ]);
  const healthy = upstream.ok;
  return ok(
    {
      status: healthy ? "ok" : "degraded",
      upstream: { ok: upstream.ok, status: upstream.status },
      service: info.ok ? info.data : null,
    },
    { status: healthy ? 200 : 503 },
  );
}
