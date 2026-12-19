import { createFileRoute, Link } from "@tanstack/react-router";
import { saveRelease } from "@/lib/bg/api";
import { RELEASE_LABELS, isoDate } from "@/lib/bg/format";
import { can } from "@/lib/bg/permissions";
import { useDesk } from "@/lib/bg/store";
import { useCommit, useModel, useMoney } from "@/lib/bg/use-model";

export const Route = createFileRoute("/releases")({ component: ReleasesPage });

const STATUSES = Object.keys(RELEASE_LABELS);

function ReleasesPage() {
  const model = useModel();
  const money = useMoney();
  const role = useDesk((s) => s.role);
  const name = useDesk((s) => s.actorName);
  const commit = useCommit();
  const rows = model.filtered.filter((f) => f.direction === "issued" && (f.pendingRelease || f.expired || f.closed || f.releaseCode !== "active"));
  return (
    <div>
      <h1 className="font-display text-2xl">BG release tracker</h1>
      <p className="mb-4 max-w-3xl text-sm text-muted">
        {model.pendingRelease.count} open release cases, {money(model.pendingRelease.collateral)} collateral still blocked. Expiry and the end of the claim period do not discharge a guarantee. Early steps update this tracker only. Fully released needs a different checker, and only then does outstanding become nil. <a className="text-teal" href="/guide#release">How release works</a>
      </p>
      <div className="table-wrap">
        <table className="grid-table min-w-[1100px]">
          <thead>
            <tr>
              <th>BG</th><th>Status</th><th>Expiry</th><th>Claim end</th><th>Days past expiry</th><th>Collateral</th><th>Owner</th><th>Advance status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((f) => (
              <tr key={f.id}>
                <td><Link to="/guarantees/$id" params={{ id: f.id }} className="font-medium">{f.bgRef}</Link><div className="text-xs text-muted">{f.beneficiary}</div></td>
                <td className="text-xs">{f.releaseLabel}</td>
                <td className="num">{isoDate(f.expiry)}</td>
                <td className="num">{isoDate(f.claimEnd)}</td>
                <td className="num">{f.daysToExpiry < 0 ? Math.abs(f.daysToExpiry) : "—"}</td>
                <td className="num">{money(f.collateralInr)}</td>
                <td>{f.staffName || "Unassigned"}</td>
                <td>
                  <select
                    className="field h-9"
                    defaultValue={f.releaseCode}
                    disabled={!can(role, "release")}
                    onChange={(e) => {
                      const status = e.target.value as typeof STATUSES[number];
                      void commit(saveRelease({
                        data: {
                          actor: { role, name },
                          bgId: f.id,
                          status: status as "active",
                          beneficiaryConfirmation: "pending",
                          originalReturnStatus: "pending",
                          bankConfirmation: "pending",
                          fdLienStatus: f.fdInr ? "pending" : "not_applicable",
                          marginRefundStatus: f.cashInr ? "pending" : "not_applicable",
                          remarks: `Status set to ${RELEASE_LABELS[status] ?? status}`,
                          dischargeRequestedOn: model.asOf,
                        },
                      }));
                    }}
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{RELEASE_LABELS[s]}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
