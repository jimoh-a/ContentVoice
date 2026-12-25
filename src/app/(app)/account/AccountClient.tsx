"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiKeySection } from "@/components/account/ApiKeySection";
import { LedgerTable, PaymentsTable } from "@/components/account/HistoryTables";
import { PasswordForm } from "@/components/account/PasswordForm";
import { Icon } from "@/components/Icon";
import { ThemePicker } from "@/components/theme";
import { UsageMeter, type UsageView } from "@/components/UsageMeter";
import { PageHeader } from "@/components/ui/PageHeader";
import type { BackendPayment, LedgerEntry } from "@/lib/cvapi";

type PlanView = { name: string; free: boolean; developerApi: boolean };

export function AccountClient({
  who,
  plan,
  usage,
  payments,
  ledger,
}: {
  who: { email: string; name: string };
  plan: PlanView;
  usage: UsageView;
  payments: BackendPayment[];
  ledger: LedgerEntry[];
}) {
  const router = useRouter();

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  return (
    <div className="editor max-w-[860px]">
      <PageHeader title="Your account" description="Manage your plan, password, theme, API key and billing history." />

      <section className="card rise flex flex-col gap-4.5 p-6" style={{ ["--d" as string]: 1 } as React.CSSProperties}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-[13px] text-muted">Current plan</div>
            <div className="display mt-1 text-[30px]">{plan.name}</div>
          </div>
          <Link href="/plans" className="btn btn-primary">
            {plan.free ? "Upgrade" : "Change plan"}
          </Link>
        </div>
        <UsageMeter usage={usage} plan={plan.name} />
      </section>

      <section className="card rise flex flex-col gap-4 p-6" style={{ ["--d" as string]: 2 } as React.CSSProperties}>
        <h2 className="text-base font-semibold">Appearance</h2>
        <div className="max-w-[380px]">
          <ThemePicker />
        </div>
      </section>

      <section className="card rise flex flex-col gap-3.5 p-6" style={{ ["--d" as string]: 3 } as React.CSSProperties}>
        <h2 className="text-base font-semibold">Account</h2>
        <div className="kv">
          <span className="flex items-center gap-2">
            <Icon name="account" size={17} /> Name
          </span>
          <b>{who.name || "—"}</b>
        </div>
        <div className="kv">
          <span className="flex items-center gap-2">
            <Icon name="mail" size={17} /> Email
          </span>
          <b>{who.email}</b>
        </div>
        <PasswordForm />
      </section>

      {plan.developerApi && <ApiKeySection />}

      <LedgerTable ledger={ledger} />
      <PaymentsTable payments={payments} />

      <button type="button" className="btn btn-ghost self-start" onClick={logout}>
        <Icon name="logout" size={18} /> Log out
      </button>
    </div>
  );
}
