import { o as __toESM } from "../_runtime.mjs";
import { Q as require_react, T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { g as pct, m as isoDate, o as bgTypeLabel, p as expirySeries } from "./engine-B8Gqu1lL.mjs";
import { t as can } from "./permissions-Cpk7pTyH.mjs";
import { S as useModel, b as useBook, p as saveRecon, w as useDesk, x as useCommit } from "./router-CyH-_KBc.mjs";
import { a as HBars, i as ExpiryChart, n as CompareChart, r as Donut, t as BankChart } from "./charts-DufKXggJ.mjs";
import { n as exportTable, r as printReport, t as exportRegister } from "./export-client-D_t9uOI-.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reports-BS9ZQTUn.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var REPORTS = [
	"BG register",
	"Bank exposure",
	"Expiry",
	"Claim period",
	"Margin and FD",
	"Pending release",
	"Commission",
	"Issued vs received",
	"Project cost",
	"Limit utilisation",
	"Received coverage",
	"Exceptions",
	"Monthly treasury summary"
];
function ReportsPage() {
	const book = useBook();
	const model = useModel();
	const role = useDesk((s) => s.role);
	const name = useDesk((s) => s.actorName);
	const commit = useCommit();
	const [which, setWhich] = (0, import_react.useState)("Monthly treasury summary");
	const [tab, setTab] = (0, import_react.useState)("report");
	const figure = reportFigure(which, model);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 flex flex-wrap items-end justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-2xl",
				children: "Reports and analytics"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "The chart is drawn from the same rows as the table under it. Header filters and the as-of date apply to both."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn btn-ghost",
						onClick: () => exportRegister(model.filtered, "csv"),
						children: "CSV"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn btn-ghost",
						onClick: () => exportRegister(model.filtered, "xls"),
						children: "Excel"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn btn-primary",
						onClick: printReport,
						children: "Print / PDF"
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-3 flex gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: `btn ${tab === "report" ? "btn-primary" : "btn-ghost"}`,
				onClick: () => setTab("report"),
				children: "Reports"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: `btn ${tab === "recon" ? "btn-primary" : "btn-ghost"}`,
				onClick: () => setTab("recon"),
				children: "Bank reconciliation"
			})]
		}),
		tab === "report" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 lg:grid-cols-[240px_1fr]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-1",
				children: REPORTS.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: `btn w-full justify-start ${which === r ? "btn-primary" : "btn-ghost"}`,
					onClick: () => setWhich(r),
					children: r
				}, r))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "panel p-4",
				id: "print-area",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl",
						children: which
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted",
						children: [
							book.settings.companyName,
							" · India · as of ",
							isoDate(model.asOf),
							" · INR"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: figure.note
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3",
						children: figure.chart
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full min-w-[28rem] text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
								className: "border-b border-line text-left text-xs text-muted",
								children: figure.columns.map((column, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: index === 0 ? "py-2 font-medium" : "py-2 text-right font-medium",
									children: column
								}, column))
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: figure.rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
								className: "border-b border-line",
								children: row.map((cell, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: index === 0 ? "py-2" : "num py-2 text-right",
									children: cell
								}, index))
							}, row.join("|"))) })]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn btn-ghost mt-4",
						onClick: () => exportTable(which, figure.columns, figure.rows, "xls"),
						children: "Download this report"
					})
				]
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Compare the internal register with the bank advice you imported."
			}), book.reconciliations.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "panel p-4 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "font-medium",
						children: [
							r.externalRef,
							" · ",
							r.bankName,
							" · ",
							r.issue.replaceAll("_", " ")
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-muted",
						children: r.remarks
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs",
						children: [
							"Bank amount ",
							r.bankAmount ?? "—",
							" · internal ",
							r.internalAmount ?? "—",
							" · expiry ",
							r.bankExpiry ? isoDate(r.bankExpiry) : "—"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-3 flex flex-wrap gap-2",
						onSubmit: (e) => {
							e.preventDefault();
							const fd = new FormData(e.currentTarget);
							commit(saveRecon({ data: {
								actor: {
									role,
									name
								},
								id: r.id,
								status: String(fd.get("status")),
								resolution: String(fd.get("resolution") ?? "")
							} }));
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: "field max-w-48",
								name: "status",
								defaultValue: r.status,
								children: [
									"not_reconciled",
									"matched",
									"mismatch",
									"under_investigation",
									"resolved"
								].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "field min-w-48 flex-1",
								name: "resolution",
								defaultValue: r.resolution,
								placeholder: "Resolution"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "btn btn-primary",
								type: "submit",
								disabled: !can(role, "reconcile"),
								children: "Save"
							})
						]
					})
				]
			}, r.id))]
		})
	] });
}
function reportFigure(which, model) {
	const money = (n) => new Intl.NumberFormat("en-IN", {
		style: "currency",
		currency: "INR",
		maximumFractionDigits: 0
	}).format(n);
	if (which === "BG register") {
		const types = Object.values(model.exposure.reduce((acc, fact) => {
			const name = bgTypeLabel(fact.bgType);
			acc[name] = acc[name] ?? {
				name,
				value: 0,
				count: 0
			};
			acc[name].value += fact.outstandingInr;
			acc[name].count += 1;
			return acc;
		}, {}));
		return {
			note: "Outstanding issued exposure by guarantee type.",
			chart: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Donut, { data: types }),
			columns: [
				"Type",
				"Guarantees",
				"Outstanding"
			],
			rows: types.map((row) => [
				row.name,
				String(row.count),
				money(row.value)
			])
		};
	}
	if (which === "Bank exposure" || which === "Limit utilisation") {
		const data = model.limits.map((bank) => ({
			name: bank.shortName,
			exposure: which === "Limit utilisation" ? bank.utilized : bank.bgUtil,
			utilized: bank.utilized,
			available: Math.max(0, bank.available),
			critical: bank.critical,
			warn: bank.warn
		}));
		return {
			note: which === "Limit utilisation" ? "Drawn amount against what is still unused. Red is critical, amber is watch." : "Issued BG outstanding against unused limit at each bank.",
			chart: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BankChart, {
				data,
				exposureName: which === "Limit utilisation" ? "Drawn" : "BG exposure"
			}),
			columns: [
				"Bank",
				which === "Limit utilisation" ? "Drawn" : "BG exposure",
				"Available",
				"Utilisation"
			],
			rows: model.limits.map((bank) => [
				bank.shortName,
				money(which === "Limit utilisation" ? bank.utilized : bank.bgUtil),
				money(bank.available),
				pct(bank.utilPct)
			])
		};
	}
	if (which === "Expiry") {
		const series = expirySeries(model.exposure, "month", "issued").slice(-8);
		return {
			note: "Issued outstanding falling due in each month.",
			chart: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExpiryChart, {
				data: series,
				onPick: () => void 0
			}),
			columns: [
				"Month",
				"Guarantees",
				"Amount"
			],
			rows: series.map((point) => [
				point.label,
				String(point.count),
				money(point.amount)
			])
		};
	}
	if (which === "Claim period") {
		const buckets = [
			["0–30 days", model.exposure.filter((fact) => fact.daysToClaim >= 0 && fact.daysToClaim <= 30)],
			["31–90 days", model.exposure.filter((fact) => fact.daysToClaim > 30 && fact.daysToClaim <= 90)],
			["91–180 days", model.exposure.filter((fact) => fact.daysToClaim > 90 && fact.daysToClaim <= 180)]
		];
		return {
			note: "Issued guarantees whose claim window ends inside the next six months.",
			chart: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HBars, { data: buckets.map(([name, rows]) => ({
				name,
				value: rows.reduce((sum, fact) => sum + fact.outstandingInr, 0)
			})) }),
			columns: [
				"Claim window",
				"Guarantees",
				"Outstanding"
			],
			rows: buckets.map(([name, rows]) => [
				name,
				String(rows.length),
				money(rows.reduce((sum, fact) => sum + fact.outstandingInr, 0))
			])
		};
	}
	if (which === "Margin and FD") {
		const bars = [
			{
				name: "Cash margin",
				value: model.collateral.cash
			},
			{
				name: "FD lien",
				value: model.collateral.fd
			},
			{
				name: "Unsecured",
				value: model.collateral.unsecured
			}
		];
		return {
			note: "Cash the bank has debited, deposits under lien, and issued exposure with neither.",
			chart: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HBars, { data: bars }),
			columns: ["Collateral", "Amount"],
			rows: bars.map((bar) => [bar.name, money(bar.value)])
		};
	}
	if (which === "Pending release") {
		const groups = /* @__PURE__ */ new Map();
		for (const fact of model.filtered.filter((row) => row.direction === "issued" && (row.pendingRelease || row.expired || row.closed))) {
			const group = groups.get(fact.releaseLabel) ?? {
				count: 0,
				collateral: 0
			};
			group.count += 1;
			group.collateral += fact.collateralInr;
			groups.set(fact.releaseLabel, group);
		}
		const bars = [...groups.entries()].map(([name, group]) => ({
			name,
			value: group.collateral,
			count: group.count
		}));
		return {
			note: "Collateral still blocked, grouped by where the release stands.",
			chart: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HBars, { data: bars.length ? bars : [{
				name: "None open",
				value: 0
			}] }),
			columns: [
				"Release step",
				"Cases",
				"Collateral"
			],
			rows: (bars.length ? bars : [{
				name: "None open",
				value: 0,
				count: 0
			}]).map((bar) => [
				bar.name,
				String(bar.count),
				money(bar.value)
			])
		};
	}
	if (which === "Commission") {
		const bars = [
			{
				name: "Annualised",
				value: model.commission.annualized
			},
			{
				name: "This period",
				value: model.commission.actual
			},
			{
				name: "Year to date",
				value: model.commission.ytd
			}
		];
		return {
			note: "Annualised is an estimate on current outstanding. The other two bars are amounts the banks have debited.",
			chart: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HBars, {
				data: bars,
				color: "#0c2340"
			}),
			columns: ["Measure", "Amount"],
			rows: bars.map((bar) => [bar.name, money(bar.value)])
		};
	}
	if (which === "Issued vs received") {
		const data = model.limits.map((bank) => ({
			name: bank.shortName,
			issued: model.exposure.filter((fact) => fact.bankId === bank.bankId).reduce((sum, fact) => sum + fact.outstandingInr, 0),
			received: model.received.filter((fact) => fact.bankId === bank.bankId).reduce((sum, fact) => sum + fact.outstandingInr, 0)
		})).filter((row) => row.issued || row.received);
		return {
			note: "Received bars are vendor cover. They are not added to issued exposure.",
			chart: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareChart, { data }),
			columns: [
				"Bank",
				"Issued",
				"Received"
			],
			rows: data.map((row) => [
				row.name,
				money(row.issued),
				money(row.received)
			])
		};
	}
	if (which === "Project cost") {
		const rows = model.projects.filter((project) => project.issuedInr > 0);
		return {
			note: "Issued outstanding on each project, next to the contract.",
			chart: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HBars, { data: rows.map((project) => ({
				name: project.code,
				value: project.issuedInr
			})) }),
			columns: [
				"Project",
				"Issued",
				"Of contract"
			],
			rows: rows.map((project) => [
				project.code,
				money(project.issuedInr),
				pct(project.bgToContractPct)
			])
		};
	}
	if (which === "Received coverage") {
		const rows = model.received.filter((fact) => fact.outstanding > 0);
		return {
			note: "Shortfall is required cover minus the guarantee we hold. A zero shortfall meets the contract.",
			chart: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HBars, {
				data: rows.map((fact) => ({
					name: fact.bgRef,
					value: Math.max(0, (fact.requiredInr ?? fact.outstandingInr) - fact.outstandingInr)
				})),
				color: "#b42318"
			}),
			columns: [
				"Guarantee",
				"Cover",
				"Shortfall"
			],
			rows: rows.map((fact) => [
				fact.bgRef,
				fact.coveragePct == null ? "—" : pct(fact.coveragePct),
				money(Math.max(0, (fact.requiredInr ?? fact.outstandingInr) - fact.outstandingInr))
			])
		};
	}
	if (which === "Exceptions") {
		const groups = /* @__PURE__ */ new Map();
		for (const item of model.exceptions) {
			const group = groups.get(item.category) ?? {
				count: 0,
				impact: 0
			};
			group.count += 1;
			group.impact += item.impactInr;
			groups.set(item.category, group);
		}
		const bars = [...groups.entries()].map(([name, group]) => ({
			name,
			value: group.impact,
			count: group.count
		}));
		return {
			note: "Bar length is the rupee impact of each exception category.",
			chart: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HBars, {
				data: bars.length ? bars : [{
					name: "None",
					value: 0
				}],
				color: "#9a6700"
			}),
			columns: [
				"Category",
				"Items",
				"Impact"
			],
			rows: (bars.length ? bars : [{
				name: "None",
				value: 0,
				count: 0
			}]).map((bar) => [
				bar.name,
				String(bar.count),
				money(bar.value)
			])
		};
	}
	const bars = [
		{
			name: "Issued exposure",
			value: model.reportingExposureInr
		},
		{
			name: "Limit available",
			value: model.limitTotals.available
		},
		{
			name: "Collateral",
			value: model.collateral.total
		},
		{
			name: "Commission",
			value: model.commission.annualized
		}
	];
	return {
		note: `${model.countActive} issued guarantees still outstanding. Open releases ${model.pendingRelease.count}. Open exceptions ${model.openExceptions}.`,
		chart: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HBars, { data: bars }),
		columns: ["Measure", "Amount"],
		rows: bars.map((bar) => [bar.name, money(bar.value)])
	};
}
//#endregion
export { ReportsPage as component };
