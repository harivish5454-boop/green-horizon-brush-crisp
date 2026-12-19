import { o as __toESM } from "../_runtime.mjs";
import { C as useNavigate, Q as require_react, T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { h as money, m as isoDate, o as bgTypeLabel } from "./engine-B8Gqu1lL.mjs";
import { r as StatusPill } from "./bits-BR3a8QhK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/register-table-DgAMsfg2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function RegisterTable({ facts, pageSize = 12, selectable = false, selected, onSelected }) {
	const navigate = useNavigate();
	const [sort, setSort] = (0, import_react.useState)({
		key: "expiry",
		dir: "asc"
	});
	const [page, setPage] = (0, import_react.useState)(0);
	const sorted = (0, import_react.useMemo)(() => {
		const copy = [...facts];
		copy.sort((a, b) => {
			const av = a[sort.key];
			const bv = b[sort.key];
			const cmp = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv));
			return sort.dir === "asc" ? cmp : -cmp;
		});
		return copy;
	}, [facts, sort]);
	const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
	const safePage = Math.min(page, pages - 1);
	const slice = sorted.slice(safePage * pageSize, safePage * pageSize + pageSize);
	const toggleSort = (key) => setSort((s) => ({
		key,
		dir: s.key === key && s.dir === "asc" ? "desc" : "asc"
	}));
	const allIds = slice.map((f) => f.id);
	const allOn = selectable && allIds.length > 0 && allIds.every((id) => selected?.includes(id));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "table-wrap max-h-[560px]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
			className: "grid-table min-w-[1100px]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
				selectable ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: Boolean(allOn),
					onChange: () => {
						if (!onSelected) return;
						if (allOn) onSelected((selected ?? []).filter((id) => !allIds.includes(id)));
						else onSelected([...selected ?? [], ...allIds.filter((id) => !selected?.includes(id))]);
					},
					"aria-label": "Select page"
				}) }) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Th, {
					label: "BG reference",
					onClick: () => toggleSort("bgRef")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Direction" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Th, {
					label: "Beneficiary / applicant",
					onClick: () => toggleSort("beneficiary")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Th, {
					label: "Bank",
					onClick: () => toggleSort("bankShort")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Type" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Project" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Th, {
					label: "Outstanding",
					onClick: () => toggleSort("outstandingInr")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Original" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Th, {
					label: "Expiry",
					onClick: () => toggleSort("expiry")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Claim end" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Th, {
					label: "Status",
					onClick: () => toggleSort("operational")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Release" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Owner" })
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [slice.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
				className: "cursor-pointer",
				onClick: () => navigate({
					to: "/guarantees/$id",
					params: { id: f.id }
				}),
				children: [
					selectable ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						onClick: (e) => e.stopPropagation(),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: selected?.includes(f.id) ?? false,
							"aria-label": `Select ${f.bgRef}`,
							onChange: () => {
								if (!onSelected) return;
								const cur = selected ?? [];
								onSelected(cur.includes(f.id) ? cur.filter((id) => id !== f.id) : [...cur, f.id]);
							}
						})
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-medium",
						children: f.bgRef
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs text-faint",
						children: [f.id, f.isDemo ? " · demo" : " · live entry"]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "capitalize",
						children: f.direction
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: f.beneficiary }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs text-muted",
						children: f.applicant
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: f.bankShort }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: bgTypeLabel(f.bgType) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: f.projectName }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
						className: "num",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: money(f.outstanding, f.currency) }), f.currency !== "INR" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted",
							children: money(f.outstandingInr, "INR")
						}) : null]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num text-muted",
						children: money(f.originalAmount, f.currency)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: isoDate(f.expiry)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: isoDate(f.claimEnd)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusPill, { bucket: f.statusBucket }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "max-w-[180px] text-xs",
						children: f.releaseLabel
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: f.staffName || "Unassigned" })
				]
			}, f.id)), slice.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
				colSpan: selectable ? 13 : 12,
				className: "py-8 text-center text-muted",
				children: "No guarantees match these filters."
			}) }) : null] })]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3 flex items-center justify-between text-sm text-muted",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "num",
			children: [facts.length, " records"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn btn-ghost h-9",
					disabled: safePage === 0,
					onClick: () => setPage(safePage - 1),
					children: "Previous"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "num",
					children: [
						"Page ",
						safePage + 1,
						" of ",
						pages
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn btn-ghost h-9",
					disabled: safePage >= pages - 1,
					onClick: () => setPage(safePage + 1),
					children: "Next"
				})
			]
		})]
	})] });
}
function Th({ label, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: "font-semibold text-muted",
		onClick,
		children: label
	}) });
}
//#endregion
export { RegisterTable as t };
