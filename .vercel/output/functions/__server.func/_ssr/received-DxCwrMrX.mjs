import { S as Link, T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { g as pct, h as money, m as isoDate } from "./engine-B8Gqu1lL.mjs";
import { C as useMoney, S as useModel } from "./router-CyH-_KBc.mjs";
import { t as Pill } from "./bits-BR3a8QhK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/received-DxCwrMrX.js
var import_jsx_runtime = require_jsx_runtime();
function ReceivedPage() {
	const model = useModel();
	const show = useMoney();
	const rows = model.filtered.filter((f) => f.direction === "received" && f.exists && !f.cancelled);
	const short = rows.filter((f) => f.coveragePct != null && f.coveragePct < 100 && f.outstanding > 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-2xl",
			children: "Received guarantees"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mb-4 max-w-3xl text-sm text-muted",
			children: [
				"Contractual protection from vendors. These amounts are not bank exposure and do not consume Ceigall Infra credit limits. Shortfall cases: ",
				short.length,
				". Protection in view ",
				show(rows.filter((f) => f.outstanding > 0 && f.inForce).reduce((n, f) => n + f.outstandingInr, 0)),
				"."
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "table-wrap",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "grid-table min-w-[960px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Reference" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Vendor" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Project" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Bank" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Actual" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Required" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Cover" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Advance recovered" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Expiry" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Release" })
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/guarantees/$id",
						params: { id: f.id },
						className: "font-medium",
						children: f.bgRef
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: f.applicant }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: f.projectName }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: f.bankShort }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: money(f.outstanding, f.currency)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: f.requiredAmount == null ? "—" : money(f.requiredAmount, f.currency)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: f.coveragePct == null ? "—" : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
						tone: f.coveragePct < 100 ? "bad" : "good",
						children: pct(f.coveragePct)
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: f.advanceAmount ? `${money(f.advanceRecovered, f.currency)} / ${money(f.advanceAmount, f.currency)}` : "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: isoDate(f.expiry)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "text-xs",
						children: f.releaseLabel
					})
				] }, f.id)) })]
			})
		})
	] });
}
//#endregion
export { ReceivedPage as component };
