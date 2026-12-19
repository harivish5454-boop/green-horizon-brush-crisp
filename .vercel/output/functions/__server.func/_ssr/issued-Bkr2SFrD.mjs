import { T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { C as useMoney, S as useModel } from "./router-CyH-_KBc.mjs";
import { t as RegisterTable } from "./register-table-DgAMsfg2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/issued-Bkr2SFrD.js
var import_jsx_runtime = require_jsx_runtime();
function IssuedPage() {
	const model = useModel();
	const money = useMoney();
	const rows = model.filtered.filter((f) => f.direction === "issued");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-2xl",
			children: "Issued guarantees"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mb-4 max-w-3xl text-sm text-muted",
			children: [
				"Contingent liabilities of Ceigall Infra. Exposure ",
				money(rows.filter((f) => f.countsAsExposure).reduce((n, f) => n + f.outstandingInr, 0)),
				" across ",
				rows.filter((f) => f.countsAsExposure).length,
				" live guarantees. Received BGs are not included."
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RegisterTable, { facts: rows })
	] });
}
//#endregion
export { IssuedPage as component };
