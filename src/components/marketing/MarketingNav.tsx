"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Brand } from "@/components/AppShell";
import { ThemeToggle } from "@/components/theme";

export function MarketingNav({ signedIn }: { signedIn: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className={`mk-nav ${scrolled ? "is-scrolled" : ""}`}>
      <Brand />
      <nav className="mk-links" aria-label="Main">
        <Link href="/#voices">Voices</Link>
        <Link href="/#use-cases">Use cases</Link>
        <Link href="/pricing">Pricing</Link>
        <Link href="/licence">Licence</Link>
      </nav>
      <div className="flex items-center gap-1.5">
        <ThemeToggle />
        {signedIn ? (
          <Link href="/studio" className="btn btn-primary btn-sm">
            Open studio
          </Link>
        ) : (
          <>
            <Link href="/login" className="btn btn-quiet btn-sm hidden md:inline-flex">
              Log in
            </Link>
            <Link href="/signup" className="btn btn-primary btn-sm">
              Start free
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
