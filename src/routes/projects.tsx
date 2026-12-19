import { createFileRoute } from "@tanstack/react-router";
import { HBars } from "@/components/charts";
import { Pill } from "@/components/bits";
import { pct } from "@/lib/bg/format";
import { useModel, useMoney } from "@/lib/bg/use-model";

export const Route = createFileRoute("/projects")({ component: ProjectsPage });

function ProjectsPage() {
  const model = useModel();
  const money = useMoney();
  const rows = [...model.projects].sort((a, b) => b.issuedInr - a.issuedInr);
  return (
    <div>
      <h1 className="font-display text-2xl">Project-wise BG cost</h1>
      <p className="mb-4 max-w-3xl text-sm text-muted">
        One guarantee can be split across projects. BG/AXIS/2025/021 is 60% NH-48 and 40% DMRC. Cost ratio is annualised commission divided by contract value. A high BG-to-contract ratio is a policy exception, not a data error.
      </p>
      <div className="panel mb-4 p-4">
        <HBars data={rows.filter((p) => p.issuedInr > 0).map((p) => ({ name: p.code, value: p.issuedInr }))} />
      </div>
      <div className="table-wrap">
        <table className="grid-table min-w-[980px]">
          <thead>
            <tr>
              <th>Project</th><th>Contract</th><th>Issued BG</th><th>Received BG</th><th>Annualised</th><th>Actual charges</th><th>Cash</th><th>FD</th><th>BG / contract</th><th>Cost ratio</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.projectId}>
                <td><div className="font-medium">{p.name}</div><div className="text-xs text-muted">{p.department} · {p.clientName}</div></td>
                <td className="num">{p.contractInr ? money(p.contractInr) : "—"}</td>
                <td className="num">{money(p.issuedInr)}</td>
                <td className="num">{money(p.receivedInr)}</td>
                <td className="num">{money(p.annualizedInr)}</td>
                <td className="num">{money(p.actualChargesInr)}</td>
                <td className="num">{money(p.cashInr)}</td>
                <td className="num">{money(p.fdInr)}</td>
                <td>{p.contractInr ? <Pill tone={p.high ? "bad" : "neutral"}>{pct(p.bgToContractPct)}</Pill> : "—"}</td>
                <td className="num">{p.contractInr ? pct(p.costRatioPct, 2) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
