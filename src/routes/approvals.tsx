import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Pill } from "@/components/bits";
import { decideApproval } from "@/lib/bg/api";
import { canApprove } from "@/lib/bg/permissions";
import { useDesk } from "@/lib/bg/store";
import { useBook, useCommit } from "@/lib/bg/use-model";

export const Route = createFileRoute("/approvals")({ component: ApprovalsPage });

function ApprovalsPage() {
  const book = useBook();
  const role = useDesk((s) => s.role);
  const name = useDesk((s) => s.actorName);
  const commit = useCommit();
  const [remarks, setRemarks] = useState("Reviewed against the bank advice.");
  const pending = book.approvals.filter((a) => a.status === "pending");
  const done = book.approvals.filter((a) => a.status !== "pending").slice(0, 12);
  return (
    <div>
      <h1 className="font-display text-2xl">Maker-checker approvals</h1>
      <p className="mb-4 max-w-3xl text-sm text-muted">
        You are acting as {name}. A checker cannot approve their own request. Switch the role in the sidebar to the other approver. This switcher is a demonstration control, not authentication.
      </p>
      <label className="mb-3 block text-sm">
        <span className="mb-1 block text-xs text-muted">Decision remark</span>
        <input className="field max-w-xl" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
      </label>
      <div className="space-y-2">
        {pending.map((a) => {
          const allowed = canApprove(role, a.makerRole);
          return (
            <article key={a.id} className="panel p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Pill tone="warn">Pending</Pill>
                <span className="font-medium">{a.action.replaceAll("_", " ")}</span>
                <span className="text-sm text-muted">{a.entityType} · {a.entityId}</span>
              </div>
              <p className="mt-2 text-sm">Maker {a.makerName} ({a.makerRole}). {a.remarks}</p>
              <p className="mt-1 text-xs text-muted">Before {a.beforeJson || "—"} · After {a.afterJson || "—"}</p>
              <div className="mt-3 flex gap-2">
                <button type="button" className="btn btn-primary" disabled={!allowed} onClick={() => void commit(decideApproval({ data: { actor: { role, name }, approvalId: a.id, decision: "approved", remarks } }))}>Approve</button>
                <button type="button" className="btn btn-ghost" disabled={!allowed} onClick={() => void commit(decideApproval({ data: { actor: { role, name }, approvalId: a.id, decision: "rejected", remarks } }))}>Reject</button>
              </div>
            </article>
          );
        })}
        {pending.length === 0 ? <p className="text-sm text-muted">Nothing is waiting.</p> : null}
      </div>
      <h2 className="mt-6 mb-2 text-sm font-semibold">Recent decisions</h2>
      <ul className="space-y-1 text-sm text-muted">
        {done.map((a) => <li key={a.id}>{a.status} · {a.action} · {a.checkerName || a.makerName}</li>)}
      </ul>
    </div>
  );
}
