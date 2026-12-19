import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Pill } from "@/components/bits";
import { requestAdhoc } from "@/lib/bg/api";
import { approvalHits, claimHits, ebgHits, enforcementHits, lienHits, type ComplianceHit } from "@/lib/bg/compliance";
import { isoDate, pct } from "@/lib/bg/format";
import { can } from "@/lib/bg/permissions";
import { useDesk } from "@/lib/bg/store";
import { useBook, useCommit, useModel, useMoney } from "@/lib/bg/use-model";

export const Route = createFileRoute("/banks")({
  validateSearch: z.object({
    bank: z.string().optional().default(""),
    bg: z.string().optional().default(""),
  }),
  component: BanksPage,
});

function BanksPage() {
  const model = useModel();
  const book = useBook();
  const money = useMoney();
  const search = Route.useSearch();
  const role = useDesk((s) => s.role);
  const name = useDesk((s) => s.actorName);
  const commit = useCommit();
  const [bankId, setBankId] = useState(search.bank || model.limits[0]?.bankId || "sbi");
  const [adhoc, setAdhoc] = useState("50000000");
  const [notes, setNotes] = useState("");
  const hits = [
    ...enforcementHits(book, model.facts),
    ...claimHits(book, model.facts),
    ...ebgHits(book, model.facts),
    ...lienHits(book, model.exceptions),
    ...approvalHits(book),
  ];
  const focus = hits.filter((hit) => hit.bankId === search.bank && (search.bg === "" || hit.bgId === search.bg));
  useEffect(() => {
    if (!search.bank) return;
    setBankId(search.bank);
    const timer = window.setTimeout(() => {
      const target = (search.bg && document.getElementById(`bg-${search.bg}`)) || document.getElementById(`bank-${search.bank}`);
      target?.scrollIntoView({ block: "center" });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [search.bank, search.bg]);
  return (
    <div>
      <h1 className="font-display text-2xl">Bank and credit limits</h1>
      <p className="mb-4 max-w-3xl text-sm text-muted">
        Available limit is sanctioned capacity plus approved ad hoc, minus issued BG utilisation and shared LC or other drawings. A project filter does not increase headroom. Watch means the warning threshold is reached but the line is not yet critical. Critical means the critical threshold, or drawings already above the sanction. Do not treat leftover BG sub-limit as free if the overall line is exhausted. <a className="text-teal" href="/guide#limits">Watch and critical</a>
      </p>
      <div className="grid gap-3 lg:grid-cols-2">
        {model.limits.map((b) => {
          const marked = search.bank === b.bankId;
          const mine = focus.filter((hit) => hit.bankId === b.bankId);
          const guarantees = model.facts
            .filter((fact) => fact.bankId === b.bankId && fact.exists && !fact.cancelled && (fact.id === search.bg || (fact.direction === "issued" && fact.outstanding > 0)))
            .sort((a, c) => Number(c.id === search.bg) - Number(a.id === search.bg) || a.bgRef.localeCompare(c.bgRef));
          return (
            <article id={`bank-${b.bankId}`} key={b.bankId} className={`panel scroll-mt-28 p-4 ${marked ? "ring-2 ring-bad" : ""}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold">{b.name}</h2>
                  <p className="text-xs text-muted">{b.bgCount} live issued BGs · card {b.commissionRate}% {b.commissionFrequency} on {b.commissionBasis}</p>
                </div>
                {b.breached || b.critical ? <Pill tone="bad">Critical</Pill> : b.warn || b.sublimitBreach ? <Pill tone="warn">Watch</Pill> : <Pill tone="good">Within policy</Pill>}
              </div>
              {mine.some((hit) => !hit.bgId) ? <ActionList hits={mine.filter((hit) => !hit.bgId)} /> : null}
              {marked ? (
                <ul className="mt-3 space-y-2">
                  {guarantees.map((fact) => {
                    const actions = mine.filter((hit) => hit.bgId === fact.id).map((hit) => hit.action);
                    const on = search.bg === fact.id;
                    return (
                      <li id={`bg-${fact.id}`} key={fact.id} className={`scroll-mt-28 rounded-lg px-3 py-2 ${on ? "border-2 border-bad bg-bad-soft" : "border border-line"}`}>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-sm font-semibold">{fact.bgRef}</div>
                            <p className="text-xs text-muted">{fact.beneficiary} · {money(fact.outstandingInr)} outstanding</p>
                          </div>
                          {on ? <span className="shrink-0 text-xs font-semibold text-bad">Needs action</span> : null}
                        </div>
                        {on ? actions.map((action) => <p key={action} className="mt-1 text-sm">{action}</p>) : null}
                        <Link to="/guarantees/$id" params={{ id: fact.id }} className="mt-1 inline-block text-xs font-medium text-teal">Open this guarantee</Link>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <Stat label="Sanctioned" value={money(b.sanctioned)} />
                <Stat label="Ad hoc" value={money(b.adhoc)} />
                <Stat label="BG utilised" value={money(b.bgUtil)} />
                <Stat label="LC / other" value={money(b.lcUtil + b.otherUtil)} />
                <Stat label="Available" value={money(b.available)} />
                <Stat label="Utilisation" value={pct(b.utilPct)} />
                <Stat label="BG sublimit left" value={money(b.bgHeadroom)} />
                <Stat label="Performance left" value={money(b.performanceHeadroom)} />
                <Stat label="Advance left" value={money(b.financialHeadroom)} />
                <Stat label="Renewal" value={b.renewalDate ? isoDate(b.renewalDate) : "—"} />
              </dl>
              {b.sublimitBreach ? <p className="mt-2 text-xs text-bad">A BG sublimit is above its cap. Overall headroom cannot be used for that BG type.</p> : null}
            </article>
          );
        })}
      </div>
      <form
        className="panel mt-4 grid gap-3 p-4 md:grid-cols-[1fr_1fr_2fr_auto] md:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          if (!can(role, "limits")) return;
          void commit(requestAdhoc({ data: { actor: { role, name }, bankId, adhoc: Number(adhoc), notes } })).then((ok) => ok);
        }}
      >
        <div>
          <label className="mb-1 block text-xs text-muted">Bank</label>
          <select className="field" value={bankId} onChange={(e) => setBankId(e.target.value)}>
            {model.limits.map((b) => <option key={b.bankId} value={b.bankId}>{b.shortName}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted">Requested ad hoc (INR)</label>
          <input className="field" value={adhoc} onChange={(e) => setAdhoc(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted">Note for the checker</label>
          <input className="field" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <button className="btn btn-primary" type="submit" disabled={!can(role, "limits")}>Request ad hoc</button>
      </form>
    </div>
  );
}

function ActionList({ hits }: { hits: ComplianceHit[] }) {
  const seen = new Map<string, ComplianceHit & { actions: string[] }>();
  for (const hit of hits) {
    const key = hit.bgId || hit.bgRef;
    const row = seen.get(key) ?? { ...hit, actions: [] };
    if (!row.actions.includes(hit.action)) row.actions.push(hit.action);
    seen.set(key, row);
  }
  return (
    <div className="mt-3 space-y-2">
      {[...seen.values()].map((hit) => (
        <div key={hit.bgId || hit.bgRef} className="rounded-lg border border-bad bg-bad-soft px-3 py-2">
          <div className="text-sm font-semibold">{hit.bgRef}</div>
          {hit.actions.map((action) => <p key={action} className="text-sm text-muted">{action}</p>)}
          {hit.bgId ? <Link to="/guarantees/$id" params={{ id: hit.bgId }} className="text-xs font-medium text-teal">Open this guarantee</Link> : null}
        </div>
      ))}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-paper px-3 py-2">
      <div className="text-xs text-muted">{label}</div>
      <div className="num font-medium">{value}</div>
    </div>
  );
}
