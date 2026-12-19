import { T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { g as pct } from "./engine-B8Gqu1lL.mjs";
import { C as useMoney, S as useModel, b as useBook } from "./router-CyH-_KBc.mjs";
import { t as Pill } from "./bits-BR3a8QhK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/concentration-CHvHEkwy.js
var import_jsx_runtime = require_jsx_runtime();
function ConcentrationPage() {
	const book = useBook();
	const model = useModel();
	const money = useMoney();
	const total = model.limits.reduce((n, b) => n + b.bgUtil, 0) || 1;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-2xl",
			children: "Bank concentration"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mb-4 max-w-3xl text-sm text-muted",
			children: [
				"Policy is the CFO cap on how much of Ceigall Infra's issued book may sit with one bank: ",
				book.settings.maxBankConcentrationPct,
				"% of outstanding. It is a concentration limit, not a ranking of the bank. Also tested here: ",
				book.settings.utilWarnPct,
				"% / ",
				book.settings.utilCriticalPct,
				"% utilisation and ",
				book.settings.maxProjectBgRatio,
				"% BG-to-contract. ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					className: "text-teal",
					href: "/guide#policy",
					children: "What policy means"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "table-wrap",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "grid-table min-w-[860px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Bank" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Issued exposure" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Share" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Sanctioned" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Utilised incl. shared" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Headroom" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Margin card" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Policy" })
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: model.limits.map((b) => {
					const share = b.bgUtil / total * 100;
					const hot = share > book.settings.maxBankConcentrationPct || b.critical || b.sublimitBreach;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "font-medium",
							children: b.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "num",
							children: money(b.bgUtil)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "num",
							children: pct(share)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "num",
							children: money(b.sanctioned + b.adhoc)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "num",
							children: pct(b.utilPct)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "num",
							children: money(b.available)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "num",
							children: pct(b.marginPct, 0)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: hot ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
							tone: "bad",
							children: "Outside policy"
						}) : b.warn ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
							tone: "warn",
							children: "Near limit"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
							tone: "good",
							children: "Inside"
						}) })
					] }, b.bankId);
				}) })]
			})
		})
	] });
}
//#endregion
export { ConcentrationPage as component };
