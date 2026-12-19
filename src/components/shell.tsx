import { Link, useRouterState } from "@tanstack/react-router";
import {
  BookOpen,
  Archive,
  ArrowDownLeft,
  ArrowUpRight,
  CalendarClock,
  ChevronLeft,
  FileBarChart,
  FolderKanban,
  Landmark,
  LayoutDashboard,
  Menu,
  PieChart,
  Receipt,
  Scale,
  Settings,
  ShieldAlert,
  TableProperties,
  Unlock,
  Wallet,
  X,
} from "lucide-react";
import type { ReactNode } from "react";
import { BG_TYPES, ROLE_LABELS } from "@/lib/bg/format";
import { ACTORS, useDesk } from "@/lib/bg/store";
import { useBook, useModel } from "@/lib/bg/use-model";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/register", label: "BG Register", icon: TableProperties },
  { to: "/issued", label: "Issued Guarantees", icon: ArrowUpRight },
  { to: "/received", label: "Received Guarantees", icon: ArrowDownLeft },
  { to: "/banks", label: "Bank & Credit Limits", icon: Landmark },
  { to: "/collateral", label: "Margin & FD Tracker", icon: Wallet },
  { to: "/calendar", label: "Expiry & Renewal", icon: CalendarClock },
  { to: "/expired", label: "Expired Guarantees", icon: Archive },
  { to: "/releases", label: "BG Release Tracker", icon: Unlock },
  { to: "/charges", label: "Commission & Charges", icon: Receipt },
  { to: "/projects", label: "Project BG Cost", icon: FolderKanban },
  { to: "/concentration", label: "Bank Concentration", icon: PieChart },
  { to: "/exceptions", label: "Exception Centre", icon: ShieldAlert },
  { to: "/compliance", label: "Legal Compliance", icon: Scale },
  { to: "/reports", label: "Reports & Analytics", icon: FileBarChart },
  { to: "/settings", label: "Master Data & Settings", icon: Settings },
  { to: "/guide", label: "How to use", icon: BookOpen },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const book = useBook();
  const model = useModel();
  const filters = useDesk((s) => s.filters);
  const setFilters = useDesk((s) => s.setFilters);
  const reset = useDesk((s) => s.resetFilters);
  const collapsed = useDesk((s) => s.collapsed);
  const toggle = useDesk((s) => s.toggleCollapsed);
  const mobile = useDesk((s) => s.mobileOpen);
  const setMobile = useDesk((s) => s.setMobileOpen);
  const role = useDesk((s) => s.role);
  const setRole = useDesk((s) => s.setRole);
  const pending = book.approvals.filter((a) => a.status === "pending").length;
  const openExc = model.openExceptions;

  return (
    <div className="desk-shell">
      {mobile ? <button type="button" className="desk-scrim" aria-label="Close menu" onClick={() => setMobile(false)} /> : null}
      <aside className={`desk-nav${mobile ? " is-open" : ""}${collapsed ? " is-narrow" : ""}`}>
        <div className="flex items-center justify-between px-3 py-4">
          {collapsed ? <span className="px-2 font-display text-lg">BG</span> : (
            <div className="px-2">
              <div className="font-display text-base leading-tight">Bank Guarantee Tracker</div>
              <div className="text-xs text-[#b7c3d4]">Ceigall Infra · India</div>
            </div>
          )}
          <button type="button" className="hidden h-9 w-9 items-center justify-center rounded-lg text-white md:inline-flex" onClick={toggle} aria-label="Collapse navigation">
            <ChevronLeft className={collapsed ? "rotate-180" : ""} size={18} />
          </button>
          <button type="button" className="inline-flex h-9 w-9 items-center justify-center md:hidden" onClick={() => setMobile(false)} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-3">
          {NAV.map((item) => {
            const active = item.to === "/" ? path === "/" : path.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link key={item.to} to={item.to} className="nav-link" data-active={active ? "true" : "false"} title={item.label} onClick={() => setMobile(false)}>
                <Icon size={16} />
                {collapsed ? null : <span className="flex-1">{item.label}</span>}
                {!collapsed && item.to === "/exceptions" && openExc > 0 ? <span className="num rounded-full bg-bad px-1.5 text-[11px] text-white">{openExc}</span> : null}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 p-3">
          {collapsed ? null : <div className="mb-1 text-[11px] text-[#b7c3d4]">Acting as — not a login</div>}
          <select className="field" aria-label="Acting role" value={role} onChange={(e) => setRole(e.target.value as typeof role)}>
            {ACTORS.map((a) => <option key={a.role} value={a.role}>{collapsed ? a.name.split(" ")[0] : `${a.name} · ${ROLE_LABELS[a.role]}`}</option>)}
          </select>
        </div>
      </aside>
      <div className="desk-main">
        <header className="no-print sticky top-0 z-20 border-b border-line bg-paper/95 px-4 py-3 backdrop-blur md:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="btn btn-ghost h-10 w-10 px-0 md:hidden" onClick={() => setMobile(true)} aria-label="Open menu">
              <Menu size={18} />
            </button>
            <div className="mr-auto min-w-0">
              <div className="font-display text-lg leading-tight">Bank Guarantee Tracker</div>
              <div className="text-xs text-muted">
                {book.settings.companyName} · as of {model.asOf} · FY {model.fyLabel} · refreshed {book.refreshedAt.slice(0, 16).replace("T", " ")} UTC
              </div>
            </div>
            <Link to="/guide" className="btn btn-ghost">Handbook</Link>
            <Link to="/approvals" className="btn btn-ghost">Approvals{pending ? ` (${pending})` : ""}</Link>
            <Link to="/settings" hash="add-bg" className="btn btn-primary">Add New BG</Link>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
            <select className="field" aria-label="Financial year" value={filters.fy} onChange={(e) => setFilters({ fy: e.target.value, asOf: "" })}>
              <option value="2026-27">FY 2026-27</option>
              <option value="2025-26">FY 2025-26</option>
              <option value="all">All years</option>
            </select>
            <input className="field" type="date" aria-label="As of date" value={filters.asOf || model.asOf} onChange={(e) => setFilters({ asOf: e.target.value })} />
            <select className="field" aria-label="Bank" value={filters.bankId} onChange={(e) => setFilters({ bankId: e.target.value })}>
              <option value="all">All banks</option>
              {book.banks.map((b) => <option key={b.id} value={b.id}>{b.shortName}</option>)}
            </select>
            <select className="field" aria-label="BG type" value={filters.bgType} onChange={(e) => setFilters({ bgType: e.target.value })}>
              <option value="all">All types</option>
              {BG_TYPES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
            <select className="field" aria-label="Issued or received" value={filters.direction} onChange={(e) => setFilters({ direction: e.target.value })}>
              <option value="all">Issued and received</option>
              <option value="issued">Issued only</option>
              <option value="received">Received only</option>
            </select>
            <input className="field" placeholder="Search BG, bank, project" aria-label="Search" value={filters.q} onChange={(e) => setFilters({ q: e.target.value })} />
            <button type="button" className="btn btn-ghost" onClick={reset}>Reset filters</button>
          </div>
          <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <select className="field" aria-label="Project" value={filters.projectId} onChange={(e) => setFilters({ projectId: e.target.value })}>
              <option value="all">All projects</option>
              {book.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <select className="field" aria-label="Department" value={filters.department} onChange={(e) => setFilters({ department: e.target.value })}>
              <option value="all">All departments</option>
              {[...new Set(book.projects.map((p) => p.department))].map((d) => <option key={d}>{d}</option>)}
            </select>
            <select className="field" aria-label="Status" value={filters.status} onChange={(e) => setFilters({ status: e.target.value })}>
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="expiring">Expiring soon</option>
              <option value="expired">Expired</option>
              <option value="pending_release">Pending release</option>
              <option value="closed">Closed</option>
              <option value="invoked">Invoked</option>
              <option value="disputed">Disputed</option>
              <option value="pending_approval">Pending approval</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select className="field" aria-label="Expiry window" value={filters.expiryBucket} onChange={(e) => setFilters({ expiryBucket: e.target.value, expiryMonth: "" })}>
              <option value="all">Any expiry</option>
              <option value="30">Within 30 days</option>
              <option value="60">Within 60 days</option>
              <option value="90">Within 90 days</option>
              <option value="expired">Already expired</option>
            </select>
          </div>
          {model.narrowFilters ? (
            <p className="mt-2 text-xs text-muted">
              Portfolio cards follow these filters. Bank limits still use the full issued book
              {filters.bankId !== "all" ? " of the selected bank" : ""} so available headroom is not overstated.
              {filters.expiryMonth ? ` Expiry month ${filters.expiryMonth} is applied.` : ""}
            </p>
          ) : null}
        </header>
        <main className="px-4 py-4 md:px-6 md:py-5">{children}</main>
      </div>
    </div>
  );
}
