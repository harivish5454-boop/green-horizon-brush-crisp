export function todayIso(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function parseIso(iso: string): number {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return Date.UTC(y, (m || 1) - 1, d || 1);
}

export function formatIso(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  return formatIso(parseIso(iso) + days * 86400000);
}

export function addMonths(iso: string, months: number): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + months, 1));
  const last = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth() + 1, 0)).getUTCDate();
  dt.setUTCDate(Math.min(d, last));
  return dt.toISOString().slice(0, 10);
}

export function addYears(iso: string, years: number): string {
  return addMonths(iso, years * 12);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((parseIso(to) - parseIso(from)) / 86400000);
}

export function fyOf(iso: string): string {
  const [y, m] = iso.slice(0, 10).split("-").map(Number);
  const start = m >= 4 ? y : y - 1;
  return `${start}-${String(start + 1).slice(2)}`;
}

export function fyBounds(fy: string): { start: string; end: string } | null {
  if (!fy || fy === "all") return null;
  const startYear = Number(fy.slice(0, 4));
  if (!Number.isFinite(startYear)) return null;
  return { start: `${startYear}-04-01`, end: `${startYear + 1}-03-31` };
}

export function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

export function quarterKey(iso: string): string {
  const [y, m] = iso.split("-").map(Number);
  const q = Math.floor((m - 1) / 3) + 1;
  return `${y}-Q${q}`;
}

export function fyKey(iso: string): string {
  return fyOf(iso);
}
