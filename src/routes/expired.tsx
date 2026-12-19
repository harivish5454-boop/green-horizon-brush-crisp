import { createFileRoute, Link } from "@tanstack/react-router";
import { saveRelease } from "@/lib/bg/api";
import { bgTypeLabel, isoDate } from "@/lib/bg/format";
import { can } from "@/lib/bg/permissions";
import { useDesk } from "@/lib/bg/store";
import { useBook, useCommit, useModel, useMoney } from "@/lib/bg/use-model";

export const Route = createFileRoute("/expired")({ component: ExpiredPage });

function ExpiredPage() {
  const model = useModel();
  const book = useBook();
  const money = useMoney();
  const role = useDesk((s) => s.role);
  const name = useDesk((s) => s.actorName);
  const commit = useCommit();
  const waiting = new Set(
    book.approvals.filter((item) => item.status === "pending" && item.entityType === "release").map((item) => item.entityId),
  );
  const rows = model.facts
    .filter((fact) => fact.inForce && !fact.cancelled && fact.outstanding > 0 && fact.expired)
    .sort((a, b) => a.expiry.localeCompare(b.expiry) || a.bgRef.localeCompare(b.bgRef));
  const outstanding = rows.reduce((sum, fact) => sum + fact.outstandingInr, 0);
  return (
    <div>
      <h1 className="font-display text-2xl">Expired guarantees</h1>
      <p className="mb-4 max-w-3xl text-sm text-muted">
        An expired guarantee is not removed on its own. It stays on the register and, if it was issued, it still uses the limit until someone clears it here. This window lists every guarantee whose contractual expiry is before {isoDate(model.asOf)} and that still has an outstanding amount. Clear asks a different checker to close it. Until that approval, nothing leaves the book.
      </p>
      <p className="mb-3 text-sm">{rows.length} still open · {money(outstanding)} outstanding</p>
      <div className="table-wrap">
        <table className="grid-table min-w-[980px]">
          <thead>
            <tr>
              <th>BG</th>
              <th>Side</th>
              <th>Type</th>
              <th>Expiry</th>
              <th>Claim end</th>
              <th>Outstanding</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-muted">Nothing expired is still outstanding on this date.</td>
              </tr>
            ) : rows.map((fact) => (
              <tr key={fact.id}>
                <td>
                  <Link to="/guarantees/$id" params={{ id: fact.id }} className="font-medium">{fact.bgRef}</Link>
                  <div className="text-xs text-muted">{fact.beneficiary} · {fact.bankShort}</div>
                </td>
                <td>{fact.direction === "issued" ? "Issued" : "Received"}</td>
                <td>{bgTypeLabel(fact.bgType)}</td>
                <td className="num text-bad">{isoDate(fact.expiry)}</td>
                <td className="num">{isoDate(fact.claimEnd)}{fact.claimEnd < model.asOf ? "" : " · open"}</td>
                <td className="num">{money(fact.outstandingInr)}</td>
                <td>
                  {waiting.has(fact.id) ? (
                    <span className="text-xs text-muted">Waiting for a checker</span>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary h-9"
                      disabled={!can(role, "release")}
                      onClick={() => {
                        void commit(saveRelease({
                          data: {
                            actor: { role, name },
                            bgId: fact.id,
                            status: "fully_released",
                            beneficiaryConfirmation: "pending",
                            originalReturnStatus: "pending",
                            bankConfirmation: "pending",
                            fdLienStatus: fact.fdInr ? "pending" : "not_applicable",
                            marginRefundStatus: fact.cashInr ? "pending" : "not_applicable",
                            remarks: "Cleared from the expired window. Outstanding stays until a different checker approves.",
                            dischargeRequestedOn: model.asOf,
                          },
                        }));
                      }}
                    >
                      Clear
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
