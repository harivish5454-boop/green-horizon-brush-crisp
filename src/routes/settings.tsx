import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { createGuarantee, extractGuaranteePdf, saveAlert, saveSettings } from "@/lib/bg/api";
import { BG_TYPES } from "@/lib/bg/format";
import { parseGuaranteePdf, type PdfDraft, type PdfFound } from "@/lib/bg/pdf-advice";
import { can } from "@/lib/bg/permissions";
import { firstError, validateGuarantee } from "@/lib/bg/rules";
import { addYears } from "@/lib/bg/dates";
import { useDesk } from "@/lib/bg/store";
import { useBook, useCommit } from "@/lib/bg/use-model";
import type { GuaranteeRow } from "@/lib/bg/types";

export const Route = createFileRoute("/settings")({ component: SettingsPage });

function SettingsPage() {
  const book = useBook();
  const role = useDesk((s) => s.role);
  const name = useDesk((s) => s.actorName);
  const commit = useCommit();
  const s = book.settings;
  const [caps, setCaps] = useState({
    utilWarnPct: s.utilWarnPct,
    utilCriticalPct: s.utilCriticalPct,
    maxBankConcentrationPct: s.maxBankConcentrationPct,
    maxProjectBgRatio: s.maxProjectBgRatio,
  });
  const [form, setForm] = useState<AddForm | null>(null);
  const [later, setLater] = useState<{ fileName: string; draft: PdfDraft }[]>([]);
  const [waiting, setWaiting] = useState<File[]>([]);
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  const allowed = can(role, "settings");
  const guarantees = useMemo(
    () => [...book.guarantees].sort((a, b) => a.bgRef.localeCompare(b.bgRef)),
    [book.guarantees],
  );

  async function openPdf(file: File): Promise<boolean> {
    if (file.size > 6_000_000) {
      toast.error(`${file.name} is over 6 MB.`);
      return false;
    }
    setReading(true);
    try {
      const contentB64 = await fileToBase64(file);
      const result = await extractGuaranteePdf({ data: { fileName: file.name, contentB64 } });
      if (!result.ok) {
        toast.error(result.error);
        return false;
      }
      const parsed = parseGuaranteePdf(result.text, book.banks, file.name, book.projects);
      const [first, ...rest] = parsed;
      if (!first) {
        toast.error("Nothing that looks like a guarantee was found in that PDF.");
        return false;
      }
      setForm(fromDraft(first, file.name));
      if (rest.length) setLater((current) => [...rest.map((draft) => ({ fileName: file.name, draft })), ...current]);
      return true;
    } finally {
      setReading(false);
    }
  }

  async function beginPdfCheck(files: File[]) {
    let rest = files;
    while (rest.length) {
      const file = rest[0];
      rest = rest.slice(1);
      setWaiting(rest);
      if (await openPdf(file)) return;
    }
    setWaiting([]);
  }

  function patchForm(patch: Partial<AddForm>) {
    setForm((current) => current ? { ...current, ...patch } : current);
  }

  async function addGuarantee(allowDuplicate: boolean) {
    if (!form || saving) return;
    setSaving(true);
    const amount = numOrNull(form.originalAmount);
    const required = numOrNull(form.requiredAmount);
    const commission = numOrNull(form.commissionRate);
    const marginPct = numOrNull(form.marginPct) ?? 0;
    const cashMargin = numOrNull(form.cashMarginAmount) ?? 0;
    const peers = book.guarantees.map((row) => ({
      bgRef: row.bgRef,
      bankId: row.bankId,
      beneficiaryName: row.beneficiaryName,
      originalAmount: row.originalAmount,
      expiry: row.originalExpiry,
    }));
    const blocked = firstError(validateGuarantee({
      bgRef: form.bgRef,
      direction: form.direction,
      beneficiaryName: form.beneficiaryName,
      applicantName: form.applicantName,
      bankId: form.bankId,
      purpose: form.purpose,
      department: form.department,
      originalAmount: amount,
      issueDate: form.issueDate,
      effectiveDate: form.effectiveDate,
      expiry: form.expiry,
      claimEnd: form.claimEnd,
      enforcementEnd: form.enforcementEnd,
      marginPct,
      marginMode: form.marginMode,
      cashMarginAmount: cashMargin,
      commissionRate: commission,
      requiredAmount: form.direction === "received" ? required : null,
    }, { peers, takenRefs: peers.map((row) => row.bgRef), strict: true }));
    if (blocked) {
      toast.error(blocked);
      setSaving(false);
      return;
    }
    const result = await createGuarantee({
      data: {
        actor: { role, name },
        bgRef: form.bgRef.trim(),
        direction: form.direction,
        beneficiaryName: form.beneficiaryName.trim(),
        applicantName: form.applicantName.trim(),
        bankId: form.bankId,
        branch: "",
        bgType: form.bgType,
        purpose: form.purpose.trim(),
        projectId: form.projectId,
        department: form.department.trim(),
        originalAmount: amount ?? 0,
        currency: "INR",
        issueDate: form.issueDate,
        effectiveDate: form.effectiveDate,
        expiry: form.expiry,
        claimEnd: form.claimEnd,
        enforcementEnd: form.enforcementEnd,
        instrument: form.instrument,
        marginPct,
        marginMode: form.marginMode,
        cashMarginAmount: cashMargin,
        commissionRate: commission,
        staffId: "",
        remarks: form.remarks,
        requiredAmount: form.direction === "received" ? required : null,
        allowDuplicate,
      },
    });
    if (!result.ok && result.error.startsWith("Possible duplicate") && !allowDuplicate) {
      setSaving(false);
      if (window.confirm(`${result.error}\n\nAdd it anyway? It still needs a checker.`)) void addGuarantee(true);
      return;
    }
    const ok = await commit(result);
    setSaving(false);
    if (!ok) return;
    if (later.length) {
      const [next, ...rest] = later;
      setLater(rest);
      setForm(fromDraft(next.draft, next.fileName));
      return;
    }
    const more = waiting;
    setForm(null);
    setWaiting([]);
    if (more.length) void beginPdfCheck(more);
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-2xl">Master data and settings</h1>
        <p className="text-sm text-muted">Alerts are saved on each guarantee. A bank line or a project cap is not an alert on one BG.</p>
      </div>
      <section className="panel p-4">
        <h2 className="text-sm font-semibold">Alert policy, one guarantee at a time</h2>
        <p className="mt-1 mb-3 max-w-3xl text-sm text-muted">
          An alert opens in the exception centre only for the guarantee you edit. Expiry days: how many days before that BG's contractual expiry the item appears. Claim days: the same for the claim-period end. Commission %: an item appears when that BG's rate is at or above the number. Leave commission blank to turn the commission alert off for that BG. Zero days turns the date alert off. Nothing here changes any other guarantee.
        </p>
        <div className="table-wrap max-h-[28rem] overflow-auto">
          <table className="grid-table min-w-[760px]">
            <thead>
              <tr>
                <th>Guarantee</th>
                <th>Expiry alert (days)</th>
                <th>Claim alert (days)</th>
                <th>Commission alert %</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {guarantees.map((g) => <AlertRow key={g.id} guarantee={g} />)}
            </tbody>
          </table>
        </div>
      </section>
      <form
        className="panel grid gap-3 p-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          void commit(saveSettings({
            data: {
              actor: { role, name },
              ...caps,
              maxCollateralPct: s.maxCollateralPct,
              highCommissionPct: s.highCommissionPct,
              maxBgTypePct: s.maxBgTypePct,
              reminderDays: s.reminderDays,
            },
          }));
        }}
      >
        <h2 className="sm:col-span-2 text-sm font-semibold">Bank and project caps</h2>
        <p className="sm:col-span-2 text-sm text-muted">These describe a whole bank line or a project, so they cannot sit on one guarantee. Watch and critical on the bank page use the utilisation percents.</p>
        {([
          ["utilWarnPct", "Bank utilisation watch %"],
          ["utilCriticalPct", "Bank utilisation critical %"],
          ["maxBankConcentrationPct", "Max share of issued book with one bank %"],
          ["maxProjectBgRatio", "Max BG-to-contract %"],
        ] as const).map(([key, label]) => (
          <label key={key} className="text-sm">
            <span className="mb-1 block text-xs text-muted">{label}</span>
            <input className="field" type="number" step="0.01" value={caps[key]} disabled={!allowed} onChange={(e) => setCaps({ ...caps, [key]: Number(e.target.value) })} />
          </label>
        ))}
        <button className="btn btn-primary sm:col-span-2 w-fit" type="submit" disabled={!allowed}>Save caps</button>
      </form>
      <section id="add-bg" className="panel scroll-mt-24 p-4">
        <h2 className="mb-2 text-sm font-semibold">Add a guarantee from a PDF</h2>
        <p className="mb-3 text-sm text-muted">
          Upload the bank advice. The tracker reads the particulars it can, then shows them here so you can change anything that is wrong before the guarantee is added. It stays out of exposure until a different checker approves it. A scan with no text cannot be read. Amounts are Indian rupees.
        </p>
        <input
          type="file"
          accept="application/pdf,.pdf"
          multiple
          disabled={reading || form != null || !can(role, "import")}
          onChange={(e) => {
            const files = [...(e.target.files ?? [])];
            e.target.value = "";
            void beginPdfCheck(files);
          }}
        />
        {reading ? <p className="mt-2 text-sm text-muted">Reading the PDF…</p> : null}
        {waiting.length || later.length ? <p className="mt-2 text-xs text-muted">{waiting.length + later.length} more to add after this one.</p> : null}
        {form ? (
          <DraftForm
            form={form}
            banks={book.banks}
            projects={book.projects}
            saving={saving}
            onPatch={patchForm}
            onCancel={() => { setForm(null); setLater([]); setWaiting([]); }}
            onSave={() => void addGuarantee(false)}
          />
        ) : null}
      </section>
      <section className="grid gap-3 md:grid-cols-3">
        <Master title="Banks" rows={book.banks.map((b) => `${b.name} · ${b.branch}`)} />
        <Master title="Projects" rows={book.projects.map((p) => `${p.code} · ${p.name}`)} />
        <Master title="Counterparties" rows={book.counterparties.map((c) => `${c.name} · ${c.kind}`)} />
      </section>
      <p className="text-xs text-muted">BG types: {BG_TYPES.map((t) => t[1]).join(", ")}.</p>
    </div>
  );
}

function AlertRow({ guarantee }: { guarantee: GuaranteeRow }) {
  const role = useDesk((s) => s.role);
  const name = useDesk((s) => s.actorName);
  const commit = useCommit();
  const [expiryDays, setExpiryDays] = useState(String(guarantee.alertExpiryDays));
  const [claimDays, setClaimDays] = useState(String(guarantee.alertClaimDays));
  const [commission, setCommission] = useState(guarantee.alertCommissionPct == null ? "" : String(guarantee.alertCommissionPct));
  const editable = can(role, "remark") || can(role, "settings");
  return (
    <tr>
      <td>
        <div className="font-medium">{guarantee.bgRef}</div>
        <div className="text-xs text-muted">{guarantee.beneficiaryName}</div>
      </td>
      <td><input className="field h-9" inputMode="numeric" value={expiryDays} disabled={!editable} onChange={(e) => setExpiryDays(e.target.value)} aria-label={`Expiry alert for ${guarantee.bgRef}`} /></td>
      <td><input className="field h-9" inputMode="numeric" value={claimDays} disabled={!editable} onChange={(e) => setClaimDays(e.target.value)} aria-label={`Claim alert for ${guarantee.bgRef}`} /></td>
      <td><input className="field h-9" inputMode="decimal" value={commission} disabled={!editable} placeholder="Off" onChange={(e) => setCommission(e.target.value)} aria-label={`Commission alert for ${guarantee.bgRef}`} /></td>
      <td>
        <button
          type="button"
          className="btn btn-ghost h-9"
          disabled={!editable}
          onClick={() => {
            const expiry = Number(expiryDays);
            const claim = Number(claimDays);
            const commissionPct = commission.trim() === "" ? null : Number(commission);
            if (!Number.isInteger(expiry) || expiry < 0 || expiry > 365 || !Number.isInteger(claim) || claim < 0 || claim > 365) {
              toast.error("Days must be a whole number from 0 to 365.");
              return;
            }
            if (commissionPct != null && (!Number.isFinite(commissionPct) || commissionPct < 0 || commissionPct > 20)) {
              toast.error("Commission alert must be blank or between 0 and 20.");
              return;
            }
            void commit(saveAlert({ data: { actor: { role, name }, bgId: guarantee.id, expiryDays: expiry, claimDays: claim, commissionPct } }));
          }}
        >
          Save
        </button>
      </td>
    </tr>
  );
}


type AddForm = {
  fileName: string;
  bgRef: string;
  direction: "issued" | "received";
  beneficiaryName: string;
  applicantName: string;
  bankId: string;
  bgType: PdfDraft["bgType"];
  purpose: string;
  department: string;
  projectId: string;
  originalAmount: string;
  issueDate: string;
  effectiveDate: string;
  expiry: string;
  claimEnd: string;
  enforcementEnd: string;
  instrument: "paper" | "ebg";
  marginPct: string;
  marginMode: "none" | "cash" | "fd" | "mixed";
  cashMarginAmount: string;
  commissionRate: string;
  requiredAmount: string;
  remarks: string;
  found: PdfFound;
};

function fromDraft(draft: PdfDraft, fileName: string): AddForm {
  return {
    fileName,
    bgRef: draft.bgRef,
    direction: draft.direction,
    beneficiaryName: draft.beneficiaryName,
    applicantName: draft.applicantName,
    bankId: draft.bankId,
    bgType: draft.bgType,
    purpose: draft.purpose,
    department: draft.department,
    projectId: draft.projectId,
    originalAmount: draft.originalAmount == null ? "" : String(Math.round(draft.originalAmount)),
    issueDate: draft.issueDate,
    effectiveDate: draft.issueDate,
    expiry: draft.expiry,
    claimEnd: draft.claimEnd,
    enforcementEnd: /^\d{4}-\d{2}-\d{2}$/.test(draft.expiry) ? addYears(draft.expiry, 1) : "",
    instrument: "paper",
    marginPct: "0",
    marginMode: "none",
    cashMarginAmount: "0",
    commissionRate: "",
    requiredAmount: "",
    remarks: "",
    found: draft.found,
  };
}

function numOrNull(value: string): number | null {
  if (value.trim() === "") return null;
  const amount = Number(value.replace(/,/g, ""));
  return Number.isFinite(amount) ? amount : null;
}

function sourceNote(found: boolean | undefined): string {
  return found ? "Read from the PDF. Change it if it is wrong." : "Not on the PDF. Enter it.";
}

function DraftForm({
  form,
  banks,
  projects,
  saving,
  onPatch,
  onCancel,
  onSave,
}: {
  form: AddForm;
  banks: { id: string; name: string }[];
  projects: { id: string; name: string; code: string }[];
  saving: boolean;
  onPatch: (patch: Partial<AddForm>) => void;
  onCancel: () => void;
  onSave: () => void;
}) {
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      <p className="sm:col-span-2 text-xs text-muted">{form.fileName}. Change any particular before adding this guarantee.</p>
      <Field label="BG reference" note={sourceNote(form.found.bgRef)}>
        <input className="field" value={form.bgRef} onChange={(e) => onPatch({ bgRef: e.target.value })} />
      </Field>
      <Field label="Issued or received" note={sourceNote(form.found.direction)}>
        <select className="field" value={form.direction} onChange={(e) => onPatch({ direction: e.target.value as AddForm["direction"] })}>
          <option value="issued">Issued</option>
          <option value="received">Received</option>
        </select>
      </Field>
      <Field label="Beneficiary" note={sourceNote(form.found.beneficiaryName)}>
        <input className="field" value={form.beneficiaryName} onChange={(e) => onPatch({ beneficiaryName: e.target.value })} />
      </Field>
      <Field label="Applicant" note={sourceNote(form.found.applicantName)}>
        <input className="field" value={form.applicantName} onChange={(e) => onPatch({ applicantName: e.target.value })} />
      </Field>
      <Field label="Bank" note={sourceNote(form.found.bankId)}>
        <select className="field" value={form.bankId} onChange={(e) => onPatch({ bankId: e.target.value })}>
          <option value="">Select a bank</option>
          {banks.map((bank) => <option key={bank.id} value={bank.id}>{bank.name}</option>)}
        </select>
      </Field>
      <Field label="Type" note={sourceNote(form.found.bgType)}>
        <select className="field" value={form.bgType} onChange={(e) => onPatch({ bgType: e.target.value as AddForm["bgType"] })}>
          {BG_TYPES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </Field>
      <Field label="Purpose" note={sourceNote(form.found.purpose)} wide>
        <input className="field" value={form.purpose} onChange={(e) => onPatch({ purpose: e.target.value })} />
      </Field>
      <Field label="Project" note={sourceNote(form.found.projectId)}>
        <select className="field" value={form.projectId} onChange={(e) => onPatch({ projectId: e.target.value })}>
          <option value="">Unallocated</option>
          {projects.map((project) => <option key={project.id} value={project.id}>{project.code} · {project.name}</option>)}
        </select>
      </Field>
      <Field label="Department" note={sourceNote(form.found.department)}>
        <input className="field" value={form.department} onChange={(e) => onPatch({ department: e.target.value })} />
      </Field>
      <Field label="Amount (INR)" note={sourceNote(form.found.originalAmount)}>
        <input className="field" inputMode="decimal" value={form.originalAmount} onChange={(e) => onPatch({ originalAmount: e.target.value })} />
      </Field>
      <Field label="Issue date" note={sourceNote(form.found.issueDate)}>
        <input className="field" type="date" value={form.issueDate} onChange={(e) => onPatch({ issueDate: e.target.value, effectiveDate: form.effectiveDate || e.target.value })} />
      </Field>
      <Field label="Effective date" note={sourceNote(form.found.issueDate)}>
        <input className="field" type="date" value={form.effectiveDate} onChange={(e) => onPatch({ effectiveDate: e.target.value })} />
      </Field>
      <Field label="Expiry" note={sourceNote(form.found.expiry)}>
        <input className="field" type="date" value={form.expiry} onChange={(e) => onPatch({ expiry: e.target.value })} />
      </Field>
      <Field label="Claim end" note={sourceNote(form.found.claimEnd)}>
        <input className="field" type="date" value={form.claimEnd} onChange={(e) => onPatch({ claimEnd: e.target.value })} />
      </Field>
      <Field label="Enforcement end" note="Not on the PDF. One year after expiry unless the advice says otherwise.">
        <input className="field" type="date" value={form.enforcementEnd} onChange={(e) => onPatch({ enforcementEnd: e.target.value })} />
      </Field>
      <Field label="Instrument" note="Not on the PDF.">
        <select className="field" value={form.instrument} onChange={(e) => onPatch({ instrument: e.target.value as AddForm["instrument"] })}>
          <option value="paper">Paper original</option>
          <option value="ebg">e-BG on NeSL</option>
        </select>
      </Field>
      <Field label="Margin %" note="Not on the PDF.">
        <input className="field" value={form.marginPct} onChange={(e) => onPatch({ marginPct: e.target.value })} />
      </Field>
      <Field label="Margin mode" note="Not on the PDF.">
        <select className="field" value={form.marginMode} onChange={(e) => onPatch({ marginMode: e.target.value as AddForm["marginMode"] })}>
          <option value="none">None</option>
          <option value="cash">Cash</option>
          <option value="fd">Fixed deposit</option>
          <option value="mixed">Cash and FD</option>
        </select>
      </Field>
      <Field label="Cash margin (INR)" note="Not on the PDF.">
        <input className="field" value={form.cashMarginAmount} onChange={(e) => onPatch({ cashMarginAmount: e.target.value })} />
      </Field>
      <Field label="Commission % (blank uses the bank card)" note="Not on the PDF.">
        <input className="field" value={form.commissionRate} onChange={(e) => onPatch({ commissionRate: e.target.value })} />
      </Field>
      {form.direction === "received" ? (
        <Field label="Required cover (INR)" note="Not on the PDF.">
          <input className="field" value={form.requiredAmount} onChange={(e) => onPatch({ requiredAmount: e.target.value })} />
        </Field>
      ) : null}
      <Field label="Remarks" note="Optional." wide>
        <input className="field" value={form.remarks} onChange={(e) => onPatch({ remarks: e.target.value })} />
      </Field>
      <div className="sm:col-span-2 flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" disabled={saving} onClick={onSave}>{saving ? "Adding…" : "Add this guarantee"}</button>
        <button type="button" className="btn btn-ghost" disabled={saving} onClick={onCancel}>Discard</button>
      </div>
    </div>
  );
}

function Field({ label, note, wide, children }: { label: string; note: string; wide?: boolean; children: ReactNode }) {
  return (
    <label className={wide ? "sm:col-span-2 text-sm" : "text-sm"}>
      <span className="mb-1 block text-xs text-muted">{label}</span>
      {children}
      <span className="mt-1 block text-[11px] text-muted">{note}</span>
    </label>
  );
}

function fileToBase64(file: File): Promise<string> {
  return file.arrayBuffer().then((buffer) => {
    const bytes = new Uint8Array(buffer);
    let binary = "";
    const step = 0x8000;
    for (let i = 0; i < bytes.length; i += step) binary += String.fromCharCode(...bytes.subarray(i, i + step));
    return btoa(binary);
  });
}

function Master({ title, rows }: { title: string; rows: string[] }) {
  return (
    <div className="panel p-4">
      <h2 className="mb-2 text-sm font-semibold">{title}</h2>
      <ul className="space-y-1 text-sm text-muted">{rows.map((row) => <li key={row}>{row}</li>)}</ul>
    </div>
  );
}