import { createFileRoute } from "@tanstack/react-router";
import { Pill } from "@/components/bits";
import { pct } from "@/lib/bg/format";
import { useBook, useModel, useMoney } from "@/lib/bg/use-model";

export const Route = createFileRoute("/concentration")({ component: ConcentrationPage });

function ConcentrationPage() {
  const book = useBook();
  const model = useModel();
  const money = useMoney();
  const total = model.limits.reduce((n, b) => n + b.bgUtil, 0) || 1;
  return (
    <div>
      <h1 className="font-display text-2xl">Bank concentration</h1>
      <p className="mb-4 max-w-3xl text-sm text-muted">
        Policy is the CFO cap on how much of Ceigall Infra's issued book may sit with one bank: {book.settings.maxBankConcentrationPct}% of outstanding. It is a concentration limit, not a ranking of the bank. Also tested here: {book.settings.utilWarnPct}% / {book.settings.utilCriticalPct}% utilisation and {book.settings.maxProjectBgRatio}% BG-to-contract. <a className="text-teal" href="/guide#policy">What policy means</a>
      </p>
      <div className="table-wrap">
        <table className="grid-table min-w-[860px]">
          <thead>
            <tr><th>Bank</th><th>Issued exposure</th><th>Share</th><th>Sanctioned</th><th>Utilised incl. shared</th><th>Headroom</th><th>Margin card</th><th>Policy</th></tr>
          </thead>
          <tbody>
            {model.limits.map((b) => {
              const share = (b.bgUtil / total) * 100;
              const hot = share > book.settings.maxBankConcentrationPct || b.critical || b.sublimitBreach;
              return (
                <tr key={b.bankId}>
                  <td className="font-medium">{b.name}</td>
                  <td className="num">{money(b.bgUtil)}</td>
                  <td className="num">{pct(share)}</td>
                  <td className="num">{money(b.sanctioned + b.adhoc)}</td>
                  <td className="num">{pct(b.utilPct)}</td>
                  <td className="num">{money(b.available)}</td>
                  <td className="num">{pct(b.marginPct, 0)}</td>
                  <td>{hot ? <Pill tone="bad">Outside policy</Pill> : b.warn ? <Pill tone="warn">Near limit</Pill> : <Pill tone="good">Inside</Pill>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
