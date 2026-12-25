"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon, type IconName } from "./Icon";
import { ThemeToggle } from "./theme";
import { UsageMeter, type UsageView } from "./UsageMeter";

const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: "/studio", label: "Studio", icon: "studio" },
  { href: "/voices", label: "Library", icon: "voices" },
  { href: "/plans", label: "Plans", icon: "card" },
  { href: "/account", label: "Settings", icon: "settings" },
];

export function Brand({ href = "/", size = 24 }: { href?: string; size?: number }) {
  const height = Math.max(24, Math.round(size * 1.8));
  const width = Math.round(height * 2);
  return (
    <Link href={href} className="brand" aria-label="ContentVoice home">
      <Image src="/brand/content-logo.png" width={width} height={height} alt="Content Voice Logo" style={{ height, width: "auto" }} />
    </Link>
  );
}

function initials(who: string) {
  const name = who.includes("@") ? who.split("@")[0] : who;
  const parts = name.replace(/[^a-zA-Z0-9]+/g, " ").trim().split(" ");
  if (/^\+?\d/.test(who)) return "#";
  return ((parts[0]?.[0] ?? "C") + (parts[1]?.[0] ?? "")).toUpperCase();
}

export function AppShell({
  children,
  usage,
  planName,
  who,
  isAdmin = false,
}: {
  children: React.ReactNode;
  isAdmin?: boolean;
  usage: UsageView;
  planName: string;
  who: string;
}) {
  const path = usePathname();
  const router = useRouter();
  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };
  const current = NAV.find((n) => path.startsWith(n.href));

  return (
    <div className="shell">
      <aside className="side">
        <Brand href="/studio" size={32} />
        <nav className="nav" aria-label="App">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={path.startsWith(n.href) ? "page" : undefined}>
              <Icon name={n.icon} size={19} />
              {n.label}
            </Link>
          ))}
          {isAdmin && (
            <Link href="/admin" className="nav-admin">
              <Icon name="settings" size={19} />
              Admin panel
            </Link>
          )}
        </nav>
        <div className="mt-auto flex flex-col gap-3">
          <UsageMeter usage={usage} plan={planName} />
          <div className="flex items-center gap-1.5">
            <span className="dim flex-1 truncate text-xs" title={who}>
              {who}
            </span>
            <button type="button" className="icon-btn" aria-label="Log out" title="Log out" onClick={logout}>
              <Icon name="logout" size={18} />
            </button>
          </div>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="lg:hidden">
            <Brand href="/studio" size={20} />
          </div>
          <div className="dim hidden text-[13px] lg:block">{current?.label}</div>
          <div className="flex items-center gap-2">
            <UsageMeter usage={usage} plan={planName} compact />
            {isAdmin && (
              <Link href="/admin" className="btn btn-ghost btn-sm lg:hidden" aria-label="Admin panel">
                Admin
              </Link>
            )}
            <ThemeToggle />
            <Link href="/account" className="avatar" aria-label="Settings" title={who}>
              {initials(who)}
            </Link>
          </div>
        </header>
        {children}
      </div>

      <nav className="tabbar" aria-label="App">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} aria-current={path.startsWith(n.href) ? "page" : undefined}>
            <Icon name={n.icon} size={21} />
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
