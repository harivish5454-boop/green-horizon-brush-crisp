import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Pill } from "@/components/bits";
import { saveException } from "@/lib/bg/api";
import { bgTypeLabel, isoDate } from "@/lib/bg/format";
import { can } from "@/lib/bg/permissions";
import { useDesk } from "@/lib/bg/store";
import { useCommit, useModel, useMoney } from "@/lib/bg/use-model";
import type { ExceptionItem } from "@/lib/bg/types";

export const Route = createFileRoute("/exceptions")({ component: ExceptionPage });

function ExceptionPage() {
  const model = useModel();
  const money = useMoney();
  const role = useDesk((s) => s.role);
  const name = useDesk((s) => s.actorName);
  const commit = useCommit();
  const [priority, setPriority] = useState("all");
  const [category, setCategory] = useState("all");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const categories = useMemo(() => [...new Set(model.exceptions.map((e) => e.category))], [model.exceptions]);
  const rows = model.exceptions.filter((e) => {
    if (priority !== "all" && e.priority !== priority) return false;
    if (category !== "all" && e.category !== category) return false;
    if (status !== "all" && e.status !== status) return false;
    if (q && !`${e.bgRef} ${e.bankName} ${e.projectName} ${e.category}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });
  return (
    <div>
      <h1 className="font-display text-2xl">Exception centre</h1>
      <p className="mb-4 max-w-3xl text-sm text-muted">
        Control room for breaks in policy and items that need a person. It is not an error log. Resolving a note records the conversation and does not change the rupee exposure — the guarantee, limit or lien still has to be fixed. {rows.length} items in view. <a className="text-teal" href="/guide#exceptions">How this works</a>
      </p>
      <div className="mb-3 grid gap-2 sm:grid-cols-4">
        <select className="field" value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Priority">
          <option value="all">All priorities</option>
          {["critical", "high", "medium", "low"].map((p) => <option key={p}>{p}</option>)}
        </select>
        <select className="field" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
          <option value="all">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="field" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Exception status">
          <option value="all">All statuses</option>
          {["open", "acknowledged", "in_progress", "resolved"].map((s) => <option key={s}>{s}</option>)}
        </select>
        <input className="field" placeholder="BG reference" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search exceptions" />
      </div>
      <div className="space-y-2">
        {rows.map((item) => <Card key={item.id} item={item} money={money} canEdit={can(role, "exceptions")} onSave={(patch) => commit(saveException({ data: { actor: { role, name }, id: item.id, status: patch.status, remarks: patch.remarks, assignee: patch.assignee } }))} />)}
        {rows.length === 0 ? <p className="panel p-6 text-sm text-muted">No exceptions in this slice.</p> : null}
      </div>
    </div>
  );
}

function Card({
  item,
  money,
  canEdit,
  onSave,
}: {
  item: ExceptionItem;
  money: (n: number) => string;
  canEdit: boolean;
  onSave: (patch: { status: "open" | "acknowledged" | "in_progress" | "resolved"; remarks: string; assignee: string }) => void;
}) {
  const [status, setStatus] = useState(item.status);
  const [remarks, setRemarks] = useState(item.remarks);
  const tone = item.priority === "critical" ? "bad" : item.priority === "high" ? "warn" : item.priority === "medium" ? "info" : "neutral";
  return (
    <article className="panel p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone={tone}>{item.priority}</Pill>
            <span className="text-sm font-semibold">{item.category}</span>
          </div>
          <div className="mt-1 text-sm">
            {item.bgId ? <Link to="/guarantees/$id" params={{ id: item.bgId }} className="font-medium">{item.bgRef}</Link> : item.bgRef}
            {" · "}{item.bankName} · {item.projectName} · {bgTypeLabel(item.bgType)}
          </div>
        </div>
        <div className="text-right text-sm">
          <div className="num font-medium">{item.impactInr ? money(item.impactInr) : "—"}</div>
          <div className="text-xs text-muted">{item.deadline ? isoDate(item.deadline) : "No date"} · {item.staffName}</div>
        </div>
      </div>
      <p className="mt-2 text-sm text-muted">{item.action}</p>
      <div className="mt-3 grid gap-2 md:grid-cols-[160px_1fr_auto]">
        <select className="field" value={status} disabled={!canEdit} onChange={(e) => setStatus(e.target.value)}>
          {["open", "acknowledged", "in_progress", "resolved"].map((s) => <option key={s}>{s}</option>)}
        </select>
        <input className="field" value={remarks} disabled={!canEdit} placeholder="Remark" onChange={(e) => setRemarks(e.target.value)} />
        <button type="button" className="btn btn-primary" disabled={!canEdit} onClick={() => onSave({ status: status as "open", remarks, assignee: item.assignee || item.staffName })}>Save</button>
      </div>
    </article>
  );
}
