import { useEffect, useState, type ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { compactInr } from "@/lib/bg/format";

const NAVY = "#0c2340";
const TEAL = "#0f6e6b";
const WARN = "#9a6700";
const BAD = "#b42318";
const GOOD = "#1f7a4d";
const MUTED = "#8b97a6";
const INK = "#122033";

function useMounted() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready;
}

function Frame({ children, height = 256 }: { children: ReactNode; height?: number }) {
  const ready = useMounted();
  if (!ready) return <div className="w-full rounded-lg bg-chip" style={{ height }} />;
  return <div className="w-full" style={{ height }}>{children}</div>;
}

function tip(value: unknown) {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? compactInr(n) : String(value ?? "");
}

export function ExpiryChart({
  data,
  onPick,
}: {
  data: { key: string; label: string; amount: number; count: number }[];
  onPick: (key: string) => void;
}) {
  return (
    <Frame>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#e1e6ec" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: MUTED, fontSize: 11 }} interval={0} angle={-35} height={56} textAnchor="end" />
          <YAxis tick={{ fill: MUTED, fontSize: 11 }} tickFormatter={(v) => compactInr(Number(v))} width={72} />
          <Tooltip formatter={tip} labelStyle={{ color: INK }} />
          <Bar dataKey="amount" name="Expiring amount" fill={NAVY} radius={[4, 4, 0, 0]} cursor="pointer" onClick={(row) => onPick(String((row as { key?: string }).key ?? ""))} />
        </BarChart>
      </ResponsiveContainer>
    </Frame>
  );
}

export function BankChart({
  data,
  exposureName = "Issued exposure",
}: {
  data: { name: string; exposure: number; utilized: number; available: number; critical: boolean; warn: boolean }[];
  exposureName?: string;
}) {
  return (
    <Frame>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
          <CartesianGrid stroke="#e1e6ec" horizontal={false} />
          <XAxis type="number" tick={{ fill: MUTED, fontSize: 11 }} tickFormatter={(v) => compactInr(Number(v))} />
          <YAxis type="category" dataKey="name" width={48} tick={{ fill: INK, fontSize: 12 }} />
          <Tooltip formatter={tip} />
          <Legend />
          <Bar dataKey="exposure" name={exposureName} fill={TEAL} radius={[0, 4, 4, 0]} />
          <Bar dataKey="available" name="Available limit" radius={[0, 4, 4, 0]}>
            {data.map((row) => (
              <Cell key={row.name} fill={row.critical ? BAD : row.warn ? WARN : NAVY} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Frame>
  );
}

export function Donut({ data }: { data: { name: string; value: number }[] }) {
  const colors = [NAVY, TEAL, "#3d6d8c", WARN, GOOD, "#6b5b4b", MUTED];
  return (
    <Frame>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={52} outerRadius={80} paddingAngle={2}>
            {data.map((row, i) => (
              <Cell key={row.name} fill={colors[i % colors.length]} />
            ))}
          </Pie>
          <Tooltip formatter={tip} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </Frame>
  );
}

export function CompareChart({ data }: { data: { name: string; issued: number; received: number }[] }) {
  return (
    <Frame>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#e1e6ec" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: MUTED, fontSize: 11 }} />
          <YAxis tick={{ fill: MUTED, fontSize: 11 }} tickFormatter={(v) => compactInr(Number(v))} width={72} />
          <Tooltip formatter={tip} />
          <Legend />
          <Bar dataKey="issued" name="Issued exposure" fill={NAVY} radius={[4, 4, 0, 0]} />
          <Bar dataKey="received" name="Received protection" fill={TEAL} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Frame>
  );
}

export function HBars({ data, color = TEAL, format = "inr" }: { data: { name: string; value: number }[]; color?: string; format?: "inr" | "count" }) {
  const fmt = (value: unknown) => (format === "count" ? String(Math.round(Number(value) || 0)) : tip(value));
  const height = Math.min(560, Math.max(256, data.length * 28 + 40));
  return (
    <Frame height={height}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 12, left: 8, bottom: 0 }}>
          <CartesianGrid stroke="#e1e6ec" horizontal={false} />
          <XAxis type="number" tick={{ fill: MUTED, fontSize: 11 }} tickFormatter={(v) => fmt(v)} />
          <YAxis
            type="category"
            dataKey="name"
            width={132}
            tick={{ fill: INK, fontSize: 11 }}
            tickFormatter={(value) => {
              const text = String(value);
              return text.length > 18 ? `${text.slice(0, 17)}…` : text;
            }}
          />
          <Tooltip formatter={fmt} />
          <Bar dataKey="value" name={format === "count" ? "Count" : "Amount"} fill={color} radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Frame>
  );
}
