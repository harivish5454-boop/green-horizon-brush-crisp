import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { isoDate } from "@/lib/bg/format";
import { useBook, useModel } from "@/lib/bg/use-model";

export const Route = createFileRoute("/calendar")({ component: CalendarPage });

type Kind = "expiry" | "renewal" | "claim" | "fd";
type Item = { date: string; label: string; kind: Kind; href: string };

const TONE: Record<Kind, string> = {
  expiry: "bg-bad-soft text-bad",
  renewal: "bg-warn-soft text-warn",
  claim: "bg-good-soft text-good",
  fd: "bg-chip text-navy",
};

const LABEL: Record<Kind, string> = {
  expiry: "Expiry",
  renewal: "Renewal",
  claim: "Claim",
  fd: "FD maturity",
};

function CalendarPage() {
  const book = useBook();
  const model = useModel();
  const [cursor, setCursor] = useState(model.asOf.slice(0, 7));
  const items = useMemo(() => {
    const list: Item[] = [];
    for (const f of model.facts) {
      if (!f.exists || f.cancelled || f.outstanding <= 0) continue;
      if (model.filtered.every((x) => x.id !== f.id) && f.direction === "received") continue;
      list.push({ date: f.expiry, label: `${f.direction === "issued" ? "Expiry" : "Received expiry"} · ${f.bgRef}`, kind: "expiry", href: `/guarantees/${f.id}` });
      if (f.renewalStatus === "due" || f.renewalStatus === "in_progress") {
        list.push({ date: f.expiry, label: `Renewal due · ${f.bgRef}`, kind: "renewal", href: `/guarantees/${f.id}` });
      }
      list.push({ date: f.claimEnd, label: `Claim end · ${f.bgRef}`, kind: "claim", href: `/guarantees/${f.id}` });
    }
    for (const fd of book.fds) {
      if (fd.status === "released") continue;
      list.push({ date: fd.maturityDate, label: `FD maturity · ${fd.fdNumber}`, kind: "fd", href: "/collateral" });
    }
    for (const b of model.limits) {
      if (b.renewalDate) list.push({ date: b.renewalDate, label: `Limit renewal · ${b.shortName}`, kind: "renewal", href: "/banks" });
    }
    return list;
  }, [book.fds, model.facts, model.filtered, model.limits]);
  const [year, month] = cursor.split("-").map(Number);
  const first = new Date(Date.UTC(year, month - 1, 1));
  const startPad = first.getUTCDay();
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells = [...Array(startPad).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const monthItems = items.filter((i) => i.date.startsWith(cursor)).sort((a, b) => a.date.localeCompare(b.date) || a.kind.localeCompare(b.kind));
  const shift = (delta: number) => {
    const dt = new Date(Date.UTC(year, month - 1 + delta, 1));
    setCursor(dt.toISOString().slice(0, 7));
  };
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl">Expiry, renewal and claim calendar</h1>
          <p className="max-w-3xl text-sm text-muted">Expiry does not close a guarantee. Red is the contractual expiry, yellow is a renewal (the bank line, or a guarantee already marked due), and green is the later claim-period end. <a className="text-teal" href="/guide#calendar">How to read the colours</a></p>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn btn-ghost" onClick={() => shift(-1)}>Previous</button>
          <div className="btn btn-ghost">{cursor}</div>
          <button type="button" className="btn btn-ghost" onClick={() => shift(1)}>Next</button>
        </div>
      </div>
      <div className="mb-3 flex flex-wrap gap-2 text-xs">
        <span className={`rounded-full px-2 py-1 font-medium ${TONE.expiry}`}>Expiry</span>
        <span className={`rounded-full px-2 py-1 font-medium ${TONE.renewal}`}>Renewal</span>
        <span className={`rounded-full px-2 py-1 font-medium ${TONE.claim}`}>Claim</span>
        <span className={`rounded-full px-2 py-1 font-medium ${TONE.fd}`}>FD maturity</span>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="panel p-3">
          <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <div key={d} className="py-1">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, i) => {
              const iso = day ? `${cursor}-${String(day).padStart(2, "0")}` : "";
              const hits = day ? items.filter((item) => item.date === iso) : [];
              const kinds = [...new Set(hits.map((h) => h.kind))];
              return (
                <div key={i} className="min-h-20 rounded-lg border border-line bg-white p-1 text-xs">
                  <div className="num text-muted">{day ?? ""}</div>
                  <div className="mt-1 space-y-0.5">
                    {kinds.slice(0, 3).map((kind) => (
                      <div key={kind} className={`truncate rounded px-1 py-0.5 text-[10px] font-medium ${TONE[kind]}`}>{LABEL[kind]}</div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="panel p-4">
          <h2 className="mb-2 text-sm font-semibold">This month</h2>
          <ul className="space-y-2 text-sm">
            {monthItems.map((item) => (
              <li key={`${item.date}-${item.kind}-${item.label}`}>
                <a href={item.href} className="flex gap-2">
                  <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${item.kind === "expiry" ? "bg-bad" : item.kind === "renewal" ? "bg-warn" : item.kind === "claim" ? "bg-good" : "bg-navy"}`} />
                  <span>
                    <span className="num text-xs text-muted">{isoDate(item.date)} · {LABEL[item.kind]}</span>
                    <div>{item.label}</div>
                  </span>
                </a>
              </li>
            ))}
            {monthItems.length === 0 ? <li className="text-muted">Nothing dated this month.</li> : null}
          </ul>
        </div>
      </div>
    </div>
  );
}
