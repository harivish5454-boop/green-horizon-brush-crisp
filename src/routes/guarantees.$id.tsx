import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Pill, StatusPill } from "@/components/bits";
import { addDocument, getDocumentFile, saveAlert, saveRemark, submitAmendment, submitMovement } from "@/lib/bg/api";
import { bgTypeLabel, isoDate, money, pct } from "@/lib/bg/format";
import { can } from "@/lib/bg/permissions";
import { firstError, validateAmendment } from "@/lib/bg/rules";
import { useDesk } from "@/lib/bg/store";
import { useBook, useCommit, useModel } from "@/lib/bg/use-model";

export const Route = createFileRoute("/guarantees/$id")({ component: DetailPage });

const TABS = ["General", "Validity", "Financial", "Documents", "Activity"] as const;

function DetailPage() {
  const { id } = Route.useParams();
  const book = useBook();
  const model = useModel();
  const fact = model.facts.find((f) => f.id === id);
  const [tab, setTab] = useState<(typeof TABS)[number]>("General");
  if (!fact) {
    return <p className="text-sm">This guarantee is not in the book for the selected as-of date. <Link to="/register">Back to the register</Link></p>;
  }
  const amendments = book.amendments.filter((a) => a.bgId === id);
  const movements = book.movements.filter((m) => m.bgId === id);
  const docs = book.documents.filter((d) => d.bgId === id);
  const events = book.events.filter((e) => e.bgId === id);
  const fds = book.fds.filter((f) => f.linkedBgId === id);
  const charges = book.charges.filter((c) => c.bgId === id);
  return (
    <div>
      <Link to="/register" className="text-xs font-medium text-teal">Register</Link>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl">{fact.bgRef}</h1>
          <p className="text-sm text-muted">{fact.id} · {fact.isDemo ? "Demo record" : "Live entry"} · {fact.bankName}, {fact.branch}</p>
        </div>
        <div className="flex gap-2">
          <StatusPill bucket={fact.statusBucket} />
          <Pill tone={fact.direction === "issued" ? "info" : "neutral"}>{fact.direction}</Pill>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t} type="button" className={`btn h-9 ${tab === t ? "btn-primary" : "btn-ghost"}`} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>
      <div className="panel mt-4 p-4">
        {tab === "General" ? <General factId={id} /> : null}
        {tab === "Validity" ? (
          <div className="space-y-3 text-sm">
            <Grid rows={[
              ["Issue", isoDate(fact.issueDate)],
              ["Effective", isoDate(fact.effectiveDate)],
              ["Expiry", isoDate(fact.expiry)],
              ["Claim period end", isoDate(fact.claimEnd)],
              ["Contractual status", fact.contractual],
              ["Claim status", fact.claimStatus],
              ["Renewal", fact.renewalStatus],
            ]} />
            <h3 className="font-semibold">Amendments</h3>
            {amendments.map((a) => (
              <p key={a.id}>{a.amendmentRef} · {a.kind.replaceAll("_", " ")} · {a.approvalStatus} · effective {isoDate(a.effectiveDate)} · delta {a.amountDelta} {a.notes}</p>
            ))}
            {amendments.length === 0 ? <p className="text-muted">No amendments.</p> : null}
            <AmendForm bgId={id} />
          </div>
        ) : null}
        {tab === "Financial" ? (
          <div className="space-y-3 text-sm">
            <Grid rows={[
              ["Original", money(fact.originalAmount, fact.currency)],
              ["Current face", money(fact.face, fact.currency)],
              ["Invoked", money(fact.invoked, fact.currency)],
              ["Released", money(fact.released, fact.currency)],
              ["Outstanding", money(fact.outstanding, fact.currency)],
              ["INR equivalent", money(fact.outstandingInr, "INR")],
              ["Margin", `${pct(fact.marginPct, 0)} · ${fact.marginMode}`],
              ["Cash blocked", money(fact.cashInr, "INR")],
              ["FD lien", money(fact.fdInr, "INR")],
              ["Commission", `${fact.commissionRate}% ${fact.commissionFrequency} on ${fact.commissionBasis}`],
              ["Annualised", money(fact.annualizedInr, "INR")],
              ["Required cover", fact.requiredAmount == null ? "—" : money(fact.requiredAmount, fact.currency)],
              ["Coverage", fact.coveragePct == null ? "—" : pct(fact.coveragePct)],
            ]} />
            <h3 className="font-semibold">Linked deposits</h3>
            {fds.map((f) => <p key={f.id}>{f.fdNumber} · lien {money(f.lienAmount, f.currency)} · {f.status} · matures {isoDate(f.maturityDate)}</p>)}
            <h3 className="font-semibold">Recorded charges</h3>
            {charges.map((c) => <p key={c.id}>{isoDate(c.txnDate)} · {c.kind} · {money(c.amountInr, "INR")} · {c.notes}</p>)}
            {charges.length === 0 ? <p className="text-muted">No debits tagged to this BG. Bank-level debits may still exist.</p> : null}
            <MovementForm bgId={id} />
          </div>
        ) : null}
        {tab === "Documents" ? <Docs bgId={id} docs={docs} /> : null}
        {tab === "Activity" ? (
          <ol className="space-y-2 text-sm">
            <li>{isoDate(fact.issueDate)} · Created and issued · original {money(fact.originalAmount, fact.currency)}</li>
            {events.map((e) => <li key={e.id}>{isoDate(e.eventDate)} · {e.title} · {e.detail}</li>)}
            {amendments.map((a) => <li key={a.id}>{isoDate(a.amendmentDate)} · Amendment {a.amendmentRef} ({a.approvalStatus})</li>)}
            {movements.map((m) => <li key={m.id}>{isoDate(m.txnDate)} · {m.kind.replaceAll("_", " ")} {money(m.amount, fact.currency)} ({m.approvalStatus}) · {m.notes}</li>)}
          </ol>
        ) : null}
      </div>
    </div>
  );
}

function Grid({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="grid gap-2 sm:grid-cols-2">
      {rows.map(([k, v]) => (
        <div key={k} className="rounded-lg bg-paper px-3 py-2">
          <dt className="text-xs text-muted">{k}</dt>
          <dd className="num">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function General({ factId }: { factId: string }) {
  const model = useModel();
  const fact = model.facts.find((f) => f.id === factId)!;
  const role = useDesk((s) => s.role);
  const name = useDesk((s) => s.actorName);
  const commit = useCommit();
  const [remarks, setRemarks] = useState(fact.remarks);
  const [renewal, setRenewal] = useState(fact.renewalStatus);
  const [doc, setDoc] = useState(fact.docStatus);
  const [expiryDays, setExpiryDays] = useState(String(fact.alertExpiryDays));
  const [claimDays, setClaimDays] = useState(String(fact.alertClaimDays));
  const [commissionAlert, setCommissionAlert] = useState(fact.alertCommissionPct == null ? "" : String(fact.alertCommissionPct));
  return (
    <div className="space-y-3 text-sm">
      <Grid rows={[
        ["Beneficiary", fact.beneficiary],
        ["Applicant", fact.applicant],
        ["Counterparty", fact.counterparty || "—"],
        ["Bank", `${fact.bankName}, ${fact.branch}`],
        ["Type", bgTypeLabel(fact.bgType)],
        ["Purpose", fact.purpose],
        ["Project", fact.projectName],
        ["Department", fact.department],
        ["Owner", fact.staffName || "Unassigned"],
        ["Document", fact.docStatus],
        ["Instrument", fact.instrument === "ebg" ? "e-BG on NeSL" : "Paper original"],
        ["Enforcement end", fact.enforcementEnd || "Not recorded"],
        ["Release", fact.releaseLabel],
        ["Operational", fact.operational.replaceAll("_", " ")],
      ]} />
      <label className="block">
        <span className="mb-1 block text-xs text-muted">Remarks</span>
        <textarea className="field h-24 py-2" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
      </label>
      <div className="grid gap-2 sm:grid-cols-2">
        <label><span className="mb-1 block text-xs text-muted">Renewal status</span>
          <select className="field" value={renewal} onChange={(e) => setRenewal(e.target.value)}>
            {["not_due", "due", "in_progress", "renewed", "waived"].map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label><span className="mb-1 block text-xs text-muted">Original document</span>
          <select className="field" value={doc} onChange={(e) => setDoc(e.target.value)}>
            {["with_beneficiary", "with_bank", "with_us", "returned", "not_lodged"].map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
      </div>
      <button
        type="button"
        className="btn btn-primary"
        disabled={!can(role, "remark")}
        onClick={() => void commit(saveRemark({ data: { actor: { role, name }, bgId: fact.id, remarks, renewalStatus: renewal, docStatus: doc } }))}
      >
        Save notes
      </button>
      <div className="grid gap-2 border-t border-line pt-3 sm:grid-cols-3">
        <label><span className="mb-1 block text-xs text-muted">Expiry alert (days)</span>
          <input className="field" value={expiryDays} onChange={(e) => setExpiryDays(e.target.value)} />
        </label>
        <label><span className="mb-1 block text-xs text-muted">Claim alert (days)</span>
          <input className="field" value={claimDays} onChange={(e) => setClaimDays(e.target.value)} />
        </label>
        <label><span className="mb-1 block text-xs text-muted">Commission alert % (blank = off)</span>
          <input className="field" value={commissionAlert} onChange={(e) => setCommissionAlert(e.target.value)} />
        </label>
      </div>
      <p className="text-xs text-muted">These three numbers apply only to {fact.bgRef}. They do not change the rest of the book.</p>
      <button
        type="button"
        className="btn btn-ghost"
        disabled={!can(role, "remark") && !can(role, "settings")}
        onClick={() => {
          const expiry = Number(expiryDays);
          const claim = Number(claimDays);
          const commissionPct = commissionAlert.trim() === "" ? null : Number(commissionAlert);
          if (!Number.isInteger(expiry) || !Number.isInteger(claim) || expiry < 0 || claim < 0 || (commissionPct != null && !Number.isFinite(commissionPct))) return;
          void commit(saveAlert({ data: { actor: { role, name }, bgId: fact.id, expiryDays: expiry, claimDays: claim, commissionPct } }));
        }}
      >
        Save this BG's alerts
      </button>
    </div>
  );
}

function AmendForm({ bgId }: { bgId: string }) {
  const role = useDesk((s) => s.role);
  const name = useDesk((s) => s.actorName);
  const commit = useCommit();
  const model = useModel();
  const [ref, setRef] = useState(`AMD-${bgId}-NEW`);
  const [kind, setKind] = useState<"amount_enhancement" | "amount_reduction" | "expiry_extension" | "claim_extension" | "beneficiary" | "contract" | "other">("expiry_extension");
  const [delta, setDelta] = useState("0");
  const [expiry, setExpiry] = useState("");
  const [claim, setClaim] = useState("");
  const issues = validateAmendment({
    kind,
    amendmentDate: model.asOf,
    effectiveDate: model.asOf,
    amountDelta: Number(delta),
    newExpiry: expiry,
    newClaimEnd: claim,
    newBeneficiary: "",
  });
  return (
    <form
      className="grid gap-2 border-t border-line pt-3 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        const blocked = firstError(issues);
        if (blocked) {
          toast.error(blocked);
          return;
        }
        void commit(submitAmendment({
          data: {
            actor: { role, name },
            bgId,
            amendmentRef: ref,
            kind,
            amendmentDate: model.asOf,
            effectiveDate: model.asOf,
            amountDelta: Number(delta) || 0,
            newExpiry: expiry,
            newClaimEnd: claim,
            newBeneficiary: "",
            notes: "Submitted from the guarantee file.",
          },
        }));
      }}
    >
      <h3 className="sm:col-span-2 font-semibold">New amendment</h3>
      <input className="field" value={ref} onChange={(e) => setRef(e.target.value)} aria-label="Amendment reference" />
      <select className="field" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
        {["amount_enhancement", "amount_reduction", "expiry_extension", "claim_extension", "beneficiary", "contract", "other"].map((k) => <option key={k}>{k}</option>)}
      </select>
      <input className="field" value={delta} onChange={(e) => setDelta(e.target.value)} aria-label="Amount delta" placeholder="Amount delta, negative for a reduction" />
      <input className="field" type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} aria-label="New expiry" />
      <input className="field" type="date" value={claim} onChange={(e) => setClaim(e.target.value)} aria-label="New claim end" />
      {issues.filter((issue) => issue.level === "error").map((issue) => (
        <p key={issue.message} className="text-sm text-bad sm:col-span-2">{issue.message}</p>
      ))}
      <button className="btn btn-primary" type="submit" disabled={!can(role, "amend")}>Submit amendment</button>
    </form>
  );
}

function MovementForm({ bgId }: { bgId: string }) {
  const role = useDesk((s) => s.role);
  const name = useDesk((s) => s.actorName);
  const commit = useCommit();
  const model = useModel();
  const [kind, setKind] = useState<"partial_invocation" | "invocation" | "partial_release" | "full_release" | "cancellation">("partial_release");
  const [amount, setAmount] = useState("");
  return (
    <form
      className="grid gap-2 border-t border-line pt-3 sm:grid-cols-3"
      onSubmit={(e) => {
        e.preventDefault();
        const figure = Number(amount);
        if (!Number.isFinite(figure) || figure <= 0) {
          toast.error("Enter a positive rupee amount.");
          return;
        }
        void commit(submitMovement({ data: { actor: { role, name }, bgId, txnDate: model.asOf, kind, amount: figure, notes: "Submitted from the guarantee file." } }));
      }}
    >
      <h3 className="sm:col-span-3 font-semibold">Invocation or partial release</h3>
      <select className="field" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
        {["partial_release", "full_release", "partial_invocation", "invocation", "cancellation"].map((k) => <option key={k}>{k}</option>)}
      </select>
      <input className="field" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount in BG currency" aria-label="Movement amount" />
      <button className="btn btn-primary" type="submit" disabled={!can(role, "amend") && !can(role, "release")}>Submit for approval</button>
    </form>
  );
}

function Docs({ bgId, docs }: { bgId: string; docs: { id: string; title: string; docType: string; fileName: string; notes: string; hasFile: boolean }[] }) {
  const role = useDesk((s) => s.role);
  const name = useDesk((s) => s.actorName);
  const commit = useCommit();
  const [title, setTitle] = useState("");
  const [docType, setDocType] = useState<"original" | "amendment" | "advice" | "fd" | "renewal" | "closure">("advice");
  const [notes, setNotes] = useState("");
  const [fileName, setFileName] = useState("");
  const [contentB64, setContentB64] = useState("");
  return (
    <div className="space-y-3 text-sm">
      {docs.map((d) => (
        <div key={d.id} className="flex flex-wrap items-center justify-between gap-2">
          <div><div className="font-medium">{d.title}</div><div className="text-xs text-muted">{d.docType} · {d.fileName || "metadata only"} · {d.notes}</div></div>
          {d.hasFile ? <button type="button" className="btn btn-ghost h-9" onClick={() => void downloadDoc(d.id)}>Download</button> : null}
        </div>
      ))}
      {docs.length === 0 ? <p className="text-muted">No documents on this guarantee yet.</p> : null}
      <form
        className="grid gap-2 border-t border-line pt-3"
        onSubmit={(e) => {
          e.preventDefault();
          void commit(addDocument({ data: { actor: { role, name }, bgId, docType, title, fileName, notes, contentB64 } }));
        }}
      >
        <input className="field" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <select className="field" value={docType} onChange={(e) => setDocType(e.target.value as typeof docType)}>
          {["original", "amendment", "advice", "fd", "renewal", "closure"].map((t) => <option key={t}>{t}</option>)}
        </select>
        <input className="field" placeholder="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
        <input
          type="file"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setFileName(file.name);
            if (file.size > 400_000) {
              setContentB64("");
              setNotes((n) => n || "File was larger than 400 KB, so only the name was stored.");
              return;
            }
            const reader = new FileReader();
            reader.onload = () => setContentB64(String(reader.result || "").split(",")[1] || "");
            reader.readAsDataURL(file);
          }}
        />
        <button className="btn btn-primary w-fit" type="submit" disabled={!can(role, "remark")}>Attach</button>
      </form>
    </div>
  );
}

async function downloadDoc(id: string) {
  const res = await getDocumentFile({ data: { id } });
  if (!res.ok || !res.contentB64) return;
  const bytes = Uint8Array.from(atob(res.contentB64), (c) => c.charCodeAt(0));
  const blob = new Blob([bytes]);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = res.fileName || "document";
  a.click();
  URL.revokeObjectURL(url);
}
