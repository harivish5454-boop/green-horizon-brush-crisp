import { createFileRoute, Link } from "@tanstack/react-router";
import { Pill } from "@/components/bits";
import { isoDate, money, pct } from "@/lib/bg/format";
import { useModel, useMoney } from "@/lib/bg/use-model";

export const Route = createFileRoute("/received")({ component: ReceivedPage });

function ReceivedPage() {
  const model = useModel();
  const show = useMoney();
  const rows = model.filtered.filter((f) => f.direction === "received" && f.exists && !f.cancelled);
  const short = rows.filter((f) => f.coveragePct != null && f.coveragePct < 100 && f.outstanding > 0);
  return (
    <div>
      <h1 className="font-display text-2xl">Received guarantees</h1>
      <p className="mb-4 max-w-3xl text-sm text-muted">
        Contractual protection from vendors. These amounts are not bank exposure and do not consume Ceigall Infra credit limits. Shortfall cases: {short.length}. Protection in view {show(rows.filter((f) => f.outstanding > 0 && f.inForce).reduce((n, f) => n + f.outstandingInr, 0))}.
      </p>
      <div className="table-wrap">
        <table className="grid-table min-w-[960px]">
          <thead>
            <tr>
              <th>Reference</th><th>Vendor</th><th>Project</th><th>Bank</th><th>Actual</th><th>Required</th><th>Cover</th><th>Advance recovered</th><th>Expiry</th><th>Release</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((f) => (
              <tr key={f.id}>
                <td><Link to="/guarantees/$id" params={{ id: f.id }} className="font-medium">{f.bgRef}</Link></td>
                <td>{f.applicant}</td>
                <td>{f.projectName}</td>
                <td>{f.bankShort}</td>
                <td className="num">{money(f.outstanding, f.currency)}</td>
                <td className="num">{f.requiredAmount == null ? "—" : money(f.requiredAmount, f.currency)}</td>
                <td>{f.coveragePct == null ? "—" : <Pill tone={f.coveragePct < 100 ? "bad" : "good"}>{pct(f.coveragePct)}</Pill>}</td>
                <td className="num">{f.advanceAmount ? `${money(f.advanceRecovered, f.currency)} / ${money(f.advanceAmount, f.currency)}` : "—"}</td>
                <td className="num">{isoDate(f.expiry)}</td>
                <td className="text-xs">{f.releaseLabel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
