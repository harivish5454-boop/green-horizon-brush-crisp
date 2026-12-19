import { T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { g as pct } from "./engine-B8Gqu1lL.mjs";
import { C as useMoney, S as useModel } from "./router-CyH-_KBc.mjs";
import { t as Pill } from "./bits-BR3a8QhK.mjs";
import { a as HBars } from "./charts-DufKXggJ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/projects-D0PGCPkh.js
var import_jsx_runtime = require_jsx_runtime();
function ProjectsPage() {
	const model = useModel();
	const money = useMoney();
	const rows = [...model.projects].sort((a, b) => b.issuedInr - a.issuedInr);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-2xl",
			children: "Project-wise BG cost"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-4 max-w-3xl text-sm text-muted",
			children: "One guarantee can be split across projects. BG/AXIS/2025/021 is 60% NH-48 and 40% DMRC. Cost ratio is annualised commission divided by contract value. A high BG-to-contract ratio is a policy exception, not a data error."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "panel mb-4 p-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HBars, { data: rows.filter((p) => p.issuedInr > 0).map((p) => ({
				name: p.code,
				value: p.issuedInr
			})) })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "table-wrap",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "grid-table min-w-[980px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Project" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Contract" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Issued BG" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Received BG" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Annualised" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Actual charges" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Cash" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "FD" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "BG / contract" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Cost ratio" })
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-medium",
						children: p.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs text-muted",
						children: [
							p.department,
							" · ",
							p.clientName
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: p.contractInr ? money(p.contractInr) : "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: money(p.issuedInr)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: money(p.receivedInr)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: money(p.annualizedInr)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: money(p.actualChargesInr)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: money(p.cashInr)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: money(p.fdInr)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: p.contractInr ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
						tone: p.high ? "bad" : "neutral",
						children: pct(p.bgToContractPct)
					}) : "—" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: p.contractInr ? pct(p.costRatioPct, 2) : "—"
					})
				] }, p.projectId)) })]
			})
		})
	] });
}
//#endregion
export { ProjectsPage as component };
