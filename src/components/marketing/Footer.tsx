import Link from "next/link";
import { SALES_EMAIL } from "@/lib/config";

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap flex flex-wrap justify-between gap-4">
        <span>© {new Date().getFullYear()} ContentVoice</span>
        <span className="flex gap-[18px]">
          <Link href="/pricing">Pricing</Link>
          <Link href="/licence">Licence &amp; terms</Link>
          <a href={`mailto:${SALES_EMAIL}`}>Help</a>
          <span className="dim">API · coming soon</span>
        </span>
      </div>
    </footer>
  );
}
