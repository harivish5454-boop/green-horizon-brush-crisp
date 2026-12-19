import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { RegisterTable } from "@/components/register-table";
import { exportRegister } from "@/lib/bg/export-client";
import { useDesk } from "@/lib/bg/store";
import { useModel } from "@/lib/bg/use-model";

export const Route = createFileRoute("/register")({ component: RegisterPage });

function RegisterPage() {
  const model = useModel();
  const setFilters = useDesk((s) => s.setFilters);
  const filters = useDesk((s) => s.filters);
  const [picked, setPicked] = useState<string[]>([]);
  const chosen = model.filtered.filter((f) => picked.includes(f.id));
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl">BG register</h1>
          <p className="text-sm text-muted">Search, filter and export the live book. Closed guarantees stay visible. Original amounts are never replaced by amendments.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn btn-ghost" disabled={!chosen.length} onClick={() => exportRegister(chosen, "xls")}>Export selected</button>
          <button type="button" className="btn btn-ghost" onClick={() => exportRegister(model.filtered, "csv")}>Export view</button>
        </div>
      </div>
      <div className="mb-3">
        <input className="field max-w-md" placeholder="Beneficiary or applicant" aria-label="Party" value={filters.party} onChange={(e) => setFilters({ party: e.target.value })} />
      </div>
      <RegisterTable facts={model.filtered} selectable selected={picked} onSelected={setPicked} />
    </div>
  );
}
