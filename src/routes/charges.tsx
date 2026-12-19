import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { HBars } from "@/components/charts";
import { addCharge } from "@/lib/bg/api";
import { isoDate, pct } from "@/lib/bg/format";
import { can } from "@/lib/bg/permissions";
import { useDesk } from "@/lib/bg/store";
import { useBook, useCommit, useModel, useMoney } from "@/lib/bg/use-model";

export const Route = createFileRoute("/charges")({ component: ChargesPage });

function ChargesPage() {
  const book = useBook();
  const model = useModel();
  const money = useMoney();
  const role = useDesk((s) => s.role);
  const name = useDesk((s) => s.actorName);
  const commit = useCommit();
  const [bankId, setBankId] = useState("sbi");
  const [amount, setAmount] = useState("100000");
  const [kind, setKind] = useState<"commission" | "processing" | "amendment" | "renewal" | "gst" | "other">("commission");
  const [date, setDate] = useState(model.asOf);
  const [notes, setNotes] = useState("");
  const rows = book.charges.filter((c) => c.txnDate >= model.periodStart && c.txnDate <= model.periodEnd);
  return (
    <div>
      <h1 className="font-display text-2xl">Commission and bank charges</h1>
      <p className="mb-4 max-w-3xl text-sm text-muted">
        Annualised estimate {money(model.commission.annualized)} is the run-rate of live issued guarantees. Actual debits from {isoDate(model.periodStart)} to {isoDate(model.periodEnd)} are {money(model.commission.actual)}. They are not the same number. Average card rate {pct(model.commission.avgRate, 2)}.
      </p>
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="panel p-4">
          <h2 className="mb-2 text-sm font-semibold">Annualised vs actual by bank</h2>
          <HBars data={model.commission.byBank.map((b) => ({ name: `${b.name} est.`, value: b.annualized }))} />
        </div>
        <div className="panel p-4">
          <h2 className="mb-2 text-sm font-semibold">Actual charges by month</h2>
          <HBars data={model.commission.monthly.map((m) => ({ name: m.month, value: m.amount }))} color="#0c2340" />
        </div>
      </div>
      <div className="table-wrap mt-4">
        <table className="grid-table min-w-[760px]">
          <thead><tr><th>Date</th><th>Bank</th><th>Kind</th><th>Amount INR</th><th>Note</th></tr></thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id}>
                <td className="num">{isoDate(c.txnDate)}</td>
                <td>{book.banks.find((b) => b.id === c.bankId)?.shortName}</td>
                <td className="capitalize">{c.kind}</td>
                <td className="num">{money(c.amountInr)}</td>
                <td className="text-xs text-muted">{c.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form
        className="panel mt-4 grid gap-3 p-4 md:grid-cols-5 md:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          void commit(addCharge({ data: { actor: { role, name }, bankId, txnDate: date, kind, amountInr: Number(amount), notes, bgId: "", projectId: "" } }));
        }}
      >
        <div><label className="mb-1 block text-xs text-muted">Bank</label>
          <select className="field" value={bankId} onChange={(e) => setBankId(e.target.value)}>{book.banks.map((b) => <option key={b.id} value={b.id}>{b.shortName}</option>)}</select>
        </div>
        <div><label className="mb-1 block text-xs text-muted">Kind</label>
          <select className="field" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
            {["commission", "processing", "amendment", "renewal", "gst", "other"].map((k) => <option key={k}>{k}</option>)}
          </select>
        </div>
        <div><label className="mb-1 block text-xs text-muted">Date</label><input className="field" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
        <div><label className="mb-1 block text-xs text-muted">Amount INR</label><input className="field" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
        <button className="btn btn-primary" type="submit" disabled={!can(role, "charges")}>Record actual debit</button>
        <input className="field md:col-span-5" placeholder="Bank advice reference" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </form>
    </div>
  );
}
