import { o as __toESM } from "../_runtime.mjs";
import { Q as require_react, S as Link, T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { m as isoDate, o as bgTypeLabel } from "./engine-B8Gqu1lL.mjs";
import { t as can } from "./permissions-Cpk7pTyH.mjs";
import { C as useMoney, S as useModel, f as saveException, w as useDesk, x as useCommit } from "./router-CyH-_KBc.mjs";
import { t as Pill } from "./bits-BR3a8QhK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/exceptions-B-Occnao.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ExceptionPage() {
	const model = useModel();
	const money = useMoney();
	const role = useDesk((s) => s.role);
	const name = useDesk((s) => s.actorName);
	const commit = useCommit();
	const [priority, setPriority] = (0, import_react.useState)("all");
	const [category, setCategory] = (0, import_react.useState)("all");
	const [q, setQ] = (0, import_react.useState)("");
	const [status, setStatus] = (0, import_react.useState)("all");
	const categories = (0, import_react.useMemo)(() => [...new Set(model.exceptions.map((e) => e.category))], [model.exceptions]);
	const rows = model.exceptions.filter((e) => {
		if (priority !== "all" && e.priority !== priority) return false;
		if (category !== "all" && e.category !== category) return false;
		if (status !== "all" && e.status !== status) return false;
		if (q && !`${e.bgRef} ${e.bankName} ${e.projectName} ${e.category}`.toLowerCase().includes(q.toLowerCase())) return false;
		return true;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-2xl",
			children: "Exception centre"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mb-4 max-w-3xl text-sm text-muted",
			children: [
				"Control room for breaks in policy and items that need a person. It is not an error log. Resolving a note records the conversation and does not change the rupee exposure — the guarantee, limit or lien still has to be fixed. ",
				rows.length,
				" items in view. ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					className: "text-teal",
					href: "/guide#exceptions",
					children: "How this works"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-3 grid gap-2 sm:grid-cols-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "field",
					value: priority,
					onChange: (e) => setPriority(e.target.value),
					"aria-label": "Priority",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "all",
						children: "All priorities"
					}), [
						"critical",
						"high",
						"medium",
						"low"
					].map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: p }, p))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "field",
					value: category,
					onChange: (e) => setCategory(e.target.value),
					"aria-label": "Category",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "all",
						children: "All categories"
					}), categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: c }, c))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "field",
					value: status,
					onChange: (e) => setStatus(e.target.value),
					"aria-label": "Exception status",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "all",
						children: "All statuses"
					}), [
						"open",
						"acknowledged",
						"in_progress",
						"resolved"
					].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					placeholder: "BG reference",
					value: q,
					onChange: (e) => setQ(e.target.value),
					"aria-label": "Search exceptions"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [rows.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				item,
				money,
				canEdit: can(role, "exceptions"),
				onSave: (patch) => commit(saveException({ data: {
					actor: {
						role,
						name
					},
					id: item.id,
					status: patch.status,
					remarks: patch.remarks,
					assignee: patch.assignee
				} }))
			}, item.id)), rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "panel p-6 text-sm text-muted",
				children: "No exceptions in this slice."
			}) : null]
		})
	] });
}
function Card({ item, money, canEdit, onSave }) {
	const [status, setStatus] = (0, import_react.useState)(item.status);
	const [remarks, setRemarks] = (0, import_react.useState)(item.remarks);
	const tone = item.priority === "critical" ? "bad" : item.priority === "high" ? "warn" : item.priority === "medium" ? "info" : "neutral";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "panel p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-start justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
						tone,
						children: item.priority
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm font-semibold",
						children: item.category
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-1 text-sm",
					children: [
						item.bgId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/guarantees/$id",
							params: { id: item.bgId },
							className: "font-medium",
							children: item.bgRef
						}) : item.bgRef,
						" · ",
						item.bankName,
						" · ",
						item.projectName,
						" · ",
						bgTypeLabel(item.bgType)
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-right text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "num font-medium",
						children: item.impactInr ? money(item.impactInr) : "—"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs text-muted",
						children: [
							item.deadline ? isoDate(item.deadline) : "No date",
							" · ",
							item.staffName
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: item.action
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 grid gap-2 md:grid-cols-[160px_1fr_auto]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						className: "field",
						value: status,
						disabled: !canEdit,
						onChange: (e) => setStatus(e.target.value),
						children: [
							"open",
							"acknowledged",
							"in_progress",
							"resolved"
						].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field",
						value: remarks,
						disabled: !canEdit,
						placeholder: "Remark",
						onChange: (e) => setRemarks(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn btn-primary",
						disabled: !canEdit,
						onClick: () => onSave({
							status,
							remarks,
							assignee: item.assignee || item.staffName
						}),
						children: "Save"
					})
				]
			})
		]
	});
}
//#endregion
export { ExceptionPage as component };
