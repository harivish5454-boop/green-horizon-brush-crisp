import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { BankChart, CompareChart, Donut, ExpiryChart, HBars } from "@/components/charts";
import { RegisterTable } from "@/components/register-table";
import { SectionTitle } from "@/components/bits";
import { expirySeries } from "@/lib/bg/engine";
import { bgTypeLabel, pct, signedPct } from "@/lib/bg/format";
import { useDesk } from "@/lib/bg/store";
import { useModel, useMoney } from "@/lib/bg/use-model";

export const Route = createFileRoute("/")({ component: Dashboard });

function Dashboard() {
  const model = useModel();
  const money = useMoney();
  const setFilters = useDesk((s) => s.setFilters);
  const [grain, setGrain] = useState<"month" | "quarter" | "fy">("month");
  const series = expirySeries(model.exposure, grain, "issued").slice(-12);
  const banks = model.limits.map((b) => ({
    name: b.shortName,
    exposure: b.filteredExposure,
    utilized: b.utilized,
    available: Math.max(0, b.available),
    critical: b.critical,
    warn: b.warn,
  }));
  const types = Object.values(
    model.exposure.reduce<Record<string, { name: string; value: number }>>((acc, f) => {
      const name = bgTypeLabel(f.bgType);
      acc[name] = acc[name] ?? { name, value: 0 };
      acc[name].value += f.outstandingInr;
      return acc;
    }, {}),
  );
  const statusOrder = ["active", "expiring", "expired", "pending_release", "invoked", "closed", "disputed", "cancelled", "pending_approval"];
  const status = statusOrder
    .map((key) => ({
      name: key.replaceAll("_", " "),
      value: model.filtered.filter((f) => f.direction === "issued" && f.statusBucket === key).reduce((n, f) => n + f.outstandingInr, 0),
    }))
    .filter((r) => r.value > 0);
  const compare = model.limits.map((b) => ({
    name: b.shortName,
    issued: model.exposure.filter((f) => f.bankId === b.bankId).reduce((n, f) => n + f.outstandingInr, 0),
    received: model.received.filter((f) => f.bankId === b.bankId).reduce((n, f) => n + f.outstandingInr, 0),
  })).filter((r) => r.issued || r.received);
  const claimIssued = model.exposure.filter((f) => f.daysToClaim >= 0 && f.daysToClaim <= 180);
  const claimReceived = model.received.filter((f) => f.daysToClaim >= 0 && f.daysToClaim <= 180);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        Bank Guarantee Tracker for Ceigall Infra, India. The book is kept in Indian rupees. Issued exposure is never added to guarantees received from vendors. A bank advice PDF is staged under Master data until a checker approves it. <Link className="text-teal" to="/compliance">Legal compliance</Link>
      </p>
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <Kpi
          label="Total active BG exposure"
          value={money(model.reportingExposureInr)}
          hint={`${model.countActive} issued guarantees still outstanding, including expired items not yet released.`}
          foot={<span>MoM {signedPct(model.momPct)} · YoY {signedPct(model.yoyPct)} · received protection is excluded</span>}
          href="/register"
        />
        <Kpi
          label="Available bank credit limit"
          value={money(model.limitTotals.available)}
          hint={`${money(model.limitTotals.utilized)} used of ${money(model.limitTotals.sanctioned)} sanctioned, including LC and other shared drawings.`}
          foot={<Bar pct={model.limitTotals.utilPct} label={pct(model.limitTotals.utilPct)} warn={model.limitTotals.utilPct >= 80} />}
          href="/banks"
        />
        <Kpi
          label="Upcoming BG expiries"
          value={String(model.expiry30.count)}
          hint={`${money(model.expiry30.amount)} within 30 days · ${model.expiry60.count} / ${money(model.expiry60.amount)} within 60 · ${model.expiry90.count} within 90.`}
          foot={<span>Claim period end is tracked separately and does not close a BG.</span>}
          href="/calendar"
        />
        <Kpi
          label="Total margin money blocked"
          value={money(model.collateral.total)}
          hint={`Cash ${money(model.collateral.cash)} · FD lien ${money(model.collateral.fd)} · ${model.collateral.fdCount} deposits. Not double-counted.`}
          foot={<span>{pct(model.collateral.pct)} of issued exposure · unsecured {money(model.collateral.unsecured)}</span>}
          href="/collateral"
        />
        <Kpi
          label="Annualised BG commission"
          value={money(model.commission.annualized)}
          hint={`Estimate on current outstanding at bank card rates. Actual debits this period ${money(model.commission.actual)}.`}
          foot={<span>Year-to-date actual charges {money(model.commission.ytd)} · avg rate {pct(model.commission.avgRate, 2)}</span>}
          href="/charges"
        />
        <Kpi
          label="Pending BG releases"
          value={String(model.pendingRelease.count)}
          hint={`${money(model.pendingRelease.collateral)} collateral still tied up. FD lien steps ${model.pendingRelease.fdPending}. Margin refunds ${model.pendingRelease.marginPending}.`}
          foot={<span>Original instrument awaited in {model.pendingRelease.originalPending} cases.</span>}
          href="/releases"
        />
      </section>

      <section className="grid gap-3 xl:grid-cols-5">
        <div className="panel p-4 xl:col-span-3">
          <SectionTitle
            title="BG expiry timeline"
            action={
              <div className="flex gap-1">
                {(["month", "quarter", "fy"] as const).map((g) => (
                  <button key={g} type="button" className={`btn h-8 px-2 text-xs ${grain === g ? "btn-primary" : "btn-ghost"}`} onClick={() => setGrain(g)}>
                    {g === "fy" ? "Financial year" : g}
                  </button>
                ))}
              </div>
            }
          />
          <ExpiryChart data={series} onPick={(key) => { if (grain === "month" && key) setFilters({ expiryMonth: key }); }} />
          <p className="mt-2 text-xs text-muted">Click a month to filter the register. Amounts are issued outstanding in Indian rupees.</p>
        </div>
        <div className="panel p-4 xl:col-span-2">
          <SectionTitle title="Bank exposure and limit" action={<Link to="/banks" className="text-xs font-medium text-teal">Limits</Link>} />
          <BankChart data={banks} />
        </div>
      </section>

      <section className="grid gap-3 xl:grid-cols-3">
        <div className="panel p-4">
          <SectionTitle title="Exposure by BG type" />
          <Donut data={types} />
        </div>
        <div className="panel p-4">
          <SectionTitle title="Issued vs received" />
          <CompareChart data={compare} />
          <p className="mt-2 text-xs text-muted">Received bars are contractual protection. They are not added to contingent exposure or to our credit limits.</p>
        </div>
        <div className="panel p-4">
          <SectionTitle title="Portfolio status" />
          <HBars data={status} color="#0c2340" />
        </div>
      </section>

      <section className="grid gap-3 xl:grid-cols-3">
        <div className="panel p-4">
          <SectionTitle title="Margin and FD" action={<Link to="/collateral" className="text-xs font-medium text-teal">Open tracker</Link>} />
          <HBars
            data={[
              { name: "Cash margin", value: model.collateral.cash },
              { name: "FD lien", value: model.collateral.fd },
              { name: "Unsecured", value: model.collateral.unsecured },
            ]}
          />
        </div>
        <div className="panel p-4">
          <SectionTitle title="Claim period, next 180 days" />
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="panel-tight p-3">
              <div className="text-xs text-muted">Issued</div>
              <div className="num mt-1 text-lg font-semibold">{claimIssued.length}</div>
              <div className="text-xs text-muted">{money(claimIssued.reduce((n, f) => n + f.outstandingInr, 0))}</div>
            </div>
            <div className="panel-tight p-3">
              <div className="text-xs text-muted">Received</div>
              <div className="num mt-1 text-lg font-semibold">{claimReceived.length}</div>
              <div className="text-xs text-muted">{money(claimReceived.reduce((n, f) => n + f.outstandingInr, 0))}</div>
            </div>
          </div>
          <ul className="mt-3 space-y-2 text-sm">
            {model.exposure.filter((f) => f.daysToClaim >= 0 && f.daysToClaim <= 90).slice(0, 4).map((f) => (
              <li key={f.id} className="flex justify-between gap-3">
                <Link to="/guarantees/$id" params={{ id: f.id }} className="truncate">{f.bgRef}</Link>
                <span className="num text-warn">{f.daysToClaim}d</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="panel p-4">
          <SectionTitle title="Project cost snapshot" action={<Link to="/projects" className="text-xs font-medium text-teal">All projects</Link>} />
          <div className="space-y-2">
            {model.projects.filter((p) => p.issuedInr > 0).sort((a, b) => b.bgToContractPct - a.bgToContractPct).slice(0, 5).map((p) => (
              <div key={p.projectId} className="flex items-center justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <div className="truncate font-medium">{p.name}</div>
                  <div className="text-xs text-muted">{p.high ? "Above BG-to-contract policy" : p.department}</div>
                </div>
                <div className="num text-right">
                  <div>{money(p.issuedInr)}</div>
                  <div className={p.high ? "text-xs text-bad" : "text-xs text-muted"}>{pct(p.bgToContractPct)} of contract</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="panel p-4">
        <SectionTitle title="Treasury cockpit" action={<Link to="/guide" hash="cockpit" className="text-xs font-medium text-teal">How it works</Link>} />
        <p className="mb-3 text-xs text-muted">Decisions with a date: renewals, limit headroom, deposits maturing, and items waiting for a checker. Open exceptions stay in the Exception Centre.</p>
        <div className="grid gap-2 md:grid-cols-2">
          {model.cockpit.map((item) => (
            <a key={item.id} href={item.href} className="panel-tight block p-3">
              <div className="text-xs font-medium text-teal">{item.kind} · {item.when}</div>
              <div className="mt-1 text-sm font-medium">{item.title}</div>
              <div className="mt-1 text-xs text-muted">{item.detail}</div>
            </a>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle title="BG register" action={<Link to="/register" className="text-xs font-medium text-teal">Full register</Link>} />
        <RegisterTable facts={model.filtered} pageSize={8} />
      </section>
    </div>
  );
}

function Kpi({ label, value, hint, foot, href }: { label: string; value: string; hint: string; foot: ReactNode; href: string }) {
  return (
    <Link to={href} className="panel block p-4">
      <div className="text-xs font-medium text-muted">{label}</div>
      <div className="num mt-2 font-display text-3xl leading-none">{value}</div>
      <p className="mt-2 text-xs text-muted">{hint}</p>
      <div className="mt-3 text-xs">{foot}</div>
    </Link>
  );
}

function Bar({ pct: value, label, warn }: { pct: number; label: string; warn: boolean }) {
  return (
    <div>
      <div className="mb-1 flex justify-between"><span>Utilisation</span><span className="num">{label}</span></div>
      <div className="h-1.5 rounded-full bg-chip">
        <div className={`h-1.5 rounded-full ${warn ? "bg-warn" : "bg-teal"}`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
      </div>
    </div>
  );
}
