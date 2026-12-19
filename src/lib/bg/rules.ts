import { addYears } from "./dates";

export type RuleLevel = "error" | "warn";

export type RuleIssue = {
  level: RuleLevel;
  field: string;
  message: string;
};

export type RulePeer = {
  bgRef: string;
  bankId: string;
  beneficiaryName: string;
  originalAmount: number;
  expiry: string;
};

export type GuaranteeCheck = {
  bgRef: string;
  direction: "issued" | "received";
  beneficiaryName: string;
  applicantName: string;
  bankId: string;
  purpose: string;
  department: string;
  originalAmount: number | null;
  issueDate: string;
  effectiveDate?: string;
  expiry: string;
  claimEnd: string;
  enforcementEnd?: string;
  marginPct?: number;
  marginMode?: "none" | "cash" | "fd" | "mixed";
  cashMarginAmount?: number;
  commissionRate?: number | null;
  requiredAmount?: number | null;
};

export type AmendmentCheck = {
  kind: "amount_enhancement" | "amount_reduction" | "expiry_extension" | "claim_extension" | "beneficiary" | "contract" | "other";
  amendmentDate: string;
  effectiveDate: string;
  amountDelta: number;
  newExpiry: string;
  newClaimEnd: string;
  newBeneficiary: string;
};

function realDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function daysBetween(from: string, to: string): number {
  const [fy, fm, fd] = from.split("-").map(Number);
  const [ty, tm, td] = to.split("-").map(Number);
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / 86_400_000);
}

function paise(value: number): boolean {
  return Number.isFinite(value) && Math.abs(value * 100 - Math.round(value * 100)) < 1e-6;
}

function push(issues: RuleIssue[], level: RuleLevel, field: string, message: string) {
  issues.push({ level, field, message });
}

export function validateGuarantee(
  input: GuaranteeCheck,
  opts?: { peers?: RulePeer[]; takenRefs?: string[]; scope?: "guarantee" | "advice"; strict?: boolean; today?: string },
): RuleIssue[] {
  const strict = opts?.strict !== false;
  const scope = opts?.scope ?? "guarantee";
  const issues: RuleIssue[] = [];
  const ref = input.bgRef.trim();
  const beneficiary = input.beneficiaryName.trim();
  const applicant = input.applicantName.trim();
  const purpose = input.purpose.trim();
  const department = input.department.trim();

  if (strict || ref) {
    if (ref.length < 3 || ref.length > 60 || !/[A-Za-z0-9]/.test(ref)) {
      push(issues, "error", "bgRef", "BG reference must be 3 to 60 characters and include a letter or number.");
    } else if (ref.toUpperCase() === "BG/NEW/001") {
      push(issues, "error", "bgRef", "BG/NEW/001 is a placeholder. Enter the reference printed on the advice.");
    } else if (opts?.takenRefs?.some((taken) => taken.toLowerCase() === ref.toLowerCase())) {
      push(issues, "error", "bgRef", "A guarantee with this reference already exists.");
    }
  }
  if ((strict || beneficiary) && beneficiary.length < 2) push(issues, "error", "beneficiaryName", "Beneficiary is required.");
  if ((strict || applicant) && applicant.length < 2) push(issues, "error", "applicantName", "Applicant is required.");
  if ((strict || purpose) && purpose.length < 3) push(issues, "error", "purpose", "Purpose must be at least 3 characters.");
  if ((strict || department) && department.length < 2) push(issues, "error", "department", "Department is required.");
  if (strict && !input.bankId) push(issues, "error", "bankId", "Choose the issuing bank.");

  const amount = input.originalAmount;
  if (amount != null || strict) {
    if (amount == null || !Number.isFinite(amount) || amount <= 0 || amount > 1e13) {
      push(issues, "error", "originalAmount", "Amount must be a positive rupee figure.");
    } else if (!paise(amount)) {
      push(issues, "error", "originalAmount", "Amount can have at most two decimal places.");
    }
  }

  const dates: [string, string, string][] = [
    ["issueDate", input.issueDate, "Issue date"],
    ["expiry", input.expiry, "Expiry"],
    ["claimEnd", input.claimEnd, "Claim end"],
  ];
  if (scope === "guarantee") dates.splice(1, 0, ["effectiveDate", input.effectiveDate ?? "", "Effective date"]);
  for (const [field, value, label] of dates) {
    if (!value && !strict) continue;
    if (!realDate(value)) push(issues, "error", field, `${label} must be a real calendar date.`);
  }

  const issueOk = realDate(input.issueDate);
  const effective = scope === "guarantee" ? input.effectiveDate ?? "" : input.issueDate;
  const effectiveOk = realDate(effective);
  const expiryOk = realDate(input.expiry);
  const claimOk = realDate(input.claimEnd);
  if (issueOk && effectiveOk && effective < input.issueDate) {
    push(issues, "error", "effectiveDate", "Effective date cannot be before the issue date.");
  }
  if (effectiveOk && expiryOk && effective > input.expiry) {
    push(issues, "error", "effectiveDate", "Effective date cannot be after expiry.");
  }
  if (issueOk && expiryOk && input.expiry < input.issueDate) {
    push(issues, "error", "expiry", "Expiry cannot be before the issue date.");
  }
  if (expiryOk && claimOk && input.claimEnd < input.expiry) {
    push(issues, "error", "claimEnd", "Claim period cannot end before contractual expiry.");
  }
  if (expiryOk && claimOk && daysBetween(input.expiry, input.claimEnd) > 365) {
    push(issues, "warn", "claimEnd", "Claim window is more than a year after expiry. Confirm that against the advice. The claim window is not the one-year enforcement period.");
  }
  if (scope === "guarantee") {
    const enforcement = input.enforcementEnd ?? "";
    if ((strict || enforcement) && !realDate(enforcement)) {
      push(issues, "error", "enforcementEnd", "Enforcement end must be a real date. It is the last day a party may sue, not the claim-lodgement date.");
    } else if (expiryOk && realDate(enforcement) && enforcement < addYears(input.expiry, 1)) {
      push(issues, "error", "enforcementEnd", "The enforcement period cannot end sooner than one year after expiry.");
    }
  }
  const today = opts?.today ?? new Date().toISOString().slice(0, 10);
  if (issueOk && input.issueDate > today) {
    push(issues, "warn", "issueDate", "Issue date is in the future.");
  }

  if (scope === "guarantee") {
    const mode = input.marginMode ?? "none";
    const pct = input.marginPct ?? 0;
    const cash = input.cashMarginAmount ?? 0;
    if (!Number.isFinite(pct) || pct < 0 || pct > 100) push(issues, "error", "marginPct", "Margin percent must be from 0 to 100.");
    if (!Number.isFinite(cash) || cash < 0) push(issues, "error", "cashMarginAmount", "Cash margin cannot be negative.");
    else if (!paise(cash)) push(issues, "error", "cashMarginAmount", "Cash margin can have at most two decimal places.");
    else if (amount != null && amount > 0 && cash > amount) push(issues, "error", "cashMarginAmount", "Cash margin cannot exceed the guarantee amount.");
    if (mode === "none" && (pct > 0 || cash > 0)) {
      push(issues, "error", "marginMode", "Margin mode is none, so margin percent and cash margin must both be zero.");
    }
    if (mode === "cash" && cash <= 0) push(issues, "error", "cashMarginAmount", "Cash margin mode needs the rupee amount the bank debited.");
    if (mode === "mixed" && (cash <= 0 || pct <= 0)) {
      push(issues, "error", "marginMode", "Mixed margin needs both a cash debit and a margin percent for the deposit.");
    }
    if (mode === "fd" && cash > 0) {
      push(issues, "error", "cashMarginAmount", "Fixed-deposit mode should not also hold a cash debit. Use mixed, or clear the cash amount.");
    }
    if (mode === "cash" && pct > 0 && amount != null && amount > 0 && Number.isFinite(cash)) {
      const expected = Math.round((amount * pct) / 100 * 100) / 100;
      if (Math.abs(expected - cash) > 1) {
        push(issues, "warn", "cashMarginAmount", "Cash margin does not match amount times margin percent. Check the debit advice.");
      }
    }
    const rate = input.commissionRate;
    if (rate != null && (!Number.isFinite(rate) || rate < 0 || rate > 20)) {
      push(issues, "error", "commissionRate", "Commission must be blank or between 0 and 20 percent.");
    }
    if (input.direction === "received") {
      const required = input.requiredAmount;
      if (strict && (required == null || !Number.isFinite(required) || required <= 0)) {
        push(issues, "error", "requiredAmount", "A received guarantee needs the cover the contract requires.");
      } else if (required != null && amount != null && required > amount) {
        push(issues, "warn", "requiredAmount", "Received face is below the cover the contract requires.");
      }
    }
  }

  if (ref && input.bankId && beneficiary && amount != null && amount > 0 && expiryOk) {
    const twin = opts?.peers?.find(
      (peer) =>
        peer.bgRef.toLowerCase() !== ref.toLowerCase() &&
        peer.bankId === input.bankId &&
        peer.beneficiaryName.trim().toLowerCase() === beneficiary.toLowerCase() &&
        peer.originalAmount === amount &&
        peer.expiry === input.expiry,
    );
    if (twin) {
      push(issues, "warn", "bgRef", `Possible duplicate of ${twin.bgRef}. Same bank, beneficiary, amount and expiry.`);
    }
  }

  return issues;
}

export function validateAmendment(input: AmendmentCheck): RuleIssue[] {
  const issues: RuleIssue[] = [];
  if (!realDate(input.amendmentDate)) push(issues, "error", "amendmentDate", "Amendment date must be a real calendar date.");
  if (!realDate(input.effectiveDate)) push(issues, "error", "effectiveDate", "Effective date must be a real calendar date.");
  if (realDate(input.amendmentDate) && realDate(input.effectiveDate) && input.effectiveDate < input.amendmentDate) {
    push(issues, "error", "effectiveDate", "An amendment cannot take effect before it is dated.");
  }
  if (input.kind === "amount_reduction" && !(input.amountDelta < 0)) {
    push(issues, "error", "amountDelta", "A reduction must be a negative amount change.");
  }
  if (input.kind === "amount_enhancement" && !(input.amountDelta > 0)) {
    push(issues, "error", "amountDelta", "An enhancement needs a positive amount.");
  }
  if (!Number.isFinite(input.amountDelta)) push(issues, "error", "amountDelta", "Amount change must be a number.");
  if (input.kind === "expiry_extension" && !realDate(input.newExpiry)) {
    push(issues, "error", "newExpiry", "An expiry extension needs the new expiry date.");
  } else if (input.newExpiry && !realDate(input.newExpiry)) {
    push(issues, "error", "newExpiry", "New expiry must be a real calendar date.");
  }
  if (input.kind === "claim_extension" && !realDate(input.newClaimEnd)) {
    push(issues, "error", "newClaimEnd", "A claim extension needs the new claim-period end.");
  } else if (input.newClaimEnd && !realDate(input.newClaimEnd)) {
    push(issues, "error", "newClaimEnd", "New claim end must be a real calendar date.");
  }
  if (realDate(input.newExpiry) && realDate(input.newClaimEnd) && input.newClaimEnd < input.newExpiry) {
    push(issues, "error", "newClaimEnd", "The new claim period cannot end before the new expiry.");
  }
  if (input.kind === "beneficiary" && input.newBeneficiary.trim().length < 2) {
    push(issues, "error", "newBeneficiary", "A beneficiary amendment needs the new beneficiary name.");
  }
  return issues;
}

export function firstError(issues: RuleIssue[]): string | null {
  return issues.find((issue) => issue.level === "error")?.message ?? null;
}
