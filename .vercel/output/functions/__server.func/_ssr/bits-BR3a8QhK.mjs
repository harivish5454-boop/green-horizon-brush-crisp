import { T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as STATUS_LABELS } from "./engine-B8Gqu1lL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/bits-BR3a8QhK.js
var import_jsx_runtime = require_jsx_runtime();
function Pill({ tone, children }) {
	const cls = {
		good: "bg-good-soft text-good",
		warn: "bg-warn-soft text-warn",
		bad: "bg-bad-soft text-bad",
		info: "bg-teal-soft text-teal",
		neutral: "bg-chip text-muted"
	}[tone];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `pill ${cls}`,
		children
	});
}
function statusTone(bucket) {
	if (bucket === "active") return "good";
	if (bucket === "expiring") return "warn";
	if (bucket === "expired" || bucket === "invoked" || bucket === "disputed") return "bad";
	if (bucket === "pending_release" || bucket === "pending_approval") return "info";
	return "neutral";
}
function StatusPill({ bucket }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
		tone: statusTone(bucket),
		children: STATUS_LABELS[bucket] ?? bucket
	});
}
function SectionTitle({ title, action }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-3 flex items-center justify-between gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "text-sm font-semibold text-ink",
			children: title
		}), action]
	});
}
//#endregion
export { SectionTitle as n, StatusPill as r, Pill as t };
