import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { toast } from "sonner";
import { FieldLabel } from "@/components/bits";
import { createGuarantee } from "@/lib/bg/api";
import { BG_TYPES } from "@/lib/bg/format";
import { firstError, validateGuarantee } from "@/lib/bg/rules";
import { useBook, useCommit } from "@/lib/bg/use-model";
import { useDesk } from "@/lib/bg/store";

const NEED: Record<string, string> = {
  bgRef: "BG reference",
  beneficiaryName: "beneficiary",
  applicantName: "applicant",
  purpose: "purpose",
  department: "department",
  bankId: "bank",
  originalAmount: "amount",
  issueDate: "issue date",
  effectiveDate: "effective date",
  expiry: "expiry",
  claimEnd: "claim end",
  enforcementEnd: "enforcement end",
  requiredAmount: "required cover",
  marginPct: "margin percent",
  cashMarginAmount: "cash margin",
  marginMode: "margin mode",
  commissionRate: "commission",
};

const empty = {
  bgRef: "",
  direction: "issued" as "issued" | "received",
  beneficiaryName: "",
  applicantName: "Ceigall Infra",
  bankId: "sbi",
  bgType: "performance" as const,
  purpose: "",
  projectId: "nh48",
  department: "Highways",
  originalAmount: "",
  currency: "INR" as const,
  issueDate: "2026-12-14",
  effectiveDate: "2026-12-14",
  expiry: "2027-12-14",
  claimEnd: "2028-03-14",
  enforcementEnd: "2028-12-14",
  instrument: "paper" as "paper" | "ebg",
  marginPct: "0",
  marginMode: "none" as const,
  cashMarginAmount: "0",
  commissionRate: "",
  staffId: "st-fm",
  remarks: "",
  requiredAmount: "",
};

export function BgComposer() {
  const open = useDesk((s) => s.composer);
  const setOpen = useDesk((s) => s.setComposer);
  const role = useDesk((s) => s.role);
  const actorName = useDesk((s) => s.actorName);
  const book = useBook();
  const commit = useCommit();
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<typeof empty>) => setForm((f) => ({ ...f, ...patch }));
  const typed = (value: string, blank: number | null) => (value.trim() === "" ? blank : Number(value.replace(/,/g, "")));
  const amount = typed(form.originalAmount, null);
  const required = typed(form.requiredAmount, null);
  const commission = typed(form.commissionRate, null);
  const marginPct = typed(form.marginPct, 0);
  const cashMargin = typed(form.cashMarginAmount, 0);
  const check = {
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
    marginPct: marginPct ?? 0,
    marginMode: form.marginMode,
    cashMarginAmount: cashMargin ?? 0,
    commissionRate: commission,
    requiredAmount: form.direction === "received" ? required : null,
  };
  const peers = book.guarantees.map((row) => ({
    bgRef: row.bgRef,
    bankId: row.bankId,
    beneficiaryName: row.beneficiaryName,
    originalAmount: row.originalAmount,
    expiry: row.originalExpiry,
  }));
  const takenRefs = book.guarantees.map((row) => row.bgRef);
  const live = validateGuarantee(check, { peers, takenRefs, strict: false });
  const gate = validateGuarantee(check, { peers, takenRefs, strict: true });
  const unmet = gate.filter((issue) => issue.level === "error" && !live.some((shown) => shown.message === issue.message));

  async function submit(allowDuplicate: boolean) {
    const blocked = firstError(gate);
    if (blocked) {
      toast.error(blocked);
      return;
    }
    setBusy(true);
    const result = await createGuarantee({
      data: {
        actor: { role, name: actorName },
        bgRef: form.bgRef,
        direction: form.direction,
        beneficiaryName: form.beneficiaryName,
        applicantName: form.applicantName,
        bankId: form.bankId,
        branch: "",
        bgType: form.bgType,
        purpose: form.purpose,
        projectId: form.projectId,
        department: form.department,
        originalAmount: amount ?? 0,
        currency: form.currency,
        issueDate: form.issueDate,
        effectiveDate: form.effectiveDate,
        expiry: form.expiry,
        claimEnd: form.claimEnd,
        enforcementEnd: form.enforcementEnd,
        instrument: form.instrument,
        marginPct: marginPct ?? 0,
        marginMode: form.marginMode,
        cashMarginAmount: cashMargin ?? 0,
        commissionRate: commission,
        staffId: form.staffId,
        remarks: form.remarks,
        requiredAmount: form.direction === "received" ? required : null,
        allowDuplicate,
      },
    });
    setBusy(false);
    if (!result.ok && result.error.startsWith("Possible duplicate") && !allowDuplicate) {
      if (window.confirm(`${result.error}\n\nSave it anyway?`)) void submit(true);
      return;
    }
    const ok = await commit(result);
    if (ok) {
      setForm(empty);
      setOpen(false);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy/40" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[min(720px,calc(100%-24px))] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-2xl bg-card p-5 shadow-xl">
          <Dialog.Title className="font-display text-xl">New bank guarantee</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted">
            The record is saved immediately but stays out of exposure until a different checker approves it.
          </Dialog.Description>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <FieldLabel>BG reference</FieldLabel>
              <input className="field" value={form.bgRef} onChange={(e) => set({ bgRef: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Issued or received</FieldLabel>
              <select className="field" value={form.direction} onChange={(e) => set({ direction: e.target.value as "issued" | "received" })}>
                <option value="issued">Issued — our contingent liability</option>
                <option value="received">Received — counterparty protection</option>
              </select>
            </div>
            <div>
              <FieldLabel>Beneficiary</FieldLabel>
              <input className="field" value={form.beneficiaryName} onChange={(e) => set({ beneficiaryName: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Applicant</FieldLabel>
              <input className="field" value={form.applicantName} onChange={(e) => set({ applicantName: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Issuing bank</FieldLabel>
              <select className="field" value={form.bankId} onChange={(e) => set({ bankId: e.target.value })}>
                {book.banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <FieldLabel>Type</FieldLabel>
              <select className="field" value={form.bgType} onChange={(e) => set({ bgType: e.target.value as typeof form.bgType })}>
                {BG_TYPES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <FieldLabel>Purpose</FieldLabel>
              <input className="field" value={form.purpose} onChange={(e) => set({ purpose: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Project</FieldLabel>
              <select className="field" value={form.projectId} onChange={(e) => set({ projectId: e.target.value })}>
                <option value="">Unallocated</option>
                {book.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <FieldLabel>Department</FieldLabel>
              <input className="field" value={form.department} onChange={(e) => set({ department: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Original amount</FieldLabel>
              <input className="field num" inputMode="decimal" value={form.originalAmount} onChange={(e) => set({ originalAmount: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Amount currency</FieldLabel>
              <input className="field" value="INR — Indian rupees" readOnly aria-label="Currency" />
            </div>
            <div>
              <FieldLabel>Issue date</FieldLabel>
              <input className="field" type="date" value={form.issueDate} onChange={(e) => set({ issueDate: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Effective date</FieldLabel>
              <input className="field" type="date" value={form.effectiveDate} onChange={(e) => set({ effectiveDate: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Expiry</FieldLabel>
              <input className="field" type="date" value={form.expiry} onChange={(e) => set({ expiry: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Claim period end</FieldLabel>
              <input className="field" type="date" value={form.claimEnd} onChange={(e) => set({ claimEnd: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Enforcement end</FieldLabel>
              <input className="field" type="date" value={form.enforcementEnd} onChange={(e) => set({ enforcementEnd: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Instrument</FieldLabel>
              <select className="field" value={form.instrument} onChange={(e) => set({ instrument: e.target.value as "paper" | "ebg" })}>
                <option value="paper">Paper original</option>
                <option value="ebg">e-BG on NeSL</option>
              </select>
            </div>
            <div>
              <FieldLabel>Margin %</FieldLabel>
              <input className="field" value={form.marginPct} onChange={(e) => set({ marginPct: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Margin mode</FieldLabel>
              <select className="field" value={form.marginMode} onChange={(e) => set({ marginMode: e.target.value as typeof form.marginMode })}>
                <option value="none">None</option>
                <option value="cash">Cash</option>
                <option value="fd">Fixed deposit</option>
                <option value="mixed">Cash and FD</option>
              </select>
            </div>
            <div>
              <FieldLabel>Cash margin amount</FieldLabel>
              <input className="field" value={form.cashMarginAmount} onChange={(e) => set({ cashMarginAmount: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Commission % p.a. (blank = bank card)</FieldLabel>
              <input className="field" value={form.commissionRate} onChange={(e) => set({ commissionRate: e.target.value })} />
            </div>
            {form.direction === "received" ? (
              <div>
                <FieldLabel>Required BG amount</FieldLabel>
                <input className="field" value={form.requiredAmount} onChange={(e) => set({ requiredAmount: e.target.value })} />
              </div>
            ) : null}
            <div className="sm:col-span-2">
              <FieldLabel>Remarks</FieldLabel>
              <input className="field" value={form.remarks} onChange={(e) => set({ remarks: e.target.value })} />
            </div>
            <div className="sm:col-span-2 rounded-xl border border-line p-3">
              <p className="text-xs font-semibold">Validation rules</p>
              {live.length === 0 && unmet.length === 0 ? <p className="mt-1 text-sm text-good">All validation rules passed.</p> : null}
              {unmet.length ? (
                <p className="mt-1 text-sm text-muted">
                  Still required: {[...new Set(unmet.map((issue) => NEED[issue.field] ?? issue.field))].join(", ")}.
                </p>
              ) : null}
              <ul className="mt-1 space-y-1 text-sm">
                {live.map((issue) => (
                  <li key={`${issue.field}-${issue.message}`} className={issue.level === "error" ? "text-bad" : "text-warn"}>{issue.message}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <Dialog.Close className="btn btn-ghost">Cancel</Dialog.Close>
            <button type="button" className="btn btn-primary" disabled={busy || firstError(gate) != null} onClick={() => void submit(false)}>Submit for approval</button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
