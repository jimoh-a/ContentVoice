import type { BackendPayment, LedgerEntry } from "@/lib/cvapi";
import { formatDate, formatMoney } from "@/lib/format";

export function LedgerTable({ ledger }: { ledger: LedgerEntry[] }) {
  return (
    <section className="card rise flex flex-col gap-3 p-6" style={{ ["--d" as string]: 5 } as React.CSSProperties}>
      <h2 className="text-base font-semibold">Token history</h2>
      {ledger.length === 0 ? (
        <p className="text-sm text-muted">Nothing yet.</p>
      ) : (
        <div className="table-box border-0">
          <table className="table min-w-[480px]">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">What</th>
                <th scope="col" className="text-right">
                  Tokens
                </th>
                <th scope="col" className="text-right">
                  Balance
                </th>
              </tr>
            </thead>
            <tbody>
              {ledger.map((l) => (
                <tr key={l.id}>
                  <td>{formatDate(l.created_at)}</td>
                  <td>{l.description || l.type.replace(/_/g, " ")}</td>
                  <td className={`num text-right ${l.units_delta >= 0 ? "text-ok" : ""}`}>
                    {l.units_delta > 0 ? "+" : ""}
                    {l.units_delta.toLocaleString()}
                  </td>
                  <td className="num dim text-right">{l.balance_after.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function PaymentsTable({ payments }: { payments: BackendPayment[] }) {
  return (
    <section className="card rise flex flex-col gap-3 p-6" style={{ ["--d" as string]: 6 } as React.CSSProperties}>
      <h2 className="text-base font-semibold">Payments</h2>
      {payments.length === 0 ? (
        <p className="text-sm text-muted">No payments yet.</p>
      ) : (
        <div className="table-box border-0">
          <table className="table min-w-[480px]">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Plan</th>
                <th scope="col">Amount</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td>{formatDate(p.created_at)}</td>
                  <td>{p.plan ?? "—"}</td>
                  <td className="num">{formatMoney(p.amount_minor, p.currency)}</td>
                  <td className="dim text-[13px] capitalize">{p.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
