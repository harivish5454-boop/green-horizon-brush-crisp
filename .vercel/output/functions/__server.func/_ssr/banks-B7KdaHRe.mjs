import { o as __toESM } from "../_runtime.mjs";
import { Q as require_react, S as Link, T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { g as pct, m as isoDate } from "./engine-B8Gqu1lL.mjs";
import { t as can } from "./permissions-Cpk7pTyH.mjs";
import { C as useMoney, S as useModel, b as useBook, r as Route$16, u as requestAdhoc, w as useDesk, x as useCommit } from "./router-CyH-_KBc.mjs";
import { t as Pill } from "./bits-BR3a8QhK.mjs";
import { a as lienHits, i as enforcementHits, n as claimHits, r as ebgHits, t as approvalHits } from "./compliance-GwvT5bxt.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/banks-B7KdaHRe.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function BanksPage() {
	const model = useModel();
	const book = useBook();
	const money = useMoney();
	const search = Route$16.useSearch();
	const role = useDesk((s) => s.role);
	const name = useDesk((s) => s.actorName);
	const commit = useCommit();
	const [bankId, setBankId] = (0, import_react.useState)(search.bank || model.limits[0]?.bankId || "sbi");
	const [adhoc, setAdhoc] = (0, import_react.useState)("50000000");
	const [notes, setNotes] = (0, import_react.useState)("");
	const focus = [
		...enforcementHits(book, model.facts),
		...claimHits(book, model.facts),
		...ebgHits(book, model.facts),
		...lienHits(book, model.exceptions),
		...approvalHits(book)
	].filter((hit) => hit.bankId === search.bank && (search.bg === "" || hit.bgId === search.bg));
	(0, import_react.useEffect)(() => {
		if (!search.bank) return;
		setBankId(search.bank);
		const timer = window.setTimeout(() => {
			(search.bg && document.getElementById(`bg-${search.bg}`) || document.getElementById(`bank-${search.bank}`))?.scrollIntoView({ block: "center" });
		}, 80);
		return () => window.clearTimeout(timer);
	}, [search.bank, search.bg]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-2xl",
			children: "Bank and credit limits"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mb-4 max-w-3xl text-sm text-muted",
			children: ["Available limit is sanctioned capacity plus approved ad hoc, minus issued BG utilisation and shared LC or other drawings. A project filter does not increase headroom. Watch means the warning threshold is reached but the line is not yet critical. Critical means the critical threshold, or drawings already above the sanction. Do not treat leftover BG sub-limit as free if the overall line is exhausted. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: "text-teal",
				href: "/guide#limits",
				children: "Watch and critical"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-3 lg:grid-cols-2",
			children: model.limits.map((b) => {
				const marked = search.bank === b.bankId;
				const mine = focus.filter((hit) => hit.bankId === b.bankId);
				const guarantees = model.facts.filter((fact) => fact.bankId === b.bankId && fact.exists && !fact.cancelled && (fact.id === search.bg || fact.direction === "issued" && fact.outstanding > 0)).sort((a, c) => Number(c.id === search.bg) - Number(a.id === search.bg) || a.bgRef.localeCompare(c.bgRef));
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					id: `bank-${b.bankId}`,
					className: `panel scroll-mt-28 p-4 ${marked ? "ring-2 ring-bad" : ""}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-semibold",
								children: b.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted",
								children: [
									b.bgCount,
									" live issued BGs · card ",
									b.commissionRate,
									"% ",
									b.commissionFrequency,
									" on ",
									b.commissionBasis
								]
							})] }), b.breached || b.critical ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
								tone: "bad",
								children: "Critical"
							}) : b.warn || b.sublimitBreach ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
								tone: "warn",
								children: "Watch"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
								tone: "good",
								children: "Within policy"
							})]
						}),
						mine.some((hit) => !hit.bgId) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionList, { hits: mine.filter((hit) => !hit.bgId) }) : null,
						marked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 space-y-2",
							children: guarantees.map((fact) => {
								const actions = mine.filter((hit) => hit.bgId === fact.id).map((hit) => hit.action);
								const on = search.bg === fact.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									id: `bg-${fact.id}`,
									className: `scroll-mt-28 rounded-lg px-3 py-2 ${on ? "border-2 border-bad bg-bad-soft" : "border border-line"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-sm font-semibold",
												children: fact.bgRef
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-muted",
												children: [
													fact.beneficiary,
													" · ",
													money(fact.outstandingInr),
													" outstanding"
												]
											})] }), on ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "shrink-0 text-xs font-semibold text-bad",
												children: "Needs action"
											}) : null]
										}),
										on ? actions.map((action) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-sm",
											children: action
										}, action)) : null,
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/guarantees/$id",
											params: { id: fact.id },
											className: "mt-1 inline-block text-xs font-medium text-teal",
											children: "Open this guarantee"
										})
									]
								}, fact.id);
							})
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "mt-3 grid grid-cols-2 gap-2 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
									label: "Sanctioned",
									value: money(b.sanctioned)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
									label: "Ad hoc",
									value: money(b.adhoc)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
									label: "BG utilised",
									value: money(b.bgUtil)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
									label: "LC / other",
									value: money(b.lcUtil + b.otherUtil)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
									label: "Available",
									value: money(b.available)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
									label: "Utilisation",
									value: pct(b.utilPct)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
									label: "BG sublimit left",
									value: money(b.bgHeadroom)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
									label: "Performance left",
									value: money(b.performanceHeadroom)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
									label: "Advance left",
									value: money(b.financialHeadroom)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
									label: "Renewal",
									value: b.renewalDate ? isoDate(b.renewalDate) : "—"
								})
							]
						}),
						b.sublimitBreach ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-xs text-bad",
							children: "A BG sublimit is above its cap. Overall headroom cannot be used for that BG type."
						}) : null
					]
				}, b.bankId);
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "panel mt-4 grid gap-3 p-4 md:grid-cols-[1fr_1fr_2fr_auto] md:items-end",
			onSubmit: (e) => {
				e.preventDefault();
				if (!can(role, "limits")) return;
				commit(requestAdhoc({ data: {
					actor: {
						role,
						name
					},
					bankId,
					adhoc: Number(adhoc),
					notes
				} })).then((ok) => ok);
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "mb-1 block text-xs text-muted",
					children: "Bank"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					className: "field",
					value: bankId,
					onChange: (e) => setBankId(e.target.value),
					children: model.limits.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: b.bankId,
						children: b.shortName
					}, b.bankId))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "mb-1 block text-xs text-muted",
					children: "Requested ad hoc (INR)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					value: adhoc,
					onChange: (e) => setAdhoc(e.target.value)
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "mb-1 block text-xs text-muted",
					children: "Note for the checker"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					value: notes,
					onChange: (e) => setNotes(e.target.value)
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "btn btn-primary",
					type: "submit",
					disabled: !can(role, "limits"),
					children: "Request ad hoc"
				})
			]
		})
	] });
}
function ActionList({ hits }) {
	const seen = /* @__PURE__ */ new Map();
	for (const hit of hits) {
		const key = hit.bgId || hit.bgRef;
		const row = seen.get(key) ?? {
			...hit,
			actions: []
		};
		if (!row.actions.includes(hit.action)) row.actions.push(hit.action);
		seen.set(key, row);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-3 space-y-2",
		children: [...seen.values()].map((hit) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-lg border border-bad bg-bad-soft px-3 py-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-sm font-semibold",
					children: hit.bgRef
				}),
				hit.actions.map((action) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: action
				}, action)),
				hit.bgId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/guarantees/$id",
					params: { id: hit.bgId },
					className: "text-xs font-medium text-teal",
					children: "Open this guarantee"
				}) : null
			]
		}, hit.bgId || hit.bgRef))
	});
}
function Stat({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-lg bg-paper px-3 py-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-xs text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "num font-medium",
			children: value
		})]
	});
}
//#endregion
export { BanksPage as component };
