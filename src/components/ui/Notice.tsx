import { Icon, type IconName } from "@/components/Icon";
import { cn } from "@/lib/utils";

type Tone = "info" | "danger" | "ok";

const TONE_CLASS: Record<Tone, string> = {
  info: "notice",
  danger: "notice notice-danger",
  ok: "notice notice-ok",
};

const TONE_ICON: Record<Tone, IconName> = {
  info: "info",
  danger: "alert",
  ok: "check",
};

/** Reusable inline status banner for info, success, and error messages. */
export function Notice({
  tone = "info",
  children,
  icon,
  className,
}: {
  tone?: Tone;
  children: React.ReactNode;
  icon?: IconName;
  className?: string;
}) {
  return (
    <div className={cn(TONE_CLASS[tone], className)} role={tone === "danger" ? "alert" : undefined}>
      <Icon name={icon ?? TONE_ICON[tone]} size={18} className="shrink-0" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
