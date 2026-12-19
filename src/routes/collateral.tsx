import { createFileRoute, Link } from "@tanstack/react-router";
import { Pill } from "@/components/bits";
import { updateFd } from "@/lib/bg/api";
import { isoDate, money, pct } from "@/lib/bg/format";
import { can } from "@/lib/bg/permissions";
import { useDesk } from "@/lib/bg/store";
import { useBook, useCommit, useModel, useMoney } from "@/lib/bg/use-model";

export const Route = createFileRoute("/collateral")({ component: CollateralPage });

function CollateralPage() {
  const book = useBook();
  const model = useModel();
  const show = useMoney();
  const role = useDesk((s) => s.role);
  const name = useDesk((s) => s.actorName);
  const commit = useCommit();
  const facts = new Map(model.facts.map((f) => [f.id, f]));
  return (
    <div>
      <h1 className="font-display text-2xl">Margin money and fixed deposits</h1>
      <p className="mb-4 max-w-3xl text-sm text-muted">
        Cash margin {show(model.collateral.cash)} plus lien-marked fixed deposits {show(model.collateral.fd)}. Margin is cash the bank has debited. A fixed deposit under lien stays in Ceigall Infra's name but cannot be broken until the bank lifts the charge. Closing the guarantee does not do that by itself. <a className="text-teal" href="/guide#collateral">How margin and FDs work</a>
      </p>
      <div className="table-wrap">
        <table className="grid-table min-w-[980px]">
          <thead>
            <tr>
              <th>FD</th><th>Bank</th><th>Principal</th><th>Rate</th><th>Maturity</th><th>Lien</th><th>Linked BG</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            {book.fds.map((fd) => {
              const fact = fd.linkedBgId ? facts.get(fd.linkedBgId) : undefined;
              const orphan = Boolean(fact?.closed && fd.status !== "released");
              return (
                <tr key={fd.id}>
                  <td className="font-medium">{fd.fdNumber}</td>
                  <td>{fd.bankName}</td>
                  <td className="num">{money(fd.principal, fd.currency)}</td>
                  <td className="num">{pct(fd.rate, 2)}</td>
                  <td className="num">{isoDate(fd.maturityDate)}</td>
                  <td className="num">{money(fd.lienAmount, fd.currency)}</td>
                  <td>{fact ? <Link to="/guarantees/$id" params={{ id: fact.id }}>{fact.bgRef}</Link> : "—"}</td>
                  <td>{orphan ? <Pill tone="bad">Lien after closure</Pill> : <Pill tone={fd.status === "released" ? "good" : "info"}>{fd.status.replaceAll("_", " ")}</Pill>}</td>
                  <td className="space-x-2">
                    <button type="button" className="btn btn-ghost h-9" disabled={!can(role, "release") || fd.status === "released"} onClick={() => void commit(updateFd({ data: { actor: { role, name }, fdId: fd.id, action: "request", notes: "Lien removal requested" } }))}>Request</button>
                    <button type="button" className="btn btn-ghost h-9" disabled={!can(role, "limits") || fd.status === "released"} onClick={() => void commit(updateFd({ data: { actor: { role, name }, fdId: fd.id, action: "release", notes: "Bank confirmation attached in remarks" } }))}>Release via checker</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <h2 className="mt-6 mb-2 text-sm font-semibold">Cash margin on live issued BGs</h2>
      <div className="table-wrap">
        <table className="grid-table min-w-[720px]">
          <thead><tr><th>BG</th><th>Mode</th><th>Margin %</th><th>Cash blocked</th><th>FD blocked</th></tr></thead>
          <tbody>
            {model.exposure.filter((f) => f.cashInr > 0 || f.marginPct > 0).map((f) => (
              <tr key={f.id}>
                <td><Link to="/guarantees/$id" params={{ id: f.id }}>{f.bgRef}</Link></td>
                <td>{f.marginMode}</td>
                <td className="num">{pct(f.marginPct, 0)}</td>
                <td className="num">{show(f.cashInr)}</td>
                <td className="num">{show(f.fdInr)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
