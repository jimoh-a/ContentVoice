/**
 * Pure formatting and text utilities shared by server and client components.
 */

export function formatMoney(minor: number, currency = "NGN", maximumFractionDigits?: number): string {
  const code = (currency || "NGN").toUpperCase();
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: code,
      ...(maximumFractionDigits !== undefined ? { maximumFractionDigits } : {}),
    }).format(minor / 100);
  } catch {
    return `${(minor / 100).toLocaleString()} ${code}`;
  }
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return "";
  return new Date(ts).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "";
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return "";
  return new Date(ts).toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function capitalize(value: string): string {
  return value ? value[0].toUpperCase() + value.slice(1) : "";
}

export function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || req.headers.get("x-real-ip")?.trim() || "local";
}
