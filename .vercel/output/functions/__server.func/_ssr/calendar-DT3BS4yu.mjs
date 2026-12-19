import { o as __toESM } from "../_runtime.mjs";
import { Q as require_react, T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { m as isoDate } from "./engine-B8Gqu1lL.mjs";
import { S as useModel, b as useBook } from "./router-CyH-_KBc.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/calendar-DT3BS4yu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TONE = {
	expiry: "bg-bad-soft text-bad",
	renewal: "bg-warn-soft text-warn",
	claim: "bg-good-soft text-good",
	fd: "bg-chip text-navy"
};
var LABEL = {
	expiry: "Expiry",
	renewal: "Renewal",
	claim: "Claim",
	fd: "FD maturity"
};
function CalendarPage() {
	const book = useBook();
	const model = useModel();
	const [cursor, setCursor] = (0, import_react.useState)(model.asOf.slice(0, 7));
	const items = (0, import_react.useMemo)(() => {
		const list = [];
		for (const f of model.facts) {
			if (!f.exists || f.cancelled || f.outstanding <= 0) continue;
			if (model.filtered.every((x) => x.id !== f.id) && f.direction === "received") continue;
			list.push({
				date: f.expiry,
				label: `${f.direction === "issued" ? "Expiry" : "Received expiry"} · ${f.bgRef}`,
				kind: "expiry",
				href: `/guarantees/${f.id}`
			});
			if (f.renewalStatus === "due" || f.renewalStatus === "in_progress") list.push({
				date: f.expiry,
				label: `Renewal due · ${f.bgRef}`,
				kind: "renewal",
				href: `/guarantees/${f.id}`
			});
			list.push({
				date: f.claimEnd,
				label: `Claim end · ${f.bgRef}`,
				kind: "claim",
				href: `/guarantees/${f.id}`
			});
		}
		for (const fd of book.fds) {
			if (fd.status === "released") continue;
			list.push({
				date: fd.maturityDate,
				label: `FD maturity · ${fd.fdNumber}`,
				kind: "fd",
				href: "/collateral"
			});
		}
		for (const b of model.limits) if (b.renewalDate) list.push({
			date: b.renewalDate,
			label: `Limit renewal · ${b.shortName}`,
			kind: "renewal",
			href: "/banks"
		});
		return list;
	}, [
		book.fds,
		model.facts,
		model.filtered,
		model.limits
	]);
	const [year, month] = cursor.split("-").map(Number);
	const startPad = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
	const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
	const cells = [...Array(startPad).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
	const monthItems = items.filter((i) => i.date.startsWith(cursor)).sort((a, b) => a.date.localeCompare(b.date) || a.kind.localeCompare(b.kind));
	const shift = (delta) => {
		const dt = new Date(Date.UTC(year, month - 1 + delta, 1));
		setCursor(dt.toISOString().slice(0, 7));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 flex flex-wrap items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-2xl",
				children: "Expiry, renewal and claim calendar"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "max-w-3xl text-sm text-muted",
				children: ["Expiry does not close a guarantee. Red is the contractual expiry, yellow is a renewal (the bank line, or a guarantee already marked due), and green is the later claim-period end. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					className: "text-teal",
					href: "/guide#calendar",
					children: "How to read the colours"
				})]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn btn-ghost",
						onClick: () => shift(-1),
						children: "Previous"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "btn btn-ghost",
						children: cursor
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn btn-ghost",
						onClick: () => shift(1),
						children: "Next"
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-3 flex flex-wrap gap-2 text-xs",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `rounded-full px-2 py-1 font-medium ${TONE.expiry}`,
					children: "Expiry"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `rounded-full px-2 py-1 font-medium ${TONE.renewal}`,
					children: "Renewal"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `rounded-full px-2 py-1 font-medium ${TONE.claim}`,
					children: "Claim"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `rounded-full px-2 py-1 font-medium ${TONE.fd}`,
					children: "FD maturity"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 lg:grid-cols-[1.3fr_1fr]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "panel p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-7 gap-1 text-center text-xs text-muted",
					children: [
						"Sun",
						"Mon",
						"Tue",
						"Wed",
						"Thu",
						"Fri",
						"Sat"
					].map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "py-1",
						children: d
					}, d))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-7 gap-1",
					children: cells.map((day, i) => {
						const iso = day ? `${cursor}-${String(day).padStart(2, "0")}` : "";
						const hits = day ? items.filter((item) => item.date === iso) : [];
						const kinds = [...new Set(hits.map((h) => h.kind))];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-h-20 rounded-lg border border-line bg-white p-1 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "num text-muted",
								children: day ?? ""
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-1 space-y-0.5",
								children: kinds.slice(0, 3).map((kind) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `truncate rounded px-1 py-0.5 text-[10px] font-medium ${TONE[kind]}`,
									children: LABEL[kind]
								}, kind))
							})]
						}, i);
					})
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "panel p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-2 text-sm font-semibold",
					children: "This month"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "space-y-2 text-sm",
					children: [monthItems.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: item.href,
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${item.kind === "expiry" ? "bg-bad" : item.kind === "renewal" ? "bg-warn" : item.kind === "claim" ? "bg-good" : "bg-navy"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "num text-xs text-muted",
							children: [
								isoDate(item.date),
								" · ",
								LABEL[item.kind]
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: item.label })] })]
					}) }, `${item.date}-${item.kind}-${item.label}`)), monthItems.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-muted",
						children: "Nothing dated this month."
					}) : null]
				})]
			})]
		})
	] });
}
//#endregion
export { CalendarPage as component };
