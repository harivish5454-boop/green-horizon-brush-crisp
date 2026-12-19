import { o as __toESM } from "../_runtime.mjs";
import { Q as require_react, S as Link, T as require_jsx_runtime, _ as Outlet, b as createRootRoute, f as Scripts, g as createRouter, m as useRouterState, p as HeadContent, v as lazyRouteComponent, w as useRouter, x as getRouteApi, y as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { c as buildModel, d as convertReport, l as compact, r as ROLE_LABELS, t as BG_TYPES } from "./engine-B8Gqu1lL.mjs";
import { a as number, c as union, i as literal, n as array, o as object, r as boolean, s as string, t as _enum } from "../_libs/zod.mjs";
import { _ as CalendarClock, a as ShieldAlert, b as ArrowDownLeft, c as Receipt, d as LayoutDashboard, f as Landmark, g as ChartPie, h as ChevronLeft, i as TableProperties, l as Menu, m as FileChartColumnIncreasing, n as Wallet, o as Settings, p as FolderKanban, r as TriangleAlert, s as Scale, t as X, u as LockOpen, v as BookOpen, x as Archive, y as ArrowUpRight } from "../_libs/lucide-react.mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { t as create } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-CyH-_KBc.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
var FALLBACK_MESSAGE = "An unexpected error occurred. Try reloading the page.";
function errorMessage(error) {
	if (error instanceof Error && error.message) return error.message;
	if (typeof error === "string" && error) return error;
	return FALLBACK_MESSAGE;
}
function AppErrorComponent({ error }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-red-500",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
					className: "size-10",
					strokeWidth: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-lg font-semibold",
				children: "Something went wrong"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-md text-sm break-words text-zinc-500 dark:text-zinc-400",
				children: errorMessage(error)
			})
		]
	});
}
/**
* Path-based preview hosts serve the dev server under `/{port_id}/` and strip
* that prefix before forwarding, so SSR sees `/` while the browser URL keeps the
* prefix. TanStack Start resets `basepath` on hydration, so a `rewrite` keeps
* client routing and generated links aligned with the public URL.
*/
var PATH_BASED_PREVIEW_HOSTS = /* @__PURE__ */ new Set([
	"preview.grok.genai.mil",
	"preview.grok.mil",
	"preview.grokgsac.com"
]);
var PORT_ID_PREFIX = /^\/hds-[a-z0-9]+-\d+-[a-z0-9]+(?=\/|$)/i;
function previewPathPrefix(hostname, pathname) {
	if (!PATH_BASED_PREVIEW_HOSTS.has(hostname.toLowerCase())) return void 0;
	return PORT_ID_PREFIX.exec(pathname)?.[0];
}
function prefixRewrite(prefix) {
	return {
		input: ({ url }) => {
			if (url.pathname === prefix) url.pathname = "/";
			else if (url.pathname.startsWith(`${prefix}/`)) url.pathname = url.pathname.slice(prefix.length);
			return url;
		},
		output: ({ url }) => {
			url.pathname = `${prefix}${url.pathname}`;
			return url;
		}
	};
}
function previewPathRewrite() {
	if (typeof window === "undefined") return void 0;
	const prefix = previewPathPrefix(window.location.hostname, window.location.pathname);
	return prefix ? prefixRewrite(prefix) : void 0;
}
var defaultFilters = {
	fy: "2026-27",
	asOf: "",
	currency: "INR",
	bankId: "all",
	bgType: "all",
	direction: "all",
	projectId: "all",
	department: "all",
	status: "all",
	expiryBucket: "all",
	expiryMonth: "",
	party: "",
	q: ""
};
var ACTORS = [
	{
		role: "cfo",
		name: "Ananya Rao"
	},
	{
		role: "treasury_head",
		name: "Vikram Sethi"
	},
	{
		role: "finance_manager",
		name: "Meera Iyer"
	},
	{
		role: "operations",
		name: "Rohan Das"
	},
	{
		role: "viewer",
		name: "Leela Krishnan"
	}
];
var useDesk = create((set) => ({
	filters: defaultFilters,
	setFilters: (patch) => set((s) => ({ filters: {
		...s.filters,
		...patch
	} })),
	resetFilters: () => set({ filters: defaultFilters }),
	role: "treasury_head",
	actorName: "Vikram Sethi",
	setRole: (role) => set({
		role,
		actorName: ACTORS.find((a) => a.role === role)?.name ?? role
	}),
	collapsed: false,
	toggleCollapsed: () => set((s) => ({ collapsed: !s.collapsed })),
	mobileOpen: false,
	setMobileOpen: (mobileOpen) => set({ mobileOpen }),
	composer: false,
	setComposer: (composer) => set({ composer })
}));
var rootApi = getRouteApi("__root__");
function useBook() {
	return rootApi.useLoaderData();
}
function useModel() {
	const book = useBook();
	const filters = useDesk((s) => s.filters);
	return (0, import_react.useMemo)(() => buildModel(book, filters), [book, filters]);
}
function useMoney() {
	const book = useBook();
	const model = useModel();
	return (inr) => compact(convertReport(inr, model, book), model.currency);
}
function useCommit() {
	const router = useRouter();
	return async (result) => {
		const resolved = await result;
		if (!resolved.ok) {
			toast.error(resolved.error);
			return false;
		}
		toast.success(resolved.message);
		await router.invalidate();
		return true;
	};
}
var NAV = [
	{
		to: "/",
		label: "Dashboard",
		icon: LayoutDashboard
	},
	{
		to: "/register",
		label: "BG Register",
		icon: TableProperties
	},
	{
		to: "/issued",
		label: "Issued Guarantees",
		icon: ArrowUpRight
	},
	{
		to: "/received",
		label: "Received Guarantees",
		icon: ArrowDownLeft
	},
	{
		to: "/banks",
		label: "Bank & Credit Limits",
		icon: Landmark
	},
	{
		to: "/collateral",
		label: "Margin & FD Tracker",
		icon: Wallet
	},
	{
		to: "/calendar",
		label: "Expiry & Renewal",
		icon: CalendarClock
	},
	{
		to: "/expired",
		label: "Expired Guarantees",
		icon: Archive
	},
	{
		to: "/releases",
		label: "BG Release Tracker",
		icon: LockOpen
	},
	{
		to: "/charges",
		label: "Commission & Charges",
		icon: Receipt
	},
	{
		to: "/projects",
		label: "Project BG Cost",
		icon: FolderKanban
	},
	{
		to: "/concentration",
		label: "Bank Concentration",
		icon: ChartPie
	},
	{
		to: "/exceptions",
		label: "Exception Centre",
		icon: ShieldAlert
	},
	{
		to: "/compliance",
		label: "Legal Compliance",
		icon: Scale
	},
	{
		to: "/reports",
		label: "Reports & Analytics",
		icon: FileChartColumnIncreasing
	},
	{
		to: "/settings",
		label: "Master Data & Settings",
		icon: Settings
	},
	{
		to: "/guide",
		label: "How to use",
		icon: BookOpen
	}
];
function Shell({ children }) {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "desk-shell",
		children: [
			mobile ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "desk-scrim",
				"aria-label": "Close menu",
				onClick: () => setMobile(false)
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: `desk-nav${mobile ? " is-open" : ""}${collapsed ? " is-narrow" : ""}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between px-3 py-4",
						children: [
							collapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "px-2 font-display text-lg",
								children: "BG"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "px-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-display text-base leading-tight",
									children: "Bank Guarantee Tracker"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-[#b7c3d4]",
									children: "Ceigall Infra · India"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "hidden h-9 w-9 items-center justify-center rounded-lg text-white md:inline-flex",
								onClick: toggle,
								"aria-label": "Collapse navigation",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
									className: collapsed ? "rotate-180" : "",
									size: 18
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "inline-flex h-9 w-9 items-center justify-center md:hidden",
								onClick: () => setMobile(false),
								"aria-label": "Close",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { size: 18 })
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						className: "flex-1 space-y-0.5 overflow-y-auto px-2 pb-3",
						children: NAV.map((item) => {
							const active = item.to === "/" ? path === "/" : path.startsWith(item.to);
							const Icon = item.icon;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: item.to,
								className: "nav-link",
								"data-active": active ? "true" : "false",
								title: item.label,
								onClick: () => setMobile(false),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { size: 16 }),
									collapsed ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "flex-1",
										children: item.label
									}),
									!collapsed && item.to === "/exceptions" && openExc > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "num rounded-full bg-bad px-1.5 text-[11px] text-white",
										children: openExc
									}) : null
								]
							}, item.to);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border-t border-white/10 p-3",
						children: [collapsed ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mb-1 text-[11px] text-[#b7c3d4]",
							children: "Acting as — not a login"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "field",
							"aria-label": "Acting role",
							value: role,
							onChange: (e) => setRole(e.target.value),
							children: ACTORS.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: a.role,
								children: collapsed ? a.name.split(" ")[0] : `${a.name} · ${ROLE_LABELS[a.role]}`
							}, a.role))
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "desk-main",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "no-print sticky top-0 z-20 border-b border-line bg-paper/95 px-4 py-3 backdrop-blur md:px-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "btn btn-ghost h-10 w-10 px-0 md:hidden",
									onClick: () => setMobile(true),
									"aria-label": "Open menu",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { size: 18 })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mr-auto min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-display text-lg leading-tight",
										children: "Bank Guarantee Tracker"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-muted",
										children: [
											book.settings.companyName,
											" · as of ",
											model.asOf,
											" · FY ",
											model.fyLabel,
											" · refreshed ",
											book.refreshedAt.slice(0, 16).replace("T", " "),
											" UTC"
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/guide",
									className: "btn btn-ghost",
									children: "Handbook"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/approvals",
									className: "btn btn-ghost",
									children: ["Approvals", pending ? ` (${pending})` : ""]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/settings",
									hash: "add-bg",
									className: "btn btn-primary",
									children: "Add New BG"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									className: "field",
									"aria-label": "Financial year",
									value: filters.fy,
									onChange: (e) => setFilters({
										fy: e.target.value,
										asOf: ""
									}),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "2026-27",
											children: "FY 2026-27"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "2025-26",
											children: "FY 2025-26"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "all",
											children: "All years"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field",
									type: "date",
									"aria-label": "As of date",
									value: filters.asOf || model.asOf,
									onChange: (e) => setFilters({ asOf: e.target.value })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									className: "field",
									"aria-label": "Bank",
									value: filters.bankId,
									onChange: (e) => setFilters({ bankId: e.target.value }),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "all",
										children: "All banks"
									}), book.banks.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: b.id,
										children: b.shortName
									}, b.id))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									className: "field",
									"aria-label": "BG type",
									value: filters.bgType,
									onChange: (e) => setFilters({ bgType: e.target.value }),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "all",
										children: "All types"
									}), BG_TYPES.map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: id,
										children: label
									}, id))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									className: "field",
									"aria-label": "Issued or received",
									value: filters.direction,
									onChange: (e) => setFilters({ direction: e.target.value }),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "all",
											children: "Issued and received"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "issued",
											children: "Issued only"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "received",
											children: "Received only"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field",
									placeholder: "Search BG, bank, project",
									"aria-label": "Search",
									value: filters.q,
									onChange: (e) => setFilters({ q: e.target.value })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "btn btn-ghost",
									onClick: reset,
									children: "Reset filters"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									className: "field",
									"aria-label": "Project",
									value: filters.projectId,
									onChange: (e) => setFilters({ projectId: e.target.value }),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "all",
										children: "All projects"
									}), book.projects.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: p.id,
										children: p.name
									}, p.id))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									className: "field",
									"aria-label": "Department",
									value: filters.department,
									onChange: (e) => setFilters({ department: e.target.value }),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "all",
										children: "All departments"
									}), [...new Set(book.projects.map((p) => p.department))].map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: d }, d))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									className: "field",
									"aria-label": "Status",
									value: filters.status,
									onChange: (e) => setFilters({ status: e.target.value }),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "all",
											children: "All statuses"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "active",
											children: "Active"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "expiring",
											children: "Expiring soon"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "expired",
											children: "Expired"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "pending_release",
											children: "Pending release"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "closed",
											children: "Closed"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "invoked",
											children: "Invoked"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "disputed",
											children: "Disputed"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "pending_approval",
											children: "Pending approval"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "cancelled",
											children: "Cancelled"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									className: "field",
									"aria-label": "Expiry window",
									value: filters.expiryBucket,
									onChange: (e) => setFilters({
										expiryBucket: e.target.value,
										expiryMonth: ""
									}),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "all",
											children: "Any expiry"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "30",
											children: "Within 30 days"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "60",
											children: "Within 60 days"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "90",
											children: "Within 90 days"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "expired",
											children: "Already expired"
										})
									]
								})
							]
						}),
						model.narrowFilters ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-xs text-muted",
							children: [
								"Portfolio cards follow these filters. Bank limits still use the full issued book",
								filters.bankId !== "all" ? " of the selected bank" : "",
								" so available headroom is not overstated.",
								filters.expiryMonth ? ` Expiry month ${filters.expiryMonth} is applied.` : ""
							]
						}) : null
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					className: "px-4 py-4 md:px-6 md:py-5",
					children
				})]
			})
		]
	});
}
/**
* App-wide client provider mounted once near the root (in `src/routes/__root.tsx`):
*
*   <AuthProvider><Outlet /></AuthProvider>
*
* Better Auth's React client (`@/lib/auth/client`) needs NO context provider —
* its `useSession()` works standalone — so this is a passthrough today. It's
* kept as the single, stable mount point for any future client-side providers
* (e.g. a toast or theme provider) without churning the root shell.
*/
function AuthProvider({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
var CONNECTOR_TOKEN_READY_EVENT = "grok:connector-token-ready";
function isGrokEmbedderOrigin(origin) {
	try {
		const url = new URL(origin);
		if (url.protocol !== "https:" && url.protocol !== "http:") return false;
		const host = url.hostname.toLowerCase();
		if (host === "grok.com" || host.endsWith(".grok.com")) return true;
		if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return true;
		return false;
	} catch {
		return false;
	}
}
function isSandboxPreviewGuestHost(hostname) {
	const host = hostname.toLowerCase();
	return host === "grok-sandbox.com" || host.endsWith(".grok-sandbox.com");
}
function isRemintPreviewPair(guestHost, parentHost) {
	const guest = guestHost.toLowerCase();
	const parent = parentHost.toLowerCase();
	const i = guest.indexOf(".preview.");
	if (i <= 0) return false;
	const label = guest.slice(0, i);
	const rest = guest.slice(i + 9);
	if (label.includes(".") || !rest.includes(".")) return false;
	return parent === rest || parent === `grok.${rest}`;
}
function resolveParentEmbedderOrigin(parentIsSelf, referrer, ancestorOrigin, guestHostname = "") {
	if (parentIsSelf) return null;
	for (const candidate of [referrer, ancestorOrigin ?? ""].filter(Boolean)) try {
		const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
		if (url.protocol !== "https:" && url.protocol !== "http:") continue;
		if (isGrokEmbedderOrigin(url.origin)) return url.origin;
		if (isSandboxPreviewGuestHost(guestHostname) || isRemintPreviewPair(guestHostname, url.hostname)) return url.origin;
	} catch {}
	return null;
}
/**
* Guest side of the grok-web ↔ sandbox preview postMessage bridge.
*
* Activates only when this page is framed by an allowlisted Grok embedder.
* Top-level runs (download/export, local `npm run dev`, deployed sites) noop.
*/
var PREVIEW_BRIDGE_CHANNEL = "grok-preview-bridge";
var EnvelopeSchema = object({
	channel: literal(PREVIEW_BRIDGE_CHANNEL),
	version: number().int().positive(),
	type: string().min(1)
});
var HelloSchema = EnvelopeSchema.extend({ type: literal("hello") });
var NavigateSchema = EnvelopeSchema.extend({
	type: literal("navigate"),
	path: string().min(1)
});
var HistorySchema = EnvelopeSchema.extend({
	type: literal("history"),
	delta: union([literal(-1), literal(1)])
});
var ConnectorTokenReadySchema = EnvelopeSchema.extend({ type: literal("connector-token-ready") });
function isSafeBridgePath(path) {
	if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return false;
	try {
		return new URL(path, "https://preview.invalid").origin === "https://preview.invalid";
	} catch {
		return false;
	}
}
/**
* Origin of the Grok embedder framing this page, or null when the page runs
* top-level (download/export, local `npm run dev`, deployed sites) or under a
* non-Grok parent. Client-only; null during SSR.
*/
function resolveCurrentEmbedderOrigin() {
	if (typeof window === "undefined") return null;
	const ancestorOrigin = typeof location.ancestorOrigins !== "undefined" && location.ancestorOrigins.length > 0 ? location.ancestorOrigins[0] : null;
	return resolveParentEmbedderOrigin(window.parent === window, document.referrer, ancestorOrigin, window.location.hostname);
}
/**
* Install host↔guest messaging. Returns a dispose function.
* Noops (returns a no-op dispose) when not embedded under a Grok parent.
*/
function installPreviewHostBridge(options = {}) {
	const parentOrigin = resolveCurrentEmbedderOrigin();
	if (parentOrigin === null) return () => {};
	const ROOT_STATE_KEY = "__grokPreviewBridgeRoot";
	const originalPushState = window.history.pushState.bind(window.history);
	const originalReplaceState = window.history.replaceState.bind(window.history);
	const isAtHistoryRoot = () => {
		const state = window.history.state;
		return Boolean(state && typeof state === "object" && state[ROOT_STATE_KEY] === true);
	};
	try {
		const current = window.history.state;
		if (!(current !== null && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, ROOT_STATE_KEY))) {
			const isRoot = window.history.length <= 1;
			originalReplaceState(current && typeof current === "object" ? {
				...current,
				[ROOT_STATE_KEY]: isRoot
			} : { [ROOT_STATE_KEY]: isRoot }, "", window.location.href);
		}
	} catch {}
	const post = (message) => {
		window.parent.postMessage(message, parentOrigin);
	};
	const reportLocation = () => {
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "location",
			path: window.location.pathname || "/",
			search: window.location.search,
			hash: window.location.hash
		});
	};
	const reportRoutes = () => {
		const paths = options.getRoutePaths?.() ?? [];
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "routes",
			paths
		});
	};
	const defaultNavigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		try {
			const url = new URL(path, window.location.origin);
			if (url.origin !== window.location.origin) return;
			const next = `${url.pathname}${url.search}${url.hash}`;
			window.history.pushState(window.history.state, "", next);
			window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
		} catch {}
	};
	const navigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		if (options.navigate) {
			options.navigate(path);
			return;
		}
		defaultNavigate(path);
	};
	const announce = () => {
		reportLocation();
		reportRoutes();
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "ready"
		});
	};
	const onHello = (data) => {
		if (!HelloSchema.safeParse(data).success) return;
		announce();
	};
	const onNavigate = (data) => {
		const parsed = NavigateSchema.safeParse(data);
		if (!parsed.success) return;
		navigate(parsed.data.path);
		queueMicrotask(reportLocation);
	};
	const onHistory = (data) => {
		const parsed = HistorySchema.safeParse(data);
		if (!parsed.success) return;
		if (parsed.data.delta === -1 && isAtHistoryRoot()) return;
		window.history.go(parsed.data.delta);
	};
	const onConnectorTokenReady = (data) => {
		if (!ConnectorTokenReadySchema.safeParse(data).success) return;
		window.dispatchEvent(new Event(CONNECTOR_TOKEN_READY_EVENT));
	};
	const hostMessageHandlers = /* @__PURE__ */ new Map([
		["hello", onHello],
		["navigate", onNavigate],
		["history", onHistory],
		["connector-token-ready", onConnectorTokenReady]
	]);
	const onMessage = (event) => {
		if (event.source !== window.parent) return;
		if (event.origin !== parentOrigin) return;
		const envelope = EnvelopeSchema.safeParse(event.data);
		if (!envelope.success || envelope.data.version !== 1) return;
		hostMessageHandlers.get(envelope.data.type)?.(event.data);
	};
	const onPopState = () => {
		reportLocation();
	};
	const onHashChange = () => {
		reportLocation();
	};
	window.history.pushState = (data, unused, url) => {
		const next = data && typeof data === "object" ? {
			...data,
			[ROOT_STATE_KEY]: false
		} : data;
		originalPushState(next, unused, url);
		reportLocation();
	};
	window.history.replaceState = (data, unused, url) => {
		const next = isAtHistoryRoot() ? {
			...data && typeof data === "object" ? data : {},
			[ROOT_STATE_KEY]: true
		} : data;
		originalReplaceState(next, unused, url);
		reportLocation();
	};
	window.addEventListener("message", onMessage);
	window.addEventListener("popstate", onPopState);
	window.addEventListener("hashchange", onHashChange);
	announce();
	return () => {
		window.removeEventListener("message", onMessage);
		window.removeEventListener("popstate", onPopState);
		window.removeEventListener("hashchange", onHashChange);
		window.history.pushState = originalPushState;
		window.history.replaceState = originalReplaceState;
	};
}
/** Collect static path patterns from a TanStack route tree (best-effort). */
function collectRoutePathsFromTree(routeTree) {
	const paths = /* @__PURE__ */ new Set();
	const walk = (node) => {
		if (!node || typeof node !== "object") return;
		const record = node;
		const full = typeof record.fullPath === "string" ? record.fullPath : typeof record.path === "string" ? record.path : null;
		if (full !== null && full !== "") paths.add(full.startsWith("/") ? full : `/${full}`);
		else if (full === "") paths.add("/");
		const children = record.children;
		if (Array.isArray(children)) for (const child of children) walk(child);
		else if (children && typeof children === "object") for (const child of Object.values(children)) walk(child);
	};
	walk(routeTree);
	return [...paths];
}
/**
* Mount once in `__root.tsx` so the Grok preview chrome can drive navigation
* (and later receive registered routes). Noops when the app is not embedded.
*/
function PreviewHostBridge() {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		return installPreviewHostBridge({
			navigate: (path) => {
				router.history.push(path);
			},
			getRoutePaths: () => collectRoutePathsFromTree(router.routeTree)
		});
	}, [router]);
	return null;
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
/** Loaded only inside server-fn handlers so the client bundle never imports server modules. */
var RoleSchema = _enum([
	"cfo",
	"treasury_head",
	"finance_manager",
	"operations",
	"viewer"
]);
var Actor = object({
	role: RoleSchema,
	name: string().trim().min(2).max(80)
});
var DateStr = string().regex(/^\d{4}-\d{2}-\d{2}$/);
var BgInput = object({
	actor: Actor,
	bgRef: string().trim().min(3).max(60),
	direction: _enum(["issued", "received"]),
	beneficiaryName: string().trim().min(2).max(160),
	applicantName: string().trim().min(2).max(160),
	bankId: string().trim().min(1).max(40),
	branch: string().trim().max(120).optional().default(""),
	bgType: _enum([
		"performance",
		"bid",
		"advance",
		"surety"
	]),
	purpose: string().trim().min(3).max(400),
	projectId: string().trim().max(40).optional().default(""),
	department: string().trim().min(2).max(80),
	originalAmount: number().positive().max(0x9184e72a000),
	currency: literal("INR"),
	issueDate: DateStr,
	effectiveDate: DateStr,
	expiry: DateStr,
	claimEnd: DateStr,
	enforcementEnd: DateStr,
	instrument: _enum(["paper", "ebg"]).default("paper"),
	marginPct: number().min(0).max(100),
	marginMode: _enum([
		"none",
		"cash",
		"fd",
		"mixed"
	]),
	cashMarginAmount: number().min(0).max(0x9184e72a000),
	commissionRate: number().min(0).max(20).nullable(),
	staffId: string().max(40).optional().default(""),
	remarks: string().max(800).optional().default(""),
	requiredAmount: number().min(0).max(0x9184e72a000).nullable(),
	allowDuplicate: boolean().optional().default(false)
});
var getBook = createServerFn({ method: "GET" }).handler(createSsrRpc("360acd34719660d1e7d9f086490b4667dd85968e585e06e28fcf9f9e19b25fa0"));
var getDocumentFile = createServerFn({ method: "GET" }).inputValidator((input) => object({ id: string().min(1).max(80) }).parse(input)).handler(createSsrRpc("97f9b984ce9f8cb51ac1008f12a44bdd6ba4d0868fb1406cdcd9504bab574d57"));
var createGuarantee = createServerFn({ method: "POST" }).inputValidator((input) => BgInput.parse(input)).handler(createSsrRpc("7a9bcdcb01ae0350405caa740f1e14b0c64d067a03fb163f61ed68074fd91cbf"));
var RemarkInput = object({
	actor: Actor,
	bgId: string().min(1).max(80),
	remarks: string().max(800),
	renewalStatus: string().max(40),
	docStatus: string().max(40)
});
var saveRemark = createServerFn({ method: "POST" }).inputValidator((input) => RemarkInput.parse(input)).handler(createSsrRpc("04a15b3204051341a7210c9390617b7a5320bcadb2346fcd1c9f090cf3ba1e70"));
var AmendmentInput = object({
	actor: Actor,
	bgId: string().min(1).max(80),
	amendmentRef: string().trim().min(2).max(60),
	kind: _enum([
		"amount_enhancement",
		"amount_reduction",
		"expiry_extension",
		"claim_extension",
		"beneficiary",
		"contract",
		"other"
	]),
	amendmentDate: DateStr,
	effectiveDate: DateStr,
	amountDelta: number().min(-0x9184e72a000).max(0x9184e72a000),
	newExpiry: string().max(10).optional().default(""),
	newClaimEnd: string().max(10).optional().default(""),
	newBeneficiary: string().max(160).optional().default(""),
	notes: string().max(400).optional().default("")
});
var submitAmendment = createServerFn({ method: "POST" }).inputValidator((input) => AmendmentInput.parse(input)).handler(createSsrRpc("283b151a95d29b0b27ada5e52d3c4af300923debf3feb4a0aefd2bff84f03d50"));
var MovementInput = object({
	actor: Actor,
	bgId: string().min(1).max(80),
	txnDate: DateStr,
	kind: _enum([
		"invocation",
		"partial_invocation",
		"partial_release",
		"full_release",
		"cancellation"
	]),
	amount: number().positive().max(0x9184e72a000),
	notes: string().max(400).optional().default("")
});
var submitMovement = createServerFn({ method: "POST" }).inputValidator((input) => MovementInput.parse(input)).handler(createSsrRpc("0eb31932bd542379324670b5da8446d3261f732aa619929c718f8c313f7cd1d6"));
var ReleaseInput = object({
	actor: Actor,
	bgId: string().min(1).max(80),
	status: _enum([
		"active",
		"expired_claim_pending",
		"claim_completed_confirmation",
		"release_requested",
		"original_awaited",
		"bank_processing",
		"fd_lien_pending",
		"margin_refund_pending",
		"fully_released",
		"invoked_disputed"
	]),
	beneficiaryConfirmation: string().max(40),
	originalReturnStatus: string().max(40),
	bankConfirmation: string().max(40),
	fdLienStatus: string().max(40),
	marginRefundStatus: string().max(40),
	remarks: string().max(600),
	dischargeRequestedOn: string().max(10).optional().default("")
});
var saveRelease = createServerFn({ method: "POST" }).inputValidator((input) => ReleaseInput.parse(input)).handler(createSsrRpc("0ecf2a36a12a76cf8e31da74caf19924c50cfe56ae09abb622dfd6bad5d11ed7"));
var FdInput = object({
	actor: Actor,
	fdId: string().min(1).max(80),
	action: _enum(["request", "release"]),
	notes: string().max(400).optional().default("")
});
var updateFd = createServerFn({ method: "POST" }).inputValidator((input) => FdInput.parse(input)).handler(createSsrRpc("43c84362fa21535ed2090be1f3ed247a9eca9b7b9c834008d494805eb34dabb3"));
var DecisionInput = object({
	actor: Actor,
	approvalId: string().min(1).max(80),
	decision: _enum(["approved", "rejected"]),
	remarks: string().max(400).optional().default("")
});
var decideApproval = createServerFn({ method: "POST" }).inputValidator((input) => DecisionInput.parse(input)).handler(createSsrRpc("d5df3044b1ff965ee4596fbae29a3f47e070f2a6825991bb4d198bd93935bed4"));
var NoteInput = object({
	actor: Actor,
	id: string().min(1).max(180),
	status: _enum([
		"open",
		"acknowledged",
		"in_progress",
		"resolved"
	]),
	remarks: string().max(600),
	assignee: string().max(80)
});
var saveException = createServerFn({ method: "POST" }).inputValidator((input) => NoteInput.parse(input)).handler(createSsrRpc("9c1a7952f4521422de00a49658944d29edee2a0a59817c682cb0a108647d6dfa"));
var ReconInput = object({
	actor: Actor,
	id: string().min(1).max(80),
	status: _enum([
		"not_reconciled",
		"matched",
		"mismatch",
		"under_investigation",
		"resolved"
	]),
	resolution: string().max(600)
});
var saveRecon = createServerFn({ method: "POST" }).inputValidator((input) => ReconInput.parse(input)).handler(createSsrRpc("c87686fc197c24d5708e3d2aada1c573651fc47f1080cde60b245bdb3b56cbd8"));
var SettingsInput = object({
	actor: Actor,
	utilWarnPct: number().min(1).max(100),
	utilCriticalPct: number().min(1).max(150),
	maxBankConcentrationPct: number().min(1).max(100),
	maxProjectBgRatio: number().min(1).max(100),
	maxCollateralPct: number().min(1).max(100),
	highCommissionPct: number().min(0).max(20),
	maxBgTypePct: number().min(1).max(100),
	reminderDays: array(number().int().min(1).max(365)).min(1).max(8)
});
var saveSettings = createServerFn({ method: "POST" }).inputValidator((input) => SettingsInput.parse(input)).handler(createSsrRpc("8358df33b84b0b95821438ef64da454924ca2eb08fec5d1bcee21f3941956d9c"));
var FxInput = object({
	actor: Actor,
	currency: _enum([
		"USD",
		"EUR",
		"GBP",
		"AED"
	]),
	rateInr: number().positive().max(1e3),
	asOf: DateStr
});
createServerFn({ method: "POST" }).inputValidator((input) => FxInput.parse(input)).handler(createSsrRpc("ff75ff000ea78e1aafa3c7e8eb0755021aa8cc43d4e44f341ee8ba6666bd93a4"));
var ImportRow = object({
	bgRef: string().trim().min(3).max(60),
	direction: _enum(["issued", "received"]),
	beneficiaryName: string().trim().min(2).max(160),
	applicantName: string().trim().min(2).max(160),
	bankId: string().trim().min(1).max(40),
	bgType: _enum([
		"performance",
		"bid",
		"advance",
		"surety"
	]),
	purpose: string().trim().min(3).max(400),
	department: string().trim().min(2).max(80),
	projectId: string().max(40).optional().default(""),
	originalAmount: number().positive(),
	currency: literal("INR"),
	issueDate: DateStr,
	expiry: DateStr,
	claimEnd: DateStr
});
createServerFn({ method: "POST" }).inputValidator((input) => object({
	actor: Actor,
	rows: array(ImportRow).min(1).max(200)
}).parse(input)).handler(createSsrRpc("cfa719313ae111cd8aaecc9abff46717262140941cc13e3c91dea3b2dac1d816"));
var DocInput = object({
	actor: Actor,
	bgId: string().min(1).max(80),
	docType: _enum([
		"original",
		"amendment",
		"advice",
		"fd",
		"renewal",
		"closure"
	]),
	title: string().trim().min(2).max(160),
	fileName: string().max(180).optional().default(""),
	notes: string().max(400).optional().default(""),
	contentB64: string().max(7e5).optional().default("")
});
var addDocument = createServerFn({ method: "POST" }).inputValidator((input) => DocInput.parse(input)).handler(createSsrRpc("053fd48c384754756ba3e8d5a3db695b974be3cadf4ffe3b9809d0e634d86e4c"));
var ChargeInput = object({
	actor: Actor,
	bgId: string().max(80).optional().default(""),
	bankId: string().min(1).max(40),
	projectId: string().max(40).optional().default(""),
	txnDate: DateStr,
	kind: _enum([
		"commission",
		"processing",
		"amendment",
		"renewal",
		"gst",
		"other"
	]),
	amountInr: number().positive().max(0xe8d4a51000),
	notes: string().max(300).optional().default("")
});
var addCharge = createServerFn({ method: "POST" }).inputValidator((input) => ChargeInput.parse(input)).handler(createSsrRpc("436aa63b9bb3be2843b18bb1b6888fd841e4767f9579e7b6f6212f5a20354db5"));
var LimitInput = object({
	actor: Actor,
	bankId: string().min(1).max(40),
	adhoc: number().min(0).max(0x9184e72a000),
	notes: string().max(300).optional().default("")
});
var requestAdhoc = createServerFn({ method: "POST" }).inputValidator((input) => LimitInput.parse(input)).handler(createSsrRpc("53dd28aa2023f24947abd4064465b1c8efae1c1de77f9fffe6f2c6bb89add0fc"));
var AlertInput = object({
	actor: Actor,
	bgId: string().min(1).max(80),
	expiryDays: number().int().min(0).max(365),
	claimDays: number().int().min(0).max(365),
	commissionPct: number().min(0).max(20).nullable()
});
var saveAlert = createServerFn({ method: "POST" }).inputValidator((input) => AlertInput.parse(input)).handler(createSsrRpc("a35f2682b82ec34f926af9964f02be0c60416785d2b115ee18945a3192de40f6"));
var extractGuaranteePdf = createServerFn({ method: "POST" }).inputValidator((input) => object({
	fileName: string().trim().min(1).max(180),
	contentB64: string().min(32).max(8e6)
}).parse(input)).handler(createSsrRpc("c02bf293767cd3b24544d9e34ab0cdb081434c5f58c9439b302c62fe14ecbebd"));
var styles_default = "/assets/styles-By9lNwJ1.css";
var Route$19 = createRootRoute({
	loader: () => getBook(),
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "Bank Guarantee Tracker" },
			{
				name: "description",
				content: "Bank Guarantee Tracker for Ceigall Infra, India. Amounts are in Indian rupees."
			},
			{
				name: "theme-color",
				content: "#0c2340"
			}
		],
		links: [
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg"
			},
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=Source+Serif+4:opsz,wght@8..60,500;8..60,600&display=swap"
			},
			{
				rel: "manifest",
				href: "/__grok/manifest.webmanifest"
			},
			{
				rel: "apple-touch-icon",
				href: "/__grok/icon-180.png"
			}
		]
	}),
	component: Root
});
function Root() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewHostBridge, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AuthProvider, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, { position: "top-right" })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
		] })]
	});
}
var $$splitComponentImporter$18 = () => import("./routes-CLQmI8bc.mjs");
var Route$18 = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter$18, "component") });
var $$splitComponentImporter$17 = () => import("./approvals-ZrPFYxG5.mjs");
var Route$17 = createFileRoute("/approvals")({ component: lazyRouteComponent($$splitComponentImporter$17, "component") });
var $$splitComponentImporter$16 = () => import("./banks-B7KdaHRe.mjs");
var Route$16 = createFileRoute("/banks")({
	validateSearch: object({
		bank: string().optional().default(""),
		bg: string().optional().default("")
	}),
	component: lazyRouteComponent($$splitComponentImporter$16, "component")
});
var $$splitComponentImporter$15 = () => import("./calendar-DT3BS4yu.mjs");
var Route$15 = createFileRoute("/calendar")({ component: lazyRouteComponent($$splitComponentImporter$15, "component") });
var $$splitComponentImporter$14 = () => import("./charges-DlBK_VG_.mjs");
var Route$14 = createFileRoute("/charges")({ component: lazyRouteComponent($$splitComponentImporter$14, "component") });
var $$splitComponentImporter$13 = () => import("./collateral-B7aCJqcI.mjs");
var Route$13 = createFileRoute("/collateral")({ component: lazyRouteComponent($$splitComponentImporter$13, "component") });
var $$splitComponentImporter$12 = () => import("./compliance-CSQbY-tW.mjs");
var Route$12 = createFileRoute("/compliance")({ component: lazyRouteComponent($$splitComponentImporter$12, "component") });
var $$splitComponentImporter$11 = () => import("./concentration-CHvHEkwy.mjs");
var Route$11 = createFileRoute("/concentration")({ component: lazyRouteComponent($$splitComponentImporter$11, "component") });
var $$splitComponentImporter$10 = () => import("./exceptions-B-Occnao.mjs");
var Route$10 = createFileRoute("/exceptions")({ component: lazyRouteComponent($$splitComponentImporter$10, "component") });
var $$splitComponentImporter$9 = () => import("./expired-baZmzviR.mjs");
var Route$9 = createFileRoute("/expired")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
var $$splitComponentImporter$8 = () => import("./guide-B7-yM5oE.mjs");
var Route$8 = createFileRoute("/guide")({ component: lazyRouteComponent($$splitComponentImporter$8, "component") });
var $$splitComponentImporter$7 = () => import("./issued-Bkr2SFrD.mjs");
var Route$7 = createFileRoute("/issued")({ component: lazyRouteComponent($$splitComponentImporter$7, "component") });
var $$splitComponentImporter$6 = () => import("./projects-D0PGCPkh.mjs");
var Route$6 = createFileRoute("/projects")({ component: lazyRouteComponent($$splitComponentImporter$6, "component") });
var $$splitComponentImporter$5 = () => import("./received-DxCwrMrX.mjs");
var Route$5 = createFileRoute("/received")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
var $$splitComponentImporter$4 = () => import("./register-CvOOsoHU.mjs");
var Route$4 = createFileRoute("/register")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("./releases-BfiVMHdd.mjs");
var Route$3 = createFileRoute("/releases")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./reports-BS9ZQTUn.mjs");
var Route$2 = createFileRoute("/reports")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("./settings-jcWn5qW8.mjs");
var Route$1 = createFileRoute("/settings")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./guarantees._id-ogUAF2cS.mjs");
var Route = createFileRoute("/guarantees/$id")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var rootRouteChildren = {
	IndexRoute: Route$18.update({
		id: "/",
		path: "/",
		getParentRoute: () => Route$19
	}),
	ApprovalsRoute: Route$17.update({
		id: "/approvals",
		path: "/approvals",
		getParentRoute: () => Route$19
	}),
	BanksRoute: Route$16.update({
		id: "/banks",
		path: "/banks",
		getParentRoute: () => Route$19
	}),
	CalendarRoute: Route$15.update({
		id: "/calendar",
		path: "/calendar",
		getParentRoute: () => Route$19
	}),
	ChargesRoute: Route$14.update({
		id: "/charges",
		path: "/charges",
		getParentRoute: () => Route$19
	}),
	CollateralRoute: Route$13.update({
		id: "/collateral",
		path: "/collateral",
		getParentRoute: () => Route$19
	}),
	ComplianceRoute: Route$12.update({
		id: "/compliance",
		path: "/compliance",
		getParentRoute: () => Route$19
	}),
	ConcentrationRoute: Route$11.update({
		id: "/concentration",
		path: "/concentration",
		getParentRoute: () => Route$19
	}),
	ExceptionsRoute: Route$10.update({
		id: "/exceptions",
		path: "/exceptions",
		getParentRoute: () => Route$19
	}),
	ExpiredRoute: Route$9.update({
		id: "/expired",
		path: "/expired",
		getParentRoute: () => Route$19
	}),
	GuideRoute: Route$8.update({
		id: "/guide",
		path: "/guide",
		getParentRoute: () => Route$19
	}),
	IssuedRoute: Route$7.update({
		id: "/issued",
		path: "/issued",
		getParentRoute: () => Route$19
	}),
	ProjectsRoute: Route$6.update({
		id: "/projects",
		path: "/projects",
		getParentRoute: () => Route$19
	}),
	ReceivedRoute: Route$5.update({
		id: "/received",
		path: "/received",
		getParentRoute: () => Route$19
	}),
	RegisterRoute: Route$4.update({
		id: "/register",
		path: "/register",
		getParentRoute: () => Route$19
	}),
	ReleasesRoute: Route$3.update({
		id: "/releases",
		path: "/releases",
		getParentRoute: () => Route$19
	}),
	ReportsRoute: Route$2.update({
		id: "/reports",
		path: "/reports",
		getParentRoute: () => Route$19
	}),
	SettingsRoute: Route$1.update({
		id: "/settings",
		path: "/settings",
		getParentRoute: () => Route$19
	}),
	GuaranteesIdRoute: Route.update({
		id: "/guarantees/$id",
		path: "/guarantees/$id",
		getParentRoute: () => Route$19
	})
};
var routeTree = Route$19._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function getRouter() {
	return createRouter({
		routeTree,
		rewrite: previewPathRewrite(),
		defaultErrorComponent: AppErrorComponent
	});
}
//#endregion
export { useMoney as C, useModel as S, submitAmendment as _, addDocument as a, useBook as b, extractGuaranteePdf as c, saveAlert as d, saveException as f, saveSettings as g, saveRemark as h, addCharge as i, getDocumentFile as l, saveRelease as m, Route as n, createGuarantee as o, saveRecon as p, Route$16 as r, decideApproval as s, router_exports as t, requestAdhoc as u, submitMovement as v, useDesk as w, useCommit as x, updateFd as y };
