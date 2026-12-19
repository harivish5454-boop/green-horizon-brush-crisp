import { o as __toESM } from "../_runtime.mjs";
import { Q as require_react, S as Link, T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as signedPct, g as pct, o as bgTypeLabel, p as expirySeries } from "./engine-B8Gqu1lL.mjs";
import { C as useMoney, S as useModel, w as useDesk } from "./router-CyH-_KBc.mjs";
import { n as SectionTitle } from "./bits-BR3a8QhK.mjs";
import { a as HBars, i as ExpiryChart, n as CompareChart, r as Donut, t as BankChart } from "./charts-DufKXggJ.mjs";
import { t as RegisterTable } from "./register-table-DgAMsfg2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-CLQmI8bc.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Dashboard() {
	const model = useModel();
	const money = useMoney();
	const setFilters = useDesk((s) => s.setFilters);
	const [grain, setGrain] = (0, import_react.useState)("month");
	const series = expirySeries(model.exposure, grain, "issued").slice(-12);
	const banks = model.limits.map((b) => ({
		name: b.shortName,
		exposure: b.filteredExposure,
		utilized: b.utilized,
		available: Math.max(0, b.available),
		critical: b.critical,
		warn: b.warn
	}));
	const types = Object.values(model.exposure.reduce((acc, f) => {
		const name = bgTypeLabel(f.bgType);
		acc[name] = acc[name] ?? {
			name,
			value: 0
		};
		acc[name].value += f.outstandingInr;
		return acc;
	}, {}));
	const status = [
		"active",
		"expiring",
		"expired",
		"pending_release",
		"invoked",
		"closed",
		"disputed",
		"cancelled",
		"pending_approval"
	].map((key) => ({
		name: key.replaceAll("_", " "),
		value: model.filtered.filter((f) => f.direction === "issued" && f.statusBucket === key).reduce((n, f) => n + f.outstandingInr, 0)
	})).filter((r) => r.value > 0);
	const compare = model.limits.map((b) => ({
		name: b.shortName,
		issued: model.exposure.filter((f) => f.bankId === b.bankId).reduce((n, f) => n + f.outstandingInr, 0),
		received: model.received.filter((f) => f.bankId === b.bankId).reduce((n, f) => n + f.outstandingInr, 0)
	})).filter((r) => r.issued || r.received);
	const claimIssued = model.exposure.filter((f) => f.daysToClaim >= 0 && f.daysToClaim <= 180);
	const claimReceived = model.received.filter((f) => f.daysToClaim >= 0 && f.daysToClaim <= 180);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: ["Bank Guarantee Tracker for Ceigall Infra, India. The book is kept in Indian rupees. Issued exposure is never added to guarantees received from vendors. A bank advice PDF is staged under Master data until a checker approves it. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					className: "text-teal",
					to: "/compliance",
					children: "Legal compliance"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Total active BG exposure",
						value: money(model.reportingExposureInr),
						hint: `${model.countActive} issued guarantees still outstanding, including expired items not yet released.`,
						foot: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"MoM ",
							signedPct(model.momPct),
							" · YoY ",
							signedPct(model.yoyPct),
							" · received protection is excluded"
						] }),
						href: "/register"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Available bank credit limit",
						value: money(model.limitTotals.available),
						hint: `${money(model.limitTotals.utilized)} used of ${money(model.limitTotals.sanctioned)} sanctioned, including LC and other shared drawings.`,
						foot: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
							pct: model.limitTotals.utilPct,
							label: pct(model.limitTotals.utilPct),
							warn: model.limitTotals.utilPct >= 80
						}),
						href: "/banks"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Upcoming BG expiries",
						value: String(model.expiry30.count),
						hint: `${money(model.expiry30.amount)} within 30 days · ${model.expiry60.count} / ${money(model.expiry60.amount)} within 60 · ${model.expiry90.count} within 90.`,
						foot: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Claim period end is tracked separately and does not close a BG." }),
						href: "/calendar"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Total margin money blocked",
						value: money(model.collateral.total),
						hint: `Cash ${money(model.collateral.cash)} · FD lien ${money(model.collateral.fd)} · ${model.collateral.fdCount} deposits. Not double-counted.`,
						foot: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							pct(model.collateral.pct),
							" of issued exposure · unsecured ",
							money(model.collateral.unsecured)
						] }),
						href: "/collateral"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Annualised BG commission",
						value: money(model.commission.annualized),
						hint: `Estimate on current outstanding at bank card rates. Actual debits this period ${money(model.commission.actual)}.`,
						foot: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Year-to-date actual charges ",
							money(model.commission.ytd),
							" · avg rate ",
							pct(model.commission.avgRate, 2)
						] }),
						href: "/charges"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Pending BG releases",
						value: String(model.pendingRelease.count),
						hint: `${money(model.pendingRelease.collateral)} collateral still tied up. FD lien steps ${model.pendingRelease.fdPending}. Margin refunds ${model.pendingRelease.marginPending}.`,
						foot: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Original instrument awaited in ",
							model.pendingRelease.originalPending,
							" cases."
						] }),
						href: "/releases"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-3 xl:grid-cols-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "panel p-4 xl:col-span-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
							title: "BG expiry timeline",
							action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex gap-1",
								children: [
									"month",
									"quarter",
									"fy"
								].map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: `btn h-8 px-2 text-xs ${grain === g ? "btn-primary" : "btn-ghost"}`,
									onClick: () => setGrain(g),
									children: g === "fy" ? "Financial year" : g
								}, g))
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExpiryChart, {
							data: series,
							onPick: (key) => {
								if (grain === "month" && key) setFilters({ expiryMonth: key });
							}
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-xs text-muted",
							children: "Click a month to filter the register. Amounts are issued outstanding in Indian rupees."
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "panel p-4 xl:col-span-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
						title: "Bank exposure and limit",
						action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/banks",
							className: "text-xs font-medium text-teal",
							children: "Limits"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BankChart, { data: banks })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-3 xl:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "panel p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { title: "Exposure by BG type" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Donut, { data: types })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "panel p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { title: "Issued vs received" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareChart, { data: compare }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-xs text-muted",
								children: "Received bars are contractual protection. They are not added to contingent exposure or to our credit limits."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "panel p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { title: "Portfolio status" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HBars, {
							data: status,
							color: "#0c2340"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-3 xl:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "panel p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
							title: "Margin and FD",
							action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/collateral",
								className: "text-xs font-medium text-teal",
								children: "Open tracker"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HBars, { data: [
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
						] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "panel p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, { title: "Claim period, next 180 days" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-3 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "panel-tight p-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs text-muted",
											children: "Issued"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "num mt-1 text-lg font-semibold",
											children: claimIssued.length
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs text-muted",
											children: money(claimIssued.reduce((n, f) => n + f.outstandingInr, 0))
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "panel-tight p-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs text-muted",
											children: "Received"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "num mt-1 text-lg font-semibold",
											children: claimReceived.length
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs text-muted",
											children: money(claimReceived.reduce((n, f) => n + f.outstandingInr, 0))
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-3 space-y-2 text-sm",
								children: model.exposure.filter((f) => f.daysToClaim >= 0 && f.daysToClaim <= 90).slice(0, 4).map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/guarantees/$id",
										params: { id: f.id },
										className: "truncate",
										children: f.bgRef
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "num text-warn",
										children: [f.daysToClaim, "d"]
									})]
								}, f.id))
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "panel p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
							title: "Project cost snapshot",
							action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/projects",
								className: "text-xs font-medium text-teal",
								children: "All projects"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2",
							children: model.projects.filter((p) => p.issuedInr > 0).sort((a, b) => b.bgToContractPct - a.bgToContractPct).slice(0, 5).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-3 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "truncate font-medium",
										children: p.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs text-muted",
										children: p.high ? "Above BG-to-contract policy" : p.department
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "num text-right",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: money(p.issuedInr) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: p.high ? "text-xs text-bad" : "text-xs text-muted",
										children: [pct(p.bgToContractPct), " of contract"]
									})]
								})]
							}, p.projectId))
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "panel p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
						title: "Treasury cockpit",
						action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/guide",
							hash: "cockpit",
							className: "text-xs font-medium text-teal",
							children: "How it works"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-3 text-xs text-muted",
						children: "Decisions with a date: renewals, limit headroom, deposits maturing, and items waiting for a checker. Open exceptions stay in the Exception Centre."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-2 md:grid-cols-2",
						children: model.cockpit.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: item.href,
							className: "panel-tight block p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs font-medium text-teal",
									children: [
										item.kind,
										" · ",
										item.when
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-1 text-sm font-medium",
									children: item.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-1 text-xs text-muted",
									children: item.detail
								})
							]
						}, item.id))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionTitle, {
				title: "BG register",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/register",
					className: "text-xs font-medium text-teal",
					children: "Full register"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RegisterTable, {
				facts: model.filtered,
				pageSize: 8
			})] })
		]
	});
}
function Kpi({ label, value, hint, foot, href }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: href,
		className: "panel block p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-xs font-medium text-muted",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "num mt-2 font-display text-3xl leading-none",
				children: value
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs text-muted",
				children: hint
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 text-xs",
				children: foot
			})
		]
	});
}
function Bar({ pct: value, label, warn }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-1 flex justify-between",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Utilisation" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "num",
			children: label
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-1.5 rounded-full bg-chip",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `h-1.5 rounded-full ${warn ? "bg-warn" : "bg-teal"}`,
			style: { width: `${Math.max(0, Math.min(100, value))}%` }
		})
	})] });
}
//#endregion
export { Dashboard as component };
