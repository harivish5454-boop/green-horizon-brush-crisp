import { bgTypeLabel, downloadText, isoDate, money, toCsv, toSpreadsheetMl } from "./format";
import type { Fact } from "./types";

const HEADERS = [
  "BG reference",
  "Internal ID",
  "Direction",
  "Beneficiary",
  "Applicant",
  "Counterparty",
  "Bank",
  "Branch",
  "Type",
  "Purpose",
  "Project",
  "Department",
  "Original amount",
  "Currency",
  "Face",
  "Invoked",
  "Released",
  "Outstanding",
  "Outstanding INR",
  "Issue date",
  "Expiry",
  "Claim period end",
  "Operational status",
  "Contractual status",
  "Claim status",
  "Renewal",
  "Document",
  "Release",
  "Margin %",
  "Collateral INR",
  "Commission rate",
  "Annualised commission INR",
  "Owner",
  "Demo record",
  "Remarks",
];

function rows(facts: Fact[]) {
  return facts.map((f) => [
    f.bgRef,
    f.id,
    f.direction,
    f.beneficiary,
    f.applicant,
    f.counterparty,
    f.bankName,
    f.branch,
    bgTypeLabel(f.bgType),
    f.purpose,
    f.projectName,
    f.department,
    f.originalAmount,
    f.currency,
    f.face,
    f.invoked,
    f.released,
    f.outstanding,
    f.outstandingInr,
    f.issueDate,
    f.expiry,
    f.claimEnd,
    f.operational,
    f.contractual,
    f.claimStatus,
    f.renewalStatus,
    f.docStatus,
    f.releaseLabel,
    f.marginPct,
    f.collateralInr,
    f.commissionRate,
    f.annualizedInr,
    f.staffName,
    f.isDemo ? "demo" : "live entry",
    f.remarks,
  ]);
}

export function exportRegister(facts: Fact[], kind: "csv" | "xls") {
  const data = rows(facts);
  const stamp = new Date().toISOString().slice(0, 10);
  if (kind === "csv") {
    downloadText(`bank-guarantee-tracker-${stamp}.csv`, toCsv(HEADERS, data), "text/csv;charset=utf-8");
    return;
  }
  downloadText(
    `bank-guarantee-tracker-${stamp}.xls`,
    toSpreadsheetMl("BG Register", HEADERS, data),
    "application/vnd.ms-excel",
  );
}

export function exportTable(name: string, headers: string[], data: (string | number | null)[][], kind: "csv" | "xls") {
  const stamp = new Date().toISOString().slice(0, 10);
  const safe = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  if (kind === "csv") downloadText(`${safe}-${stamp}.csv`, toCsv(headers, data), "text/csv;charset=utf-8");
  else downloadText(`${safe}-${stamp}.xls`, toSpreadsheetMl(name, headers, data), "application/vnd.ms-excel");
}

export function printReport() {
  window.print();
}

export function factLine(f: Fact) {
  return `${f.bgRef} · ${money(f.outstanding, f.currency)} · exp ${isoDate(f.expiry)}`;
}
