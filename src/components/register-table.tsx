import { useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { StatusPill } from "@/components/bits";
import { bgTypeLabel, isoDate, money } from "@/lib/bg/format";
import type { Fact } from "@/lib/bg/types";

type Key = "bgRef" | "outstandingInr" | "expiry" | "operational" | "bankShort" | "beneficiary";

export function RegisterTable({
  facts,
  pageSize = 12,
  selectable = false,
  selected,
  onSelected,
}: {
  facts: Fact[];
  pageSize?: number;
  selectable?: boolean;
  selected?: string[];
  onSelected?: (ids: string[]) => void;
}) {
  const navigate = useNavigate();
  const [sort, setSort] = useState<{ key: Key; dir: "asc" | "desc" }>({ key: "expiry", dir: "asc" });
  const [page, setPage] = useState(0);
  const sorted = useMemo(() => {
    const copy = [...facts];
    copy.sort((a, b) => {
      const av = a[sort.key];
      const bv = b[sort.key];
      const cmp = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv));
      return sort.dir === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [facts, sort]);
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, pages - 1);
  const slice = sorted.slice(safePage * pageSize, safePage * pageSize + pageSize);
  const toggleSort = (key: Key) => setSort((s) => ({ key, dir: s.key === key && s.dir === "asc" ? "desc" : "asc" }));
  const allIds = slice.map((f) => f.id);
  const allOn = selectable && allIds.length > 0 && allIds.every((id) => selected?.includes(id));

  return (
    <div>
      <div className="table-wrap max-h-[560px]">
        <table className="grid-table min-w-[1100px]">
          <thead>
            <tr>
              {selectable ? (
                <th>
                  <input
                    type="checkbox"
                    checked={Boolean(allOn)}
                    onChange={() => {
                      if (!onSelected) return;
                      if (allOn) onSelected((selected ?? []).filter((id) => !allIds.includes(id)));
                      else onSelected([...(selected ?? []), ...allIds.filter((id) => !selected?.includes(id))]);
                    }}
                    aria-label="Select page"
                  />
                </th>
              ) : null}
              <Th label="BG reference" onClick={() => toggleSort("bgRef")} />
              <th>Direction</th>
              <Th label="Beneficiary / applicant" onClick={() => toggleSort("beneficiary")} />
              <Th label="Bank" onClick={() => toggleSort("bankShort")} />
              <th>Type</th>
              <th>Project</th>
              <Th label="Outstanding" onClick={() => toggleSort("outstandingInr")} />
              <th>Original</th>
              <Th label="Expiry" onClick={() => toggleSort("expiry")} />
              <th>Claim end</th>
              <Th label="Status" onClick={() => toggleSort("operational")} />
              <th>Release</th>
              <th>Owner</th>
            </tr>
          </thead>
          <tbody>
            {slice.map((f) => (
              <tr key={f.id} className="cursor-pointer" onClick={() => navigate({ to: "/guarantees/$id", params: { id: f.id } })}>
                {selectable ? (
                  <td onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selected?.includes(f.id) ?? false}
                      aria-label={`Select ${f.bgRef}`}
                      onChange={() => {
                        if (!onSelected) return;
                        const cur = selected ?? [];
                        onSelected(cur.includes(f.id) ? cur.filter((id) => id !== f.id) : [...cur, f.id]);
                      }}
                    />
                  </td>
                ) : null}
                <td>
                  <div className="font-medium">{f.bgRef}</div>
                  <div className="text-xs text-faint">{f.id}{f.isDemo ? " · demo" : " · live entry"}</div>
                </td>
                <td className="capitalize">{f.direction}</td>
                <td>
                  <div>{f.beneficiary}</div>
                  <div className="text-xs text-muted">{f.applicant}</div>
                </td>
                <td>{f.bankShort}</td>
                <td>{bgTypeLabel(f.bgType)}</td>
                <td>{f.projectName}</td>
                <td className="num">
                  <div>{money(f.outstanding, f.currency)}</div>
                  {f.currency !== "INR" ? <div className="text-xs text-muted">{money(f.outstandingInr, "INR")}</div> : null}
                </td>
                <td className="num text-muted">{money(f.originalAmount, f.currency)}</td>
                <td className="num">{isoDate(f.expiry)}</td>
                <td className="num">{isoDate(f.claimEnd)}</td>
                <td><StatusPill bucket={f.statusBucket} /></td>
                <td className="max-w-[180px] text-xs">{f.releaseLabel}</td>
                <td>{f.staffName || "Unassigned"}</td>
              </tr>
            ))}
            {slice.length === 0 ? (
              <tr>
                <td colSpan={selectable ? 13 : 12} className="py-8 text-center text-muted">No guarantees match these filters.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex items-center justify-between text-sm text-muted">
        <span className="num">{facts.length} records</span>
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn-ghost h-9" disabled={safePage === 0} onClick={() => setPage(safePage - 1)}>Previous</button>
          <span className="num">Page {safePage + 1} of {pages}</span>
          <button type="button" className="btn btn-ghost h-9" disabled={safePage >= pages - 1} onClick={() => setPage(safePage + 1)}>Next</button>
        </div>
      </div>
    </div>
  );
}

function Th({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <th>
      <button type="button" className="font-semibold text-muted" onClick={onClick}>{label}</button>
    </th>
  );
}
