import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BankChart, CompareChart, Donut, ExpiryChart, HBars } from "@/components/charts";
import { saveRecon } from "@/lib/bg/api";
import { expirySeries } from "@/lib/bg/engine";
import { exportRegister, exportTable, printReport } from "@/lib/bg/export-client";
import { isoDate, pct, bgTypeLabel } from "@/lib/bg/format";
import { can } from "@/lib/bg/permissions";
import { useDesk } from "@/lib/bg/store";
import { useBook, useCommit, useModel } from "@/lib/bg/use-model";

export const Route = createFileRoute("/reports")({ component: ReportsPage });

const REPORTS = [
  "BG register",
  "Bank exposure",
  "Expiry",
  "Claim period",
  "Margin and FD",
  "Pending release",
  "Commission",
  "Issued vs received",
  "Project cost",
  "Limit utilisation",
  "Received coverage",
  "Exceptions",
  "Monthly treasury summary",
] as const;

function ReportsPage() {
  const book = useBook();
  const model = useModel();
  const role = useDesk((s) => s.role);
  const name = useDesk((s) => s.actorName);
  const commit = useCommit();
  const [which, setWhich] = useState<(typeof REPORTS)[number]>("Monthly treasury summary");
  const [tab, setTab] = useState<"report" | "recon">("report");
  const figure = reportFigure(which, model);
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl">Reports and analytics</h1>
          <p className="text-sm text-muted">The chart is drawn from the same rows as the table under it. Header filters and the as-of date apply to both.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn btn-ghost" onClick={() => exportRegister(model.filtered, "csv")}>CSV</button>
          <button type="button" className="btn btn-ghost" onClick={() => exportRegister(model.filtered, "xls")}>Excel</button>
          <button type="button" className="btn btn-primary" onClick={printReport}>Print / PDF</button>
        </div>
      </div>
      <div className="mb-3 flex gap-2">
        <button type="button" className={`btn ${tab === "report" ? "btn-primary" : "btn-ghost"}`} onClick={() => setTab("report")}>Reports</button>
        <button type="button" className={`btn ${tab === "recon" ? "btn-primary" : "btn-ghost"}`} onClick={() => setTab("recon")}>Bank reconciliation</button>
      </div>
      {tab === "report" ? (
        <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
          <div className="space-y-1">
            {REPORTS.map((r) => (
              <button key={r} type="button" className={`btn w-full justify-start ${which === r ? "btn-primary" : "btn-ghost"}`} onClick={() => setWhich(r)}>{r}</button>
            ))}
          </div>
          <article className="panel p-4" id="print-area">
            <h2 className="font-display text-xl">{which}</h2>
            <p className="text-xs text-muted">{book.settings.companyName} · India · as of {isoDate(model.asOf)} · INR</p>
            <p className="mt-2 text-sm text-muted">{figure.note}</p>
            <div className="mt-3">{figure.chart}</div>
            <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[28rem] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-muted">
                  {figure.columns.map((column, index) => <th key={column} className={index === 0 ? "py-2 font-medium" : "py-2 text-right font-medium"}>{column}</th>)}
                </tr>
              </thead>
              <tbody>
                {figure.rows.map((row) => (
                  <tr key={row.join("|")} className="border-b border-line">
                    {row.map((cell, index) => <td key={index} className={index === 0 ? "py-2" : "num py-2 text-right"}>{cell}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
            <button
              type="button"
              className="btn btn-ghost mt-4"
              onClick={() => exportTable(which, figure.columns, figure.rows, "xls")}
            >
              Download this report
            </button>
          </article>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted">Compare the internal register with the bank advice you imported.</p>
          {book.reconciliations.map((r) => (
            <article key={r.id} className="panel p-4 text-sm">
              <div className="font-medium">{r.externalRef} · {r.bankName} · {r.issue.replaceAll("_", " ")}</div>
              <p className="mt-1 text-muted">{r.remarks}</p>
              <p className="mt-1 text-xs">Bank amount {r.bankAmount ?? "—"} · internal {r.internalAmount ?? "—"} · expiry {r.bankExpiry ? isoDate(r.bankExpiry) : "—"}</p>
              <form
                className="mt-3 flex flex-wrap gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  void commit(saveRecon({
                    data: {
                      actor: { role, name },
                      id: r.id,
                      status: String(fd.get("status")) as "matched",
                      resolution: String(fd.get("resolution") ?? ""),
                    },
                  }));
                }}
              >
                <select className="field max-w-48" name="status" defaultValue={r.status}>
                  {["not_reconciled", "matched", "mismatch", "under_investigation", "resolved"].map((s) => <option key={s}>{s}</option>)}
                </select>
                <input className="field min-w-48 flex-1" name="resolution" defaultValue={r.resolution} placeholder="Resolution" />
                <button className="btn btn-primary" type="submit" disabled={!can(role, "reconcile")}>Save</button>
              </form>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function reportFigure(which: string, model: ReturnType<typeof useModel>) {
  const money = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
  if (which === "BG register") {
    const types = Object.values(model.exposure.reduce<Record<string, { name: string; value: number; count: number }>>((acc, fact) => {
      const name = bgTypeLabel(fact.bgType);
      acc[name] = acc[name] ?? { name, value: 0, count: 0 };
      acc[name].value += fact.outstandingInr;
      acc[name].count += 1;
      return acc;
    }, {}));
    return {
      note: "Outstanding issued exposure by guarantee type.",
      chart: <Donut data={types} />,
      columns: ["Type", "Guarantees", "Outstanding"],
      rows: types.map((row) => [row.name, String(row.count), money(row.value)]),
    };
  }
  if (which === "Bank exposure" || which === "Limit utilisation") {
    const data = model.limits.map((bank) => ({
      name: bank.shortName,
      exposure: which === "Limit utilisation" ? bank.utilized : bank.bgUtil,
      utilized: bank.utilized,
      available: Math.max(0, bank.available),
      critical: bank.critical,
      warn: bank.warn,
    }));
    return {
      note: which === "Limit utilisation"
        ? "Drawn amount against what is still unused. Red is critical, amber is watch."
        : "Issued BG outstanding against unused limit at each bank.",
      chart: <BankChart data={data} exposureName={which === "Limit utilisation" ? "Drawn" : "BG exposure"} />,
      columns: ["Bank", which === "Limit utilisation" ? "Drawn" : "BG exposure", "Available", "Utilisation"],
      rows: model.limits.map((bank) => [bank.shortName, money(which === "Limit utilisation" ? bank.utilized : bank.bgUtil), money(bank.available), pct(bank.utilPct)]),
    };
  }
  if (which === "Expiry") {
    const series = expirySeries(model.exposure, "month", "issued").slice(-8);
    return {
      note: "Issued outstanding falling due in each month.",
      chart: <ExpiryChart data={series} onPick={() => undefined} />,
      columns: ["Month", "Guarantees", "Amount"],
      rows: series.map((point) => [point.label, String(point.count), money(point.amount)]),
    };
  }
  if (which === "Claim period") {
    const buckets = [
      ["0–30 days", model.exposure.filter((fact) => fact.daysToClaim >= 0 && fact.daysToClaim <= 30)],
      ["31–90 days", model.exposure.filter((fact) => fact.daysToClaim > 30 && fact.daysToClaim <= 90)],
      ["91–180 days", model.exposure.filter((fact) => fact.daysToClaim > 90 && fact.daysToClaim <= 180)],
    ] as const;
    return {
      note: "Issued guarantees whose claim window ends inside the next six months.",
      chart: <HBars data={buckets.map(([name, rows]) => ({ name, value: rows.reduce((sum, fact) => sum + fact.outstandingInr, 0) }))} />,
      columns: ["Claim window", "Guarantees", "Outstanding"],
      rows: buckets.map(([name, rows]) => [name, String(rows.length), money(rows.reduce((sum, fact) => sum + fact.outstandingInr, 0))]),
    };
  }
  if (which === "Margin and FD") {
    const bars = [
      { name: "Cash margin", value: model.collateral.cash },
      { name: "FD lien", value: model.collateral.fd },
      { name: "Unsecured", value: model.collateral.unsecured },
    ];
    return {
      note: "Cash the bank has debited, deposits under lien, and issued exposure with neither.",
      chart: <HBars data={bars} />,
      columns: ["Collateral", "Amount"],
      rows: bars.map((bar) => [bar.name, money(bar.value)]),
    };
  }
  if (which === "Pending release") {
    const groups = new Map<string, { count: number; collateral: number }>();
    for (const fact of model.filtered.filter((row) => row.direction === "issued" && (row.pendingRelease || row.expired || row.closed))) {
      const group = groups.get(fact.releaseLabel) ?? { count: 0, collateral: 0 };
      group.count += 1;
      group.collateral += fact.collateralInr;
      groups.set(fact.releaseLabel, group);
    }
    const bars = [...groups.entries()].map(([name, group]) => ({ name, value: group.collateral, count: group.count }));
    return {
      note: "Collateral still blocked, grouped by where the release stands.",
      chart: <HBars data={bars.length ? bars : [{ name: "None open", value: 0 }]} />,
      columns: ["Release step", "Cases", "Collateral"],
      rows: (bars.length ? bars : [{ name: "None open", value: 0, count: 0 }]).map((bar) => [bar.name, String(bar.count), money(bar.value)]),
    };
  }
  if (which === "Commission") {
    const bars = [
      { name: "Annualised", value: model.commission.annualized },
      { name: "This period", value: model.commission.actual },
      { name: "Year to date", value: model.commission.ytd },
    ];
    return {
      note: "Annualised is an estimate on current outstanding. The other two bars are amounts the banks have debited.",
      chart: <HBars data={bars} color="#0c2340" />,
      columns: ["Measure", "Amount"],
      rows: bars.map((bar) => [bar.name, money(bar.value)]),
    };
  }
  if (which === "Issued vs received") {
    const data = model.limits.map((bank) => ({
      name: bank.shortName,
      issued: model.exposure.filter((fact) => fact.bankId === bank.bankId).reduce((sum, fact) => sum + fact.outstandingInr, 0),
      received: model.received.filter((fact) => fact.bankId === bank.bankId).reduce((sum, fact) => sum + fact.outstandingInr, 0),
    })).filter((row) => row.issued || row.received);
    return {
      note: "Received bars are vendor cover. They are not added to issued exposure.",
      chart: <CompareChart data={data} />,
      columns: ["Bank", "Issued", "Received"],
      rows: data.map((row) => [row.name, money(row.issued), money(row.received)]),
    };
  }
  if (which === "Project cost") {
    const rows = model.projects.filter((project) => project.issuedInr > 0);
    return {
      note: "Issued outstanding on each project, next to the contract.",
      chart: <HBars data={rows.map((project) => ({ name: project.code, value: project.issuedInr }))} />,
      columns: ["Project", "Issued", "Of contract"],
      rows: rows.map((project) => [project.code, money(project.issuedInr), pct(project.bgToContractPct)]),
    };
  }
  if (which === "Received coverage") {
    const rows = model.received.filter((fact) => fact.outstanding > 0);
    return {
      note: "Shortfall is required cover minus the guarantee we hold. A zero shortfall meets the contract.",
      chart: <HBars data={rows.map((fact) => ({ name: fact.bgRef, value: Math.max(0, (fact.requiredInr ?? fact.outstandingInr) - fact.outstandingInr) }))} color="#b42318" />,
      columns: ["Guarantee", "Cover", "Shortfall"],
      rows: rows.map((fact) => [fact.bgRef, fact.coveragePct == null ? "—" : pct(fact.coveragePct), money(Math.max(0, (fact.requiredInr ?? fact.outstandingInr) - fact.outstandingInr))]),
    };
  }
  if (which === "Exceptions") {
    const groups = new Map<string, { count: number; impact: number }>();
    for (const item of model.exceptions) {
      const group = groups.get(item.category) ?? { count: 0, impact: 0 };
      group.count += 1;
      group.impact += item.impactInr;
      groups.set(item.category, group);
    }
    const bars = [...groups.entries()].map(([name, group]) => ({ name, value: group.impact, count: group.count }));
    return {
      note: "Bar length is the rupee impact of each exception category.",
      chart: <HBars data={bars.length ? bars : [{ name: "None", value: 0 }]} color="#9a6700" />,
      columns: ["Category", "Items", "Impact"],
      rows: (bars.length ? bars : [{ name: "None", value: 0, count: 0 }]).map((bar) => [bar.name, String(bar.count), money(bar.value)]),
    };
  }
  const bars = [
    { name: "Issued exposure", value: model.reportingExposureInr },
    { name: "Limit available", value: model.limitTotals.available },
    { name: "Collateral", value: model.collateral.total },
    { name: "Commission", value: model.commission.annualized },
  ];
  return {
    note: `${model.countActive} issued guarantees still outstanding. Open releases ${model.pendingRelease.count}. Open exceptions ${model.openExceptions}.`,
    chart: <HBars data={bars} />,
    columns: ["Measure", "Amount"],
    rows: bars.map((bar) => [bar.name, money(bar.value)]),
  };
}