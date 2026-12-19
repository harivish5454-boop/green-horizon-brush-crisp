import type { ReactNode } from "react";
import { STATUS_LABELS } from "@/lib/bg/format";

export function Pill({ tone, children }: { tone: "good" | "warn" | "bad" | "info" | "neutral"; children: ReactNode }) {
  const cls = {
    good: "bg-good-soft text-good",
    warn: "bg-warn-soft text-warn",
    bad: "bg-bad-soft text-bad",
    info: "bg-teal-soft text-teal",
    neutral: "bg-chip text-muted",
  }[tone];
  return <span className={`pill ${cls}`}>{children}</span>;
}

export function statusTone(bucket: string): "good" | "warn" | "bad" | "info" | "neutral" {
  if (bucket === "active") return "good";
  if (bucket === "expiring") return "warn";
  if (bucket === "expired" || bucket === "invoked" || bucket === "disputed") return "bad";
  if (bucket === "pending_release" || bucket === "pending_approval") return "info";
  return "neutral";
}

export function StatusPill({ bucket }: { bucket: string }) {
  return <Pill tone={statusTone(bucket)}>{STATUS_LABELS[bucket] ?? bucket}</Pill>;
}

export function FieldLabel({ children }: { children: ReactNode }) {
  return <label className="mb-1 block text-xs font-medium text-muted">{children}</label>;
}

export function SectionTitle({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      {action}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="px-4 py-8 text-center text-sm text-muted">{children}</p>;
}
