import { o as __toESM } from "../_runtime.mjs";
import { Q as require_react, T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { S as useModel, w as useDesk } from "./router-CyH-_KBc.mjs";
import { t as RegisterTable } from "./register-table-DgAMsfg2.mjs";
import { t as exportRegister } from "./export-client-D_t9uOI-.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/register-CvOOsoHU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function RegisterPage() {
	const model = useModel();
	const setFilters = useDesk((s) => s.setFilters);
	const filters = useDesk((s) => s.filters);
	const [picked, setPicked] = (0, import_react.useState)([]);
	const chosen = model.filtered.filter((f) => picked.includes(f.id));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 flex flex-wrap items-end justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-2xl",
				children: "BG register"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Search, filter and export the live book. Closed guarantees stay visible. Original amounts are never replaced by amendments."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn btn-ghost",
					disabled: !chosen.length,
					onClick: () => exportRegister(chosen, "xls"),
					children: "Export selected"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn btn-ghost",
					onClick: () => exportRegister(model.filtered, "csv"),
					children: "Export view"
				})]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-3",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: "field max-w-md",
				placeholder: "Beneficiary or applicant",
				"aria-label": "Party",
				value: filters.party,
				onChange: (e) => setFilters({ party: e.target.value })
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RegisterTable, {
			facts: model.filtered,
			selectable: true,
			selected: picked,
			onSelected: setPicked
		})
	] });
}
//#endregion
export { RegisterPage as component };
