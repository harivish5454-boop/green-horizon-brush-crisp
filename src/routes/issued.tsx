import { createFileRoute } from "@tanstack/react-router";
import { RegisterTable } from "@/components/register-table";
import { useModel, useMoney } from "@/lib/bg/use-model";

export const Route = createFileRoute("/issued")({ component: IssuedPage });

function IssuedPage() {
  const model = useModel();
  const money = useMoney();
  const rows = model.filtered.filter((f) => f.direction === "issued");
  return (
    <div>
      <h1 className="font-display text-2xl">Issued guarantees</h1>
      <p className="mb-4 max-w-3xl text-sm text-muted">
        Contingent liabilities of Ceigall Infra. Exposure {money(rows.filter((f) => f.countsAsExposure).reduce((n, f) => n + f.outstandingInr, 0))} across {rows.filter((f) => f.countsAsExposure).length} live guarantees. Received BGs are not included.
      </p>
      <RegisterTable facts={rows} />
    </div>
  );
}
