export type PdfBank = { id: string; name: string; shortName: string };

export type PdfFound = {
  bgRef: boolean;
  direction: boolean;
  beneficiaryName: boolean;
  applicantName: boolean;
  bankId: boolean;
  bgType: boolean;
  purpose: boolean;
  department: boolean;
  projectId: boolean;
  originalAmount: boolean;
  issueDate: boolean;
  expiry: boolean;
  claimEnd: boolean;
};

export type PdfDraft = {
  bgRef: string;
  direction: "issued" | "received";
  beneficiaryName: string;
  applicantName: string;
  bankId: string;
  bgType: "performance" | "bid" | "advance" | "surety";
  purpose: string;
  department: string;
  projectId: string;
  originalAmount: number | null;
  currency: "INR";
  issueDate: string;
  expiry: string;
  claimEnd: string;
  warnings: string[];
  found: PdfFound;
};

export type PdfProject = { id: string; name: string; code: string };

const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

function iso(year: number, month: number, day: number): string {
  if (year < 100) year += year >= 70 ? 1900 : 2000;
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1990 || year > 2100) return "";
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (dt.getUTCMonth() !== month - 1) return "";
  return dt.toISOString().slice(0, 10);
}

function addDays(date: string, days: number): string {
  const [year, month, day] = date.split("-").map(Number);
  const dt = new Date(Date.UTC(year, month - 1, day + days));
  return dt.toISOString().slice(0, 10);
}

export function parseLooseDate(raw: string): string {
  const text = raw.trim();
  const isoHit = text.match(/\b(20\d{2}|19\d{2})-(\d{2})-(\d{2})\b/);
  if (isoHit) return iso(Number(isoHit[1]), Number(isoHit[2]), Number(isoHit[3]));
  const word = text.match(/\b(\d{1,2})(?:st|nd|rd|th)?[ ./-]+([A-Za-z]{3,9})[ ./-]+(\d{2,4})\b/);
  if (word) {
    const month = MONTHS[word[2].slice(0, 3).toLowerCase()];
    if (month) return iso(Number(word[3]), month, Number(word[1]));
  }
  const numeric = text.match(/\b(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})\b/);
  if (numeric) return iso(Number(numeric[3]), Number(numeric[2]), Number(numeric[1]));
  return "";
}

function after(text: string, labels: string[]): string {
  const re = new RegExp(`(?:${labels.map((label) => label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\s*[:\\-]?\\s*([^\\n\\r]{1,180})`, "i");
  return re.exec(text)?.[1]?.replace(/\s+/g, " ").trim() ?? "";
}

function amountFrom(text: string): number | null {
  const labeled = after(text, [
    "guarantee amount",
    "bg amount",
    "amount of guarantee",
    "for a sum of",
    "sum of rs",
    "sum of inr",
    "amount rs",
    "amount",
  ]);
  const source = labeled || text;
  const found = [...source.matchAll(/(?:₹|rs\.?|inr)\s*([0-9][0-9,]*(?:\.\d{1,2})?)/gi)];
  const pool = found.length ? found.map((hit) => hit[1]) : labeled ? [labeled] : [];
  const numbers = pool
    .map((value) => Number(value.replace(/[^\d.]/g, "")))
    .filter((value) => Number.isFinite(value) && value >= 1000);
  if (!numbers.length) return null;
  return Math.max(...numbers);
}

function bgTypeOf(text: string): { bgType: PdfDraft["bgType"]; found: boolean } {
  if (/surety|insurance bond|\bisb\b/i.test(text)) return { bgType: "surety", found: true };
  if (/bid bond|earnest|emd\b|bid security/i.test(text)) return { bgType: "bid", found: true };
  if (/advance payment|advance bg|mobilisation advance/i.test(text)) return { bgType: "advance", found: true };
  if (/performance|retention|security deposit/i.test(text)) return { bgType: "performance", found: true };
  return { bgType: "performance", found: false };
}

function bankOf(text: string, banks: PdfBank[]): { id: string; found: boolean } {
  const lowered = text.toLowerCase();
  const ranked = [...banks].sort((a, b) => b.name.length - a.name.length);
  for (const bank of ranked) {
    if (lowered.includes(bank.name.toLowerCase()) || lowered.includes(bank.shortName.toLowerCase())) return { id: bank.id, found: true };
  }
  return { id: banks[0]?.id ?? "", found: false };
}

function projectOf(text: string, projects: PdfProject[]): { id: string; found: boolean } {
  const lowered = text.toLowerCase();
  const ranked = [...projects].sort((a, b) => b.name.length - a.name.length);
  for (const project of ranked) {
    const code = project.code.trim();
    if (code.length >= 4 && new RegExp(`\\b${code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(text)) return { id: project.id, found: true };
    if (project.name.length >= 8 && lowered.includes(project.name.toLowerCase())) return { id: project.id, found: true };
  }
  return { id: "", found: false };
}

function referencesIn(text: string): string[] {
  const found = [...text.matchAll(/\b((?:RBG|BG)[/\-][A-Z0-9][A-Z0-9/\-]{3,48})\b/gi)].map((hit) => hit[1].toUpperCase());
  return [...new Set(found)];
}

function oneDraft(chunk: string, banks: PdfBank[], projects: PdfProject[], fileName: string, fallbackRef: string): PdfDraft {
  const warnings: string[] = [];
  const refs = referencesIn(chunk);
  const labeledRef = after(chunk, ["guarantee no", "guarantee number", "bg no", "bg number", "bg ref", "bank guarantee no", "guarantee no."]);
  const labeledRefHit = labeledRef.match(/\b(?:RBG|BG)[/\-][A-Z0-9][A-Z0-9/\-]{3,48}\b/i)?.[0] ?? "";
  const bgRefFound = Boolean(refs[0] || labeledRefHit);
  const bgRef = (refs[0] || labeledRefHit || fallbackRef).toUpperCase();
  const beneficiaryRaw = after(chunk, ["in favour of", "beneficiary name", "beneficiary"]).replace(/[,.].*$/, "").trim();
  const applicantRaw = after(chunk, ["applicant name", "on behalf of", "applicant", "customer name"]).replace(/[,.].*$/, "").trim();
  const issueRaw = after(chunk, ["date of issue", "issue date", "issued on", "date of issuance"]);
  const expiryRaw = after(chunk, ["date of expiry", "expiry date", "valid up to", "valid upto", "valid till", "validity date", "expiry"]);
  const claimRaw = after(chunk, ["claim period up to", "claim period upto", "claim expiry", "claim date", "last date for lodgement of claim", "last date of claim", "claim end"]);
  const issueDate = issueRaw ? parseLooseDate(issueRaw) : "";
  const expiry = expiryRaw ? parseLooseDate(expiryRaw) : "";
  let claimEnd = claimRaw ? parseLooseDate(claimRaw) : "";
  const claimFound = Boolean(claimEnd);
  if (!claimEnd && expiry) {
    claimEnd = addDays(expiry, 90);
    warnings.push("Claim end was not on the PDF. Suggested as 90 days after expiry.");
  }
  const originalAmount = amountFrom(chunk);
  const bank = bankOf(chunk, banks);
  const project = projectOf(chunk, projects);
  const typed = bgTypeOf(chunk);
  const purposeRaw = after(chunk, ["purpose", "towards", "for the purpose of"]);
  const departmentRaw = after(chunk, ["department", "division", "business unit"]).replace(/[,.].*$/, "").trim();
  const received = /received from|bg received|vendor bg|guarantee received/i.test(chunk);
  const directionFound = received || /in favour of|bank guarantee/i.test(chunk);
  return {
    bgRef: bgRef.slice(0, 60),
    direction: received ? "received" : "issued",
    beneficiaryName: beneficiaryRaw.slice(0, 160),
    applicantName: (applicantRaw || "Ceigall Infra").slice(0, 160),
    bankId: bank.id,
    bgType: typed.bgType,
    purpose: (purposeRaw || `Imported from ${fileName}`).slice(0, 400),
    department: (departmentRaw || "Treasury").slice(0, 80),
    projectId: project.id,
    originalAmount,
    currency: "INR",
    issueDate,
    expiry,
    claimEnd,
    warnings,
    found: {
      bgRef: bgRefFound,
      direction: directionFound,
      beneficiaryName: Boolean(beneficiaryRaw),
      applicantName: Boolean(applicantRaw),
      bankId: bank.found,
      bgType: typed.found,
      purpose: Boolean(purposeRaw),
      department: Boolean(departmentRaw),
      projectId: project.found,
      originalAmount: originalAmount != null,
      issueDate: Boolean(issueDate),
      expiry: Boolean(expiry),
      claimEnd: claimFound,
    },
  };
}

export function parseGuaranteePdf(text: string, banks: PdfBank[], fileName: string, projects: PdfProject[] = []): PdfDraft[] {
  const clean = text.replace(/\u0000/g, " ").replace(/[ \t]+\n/g, "\n");
  const refs = referencesIn(clean);
  if (refs.length <= 1) return [oneDraft(clean, banks, projects, fileName, "BG/NEW/001")];
  return refs.map((ref) => {
    const at = clean.toUpperCase().indexOf(ref);
    const chunk = clean.slice(Math.max(0, at - 500), at + 900);
    return oneDraft(chunk, banks, projects, fileName, ref);
  });
}
