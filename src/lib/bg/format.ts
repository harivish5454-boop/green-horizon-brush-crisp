const INR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function money(amount: number, currency = "INR"): string {
  if (!Number.isFinite(amount)) return "—";
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "INR" ? 0 : 0,
    }).format(amount);
  } catch {
    return `${currency} ${Math.round(amount).toLocaleString("en-IN")}`;
  }
}

export function compactInr(amount: number): string {
  const sign = amount < 0 ? "-" : "";
  const n = Math.abs(amount);
  if (n >= 1e7) return `${sign}₹${(n / 1e7).toFixed(2)} cr`;
  if (n >= 1e5) return `${sign}₹${(n / 1e5).toFixed(2)} L`;
  return INR.format(amount);
}

export function compact(amount: number, currency: string): string {
  if (currency === "INR") return compactInr(amount);
  return money(amount, currency);
}

export function pct(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return "—";
  return `${value.toFixed(digits)}%`;
}

export function signedPct(value: number): string {
  if (!Number.isFinite(value)) return "—";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(1)}%`;
}

export function isoDate(value: string | null | undefined): string {
  if (!value) return "—";
  const [y, m, d] = value.slice(0, 10).split("-");
  if (!y || !m || !d) return value;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${Number(d)} ${months[Number(m) - 1]} ${y}`;
}

export function csvCell(value: string | number | null | undefined): string {
  const raw = value == null ? "" : String(value);
  const guarded = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  if (/[",\n]/.test(guarded)) return `"${guarded.replace(/"/g, '""')}"`;
  return guarded;
}

export function downloadText(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function toCsv(headers: string[], rows: (string | number | null)[][]): string {
  const lines = [headers.map(csvCell).join(",")];
  for (const row of rows) lines.push(row.map(csvCell).join(","));
  return lines.join("\n");
}

export function toSpreadsheetMl(sheetName: string, headers: string[], rows: (string | number | null)[][]): string {
  const cell = (v: string | number | null, header = false) => {
    if (typeof v === "number" && Number.isFinite(v)) {
      return `<Cell><Data ss:Type="Number">${v}</Data></Cell>`;
    }
    const text = v == null ? "" : String(v);
    const safe = text
      .replace(/&/g, "&")
      .replace(/</g, "<")
      .replace(/>/g, ">");
    const style = header ? ` ss:StyleID="h"` : "";
    return `<Cell${style}><Data ss:Type="String">${safe}</Data></Cell>`;
  };
  const headerRow = `<Row>${headers.map((h) => cell(h, true)).join("")}</Row>`;
  const body = rows.map((r) => `<Row>${r.map((c) => cell(c)).join("")}</Row>`).join("");
  return `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
<Styles><Style ss:ID="h"><Font ss:Bold="1"/></Style></Styles>
<Worksheet ss:Name="${sheetName.replace(/[^\w ]/g, "").slice(0, 28) || "Report"}"><Table>
${headerRow}${body}
</Table></Worksheet></Workbook>`;
}

export const BG_TYPES = [
  ["performance", "Performance BG"],
  ["bid", "Bid Bond / EMD"],
  ["advance", "Advance Payment Guarantee"],
  ["surety", "Insurance Surety Bond"],
] as const;

export function bgTypeLabel(code: string): string {
  return BG_TYPES.find((t) => t[0] === code)?.[1] ?? code;
}

export const RELEASE_LABELS: Record<string, string> = {
  active: "Active",
  expired_claim_pending: "Expired – Claim Period Pending",
  claim_completed_confirmation: "Claim Period Completed – Confirmation Pending",
  release_requested: "Release Request Submitted",
  original_awaited: "Original BG Awaited",
  bank_processing: "Bank Processing",
  fd_lien_pending: "FD Lien Removal Pending",
  margin_refund_pending: "Margin Refund Pending",
  fully_released: "Fully Released / Closed",
  invoked_disputed: "Invoked / Disputed",
};

export const ROLE_LABELS: Record<string, string> = {
  cfo: "CFO / Administrator",
  treasury_head: "Treasury Head",
  finance_manager: "Finance Manager",
  operations: "Operations Executive",
  viewer: "Management Viewer",
};

export const STATUS_LABELS: Record<string, string> = {
  active: "Active",
  expiring: "Expiring soon",
  expired: "Expired",
  closed: "Closed / Returned",
  invoked: "Invoked",
  pending_release: "Pending release",
  disputed: "Disputed",
  cancelled: "Cancelled",
  pending_approval: "Pending approval",
};
