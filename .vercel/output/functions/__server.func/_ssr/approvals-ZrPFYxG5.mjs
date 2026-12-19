import { o as __toESM } from "../_runtime.mjs";
import { Q as require_react, T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as canApprove } from "./permissions-Cpk7pTyH.mjs";
import { b as useBook, s as decideApproval, w as useDesk, x as useCommit } from "./router-CyH-_KBc.mjs";
import { t as Pill } from "./bits-BR3a8QhK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/approvals-ZrPFYxG5.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ApprovalsPage() {
	const book = useBook();
	const role = useDesk((s) => s.role);
	const name = useDesk((s) => s.actorName);
	const commit = useCommit();
	const [remarks, setRemarks] = (0, import_react.useState)("Reviewed against the bank advice.");
	const pending = book.approvals.filter((a) => a.status === "pending");
	const done = book.approvals.filter((a) => a.status !== "pending").slice(0, 12);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-2xl",
			children: "Maker-checker approvals"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mb-4 max-w-3xl text-sm text-muted",
			children: [
				"You are acting as ",
				name,
				". A checker cannot approve their own request. Switch the role in the sidebar to the other approver. This switcher is a demonstration control, not authentication."
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
			className: "mb-3 block text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mb-1 block text-xs text-muted",
				children: "Decision remark"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: "field max-w-xl",
				value: remarks,
				onChange: (e) => setRemarks(e.target.value)
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [pending.map((a) => {
				const allowed = canApprove(role, a.makerRole);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "panel p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
									tone: "warn",
									children: "Pending"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: a.action.replaceAll("_", " ")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-sm text-muted",
									children: [
										a.entityType,
										" · ",
										a.entityId
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-sm",
							children: [
								"Maker ",
								a.makerName,
								" (",
								a.makerRole,
								"). ",
								a.remarks
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-xs text-muted",
							children: [
								"Before ",
								a.beforeJson || "—",
								" · After ",
								a.afterJson || "—"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "btn btn-primary",
								disabled: !allowed,
								onClick: () => void commit(decideApproval({ data: {
									actor: {
										role,
										name
									},
									approvalId: a.id,
									decision: "approved",
									remarks
								} })),
								children: "Approve"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "btn btn-ghost",
								disabled: !allowed,
								onClick: () => void commit(decideApproval({ data: {
									actor: {
										role,
										name
									},
									approvalId: a.id,
									decision: "rejected",
									remarks
								} })),
								children: "Reject"
							})]
						})
					]
				}, a.id);
			}), pending.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Nothing is waiting."
			}) : null]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "mt-6 mb-2 text-sm font-semibold",
			children: "Recent decisions"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-1 text-sm text-muted",
			children: done.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				a.status,
				" · ",
				a.action,
				" · ",
				a.checkerName || a.makerName
			] }, a.id))
		})
	] });
}
//#endregion
export { ApprovalsPage as component };
