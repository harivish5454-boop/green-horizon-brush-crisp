import { S as Link, T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { m as isoDate, o as bgTypeLabel } from "./engine-B8Gqu1lL.mjs";
import { t as can } from "./permissions-Cpk7pTyH.mjs";
import { C as useMoney, S as useModel, b as useBook, m as saveRelease, w as useDesk, x as useCommit } from "./router-CyH-_KBc.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/expired-baZmzviR.js
var import_jsx_runtime = require_jsx_runtime();
function ExpiredPage() {
	const model = useModel();
	const book = useBook();
	const money = useMoney();
	const role = useDesk((s) => s.role);
	const name = useDesk((s) => s.actorName);
	const commit = useCommit();
	const waiting = new Set(book.approvals.filter((item) => item.status === "pending" && item.entityType === "release").map((item) => item.entityId));
	const rows = model.facts.filter((fact) => fact.inForce && !fact.cancelled && fact.outstanding > 0 && fact.expired).sort((a, b) => a.expiry.localeCompare(b.expiry) || a.bgRef.localeCompare(b.bgRef));
	const outstanding = rows.reduce((sum, fact) => sum + fact.outstandingInr, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-2xl",
			children: "Expired guarantees"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mb-4 max-w-3xl text-sm text-muted",
			children: [
				"An expired guarantee is not removed on its own. It stays on the register and, if it was issued, it still uses the limit until someone clears it here. This window lists every guarantee whose contractual expiry is before ",
				isoDate(model.asOf),
				" and that still has an outstanding amount. Clear asks a different checker to close it. Until that approval, nothing leaves the book."
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mb-3 text-sm",
			children: [
				rows.length,
				" still open · ",
				money(outstanding),
				" outstanding"
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "table-wrap",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "grid-table min-w-[980px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "BG" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Side" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Type" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Expiry" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Claim end" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Outstanding" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
					colSpan: 7,
					className: "text-muted",
					children: "Nothing expired is still outstanding on this date."
				}) }) : rows.map((fact) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/guarantees/$id",
						params: { id: fact.id },
						className: "font-medium",
						children: fact.bgRef
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs text-muted",
						children: [
							fact.beneficiary,
							" · ",
							fact.bankShort
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: fact.direction === "issued" ? "Issued" : "Received" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: bgTypeLabel(fact.bgType) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num text-bad",
						children: isoDate(fact.expiry)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
						className: "num",
						children: [isoDate(fact.claimEnd), fact.claimEnd < model.asOf ? "" : " · open"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: money(fact.outstandingInr)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: waiting.has(fact.id) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted",
						children: "Waiting for a checker"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn btn-primary h-9",
						disabled: !can(role, "release"),
						onClick: () => {
							commit(saveRelease({ data: {
								actor: {
									role,
									name
								},
								bgId: fact.id,
								status: "fully_released",
								beneficiaryConfirmation: "pending",
								originalReturnStatus: "pending",
								bankConfirmation: "pending",
								fdLienStatus: fact.fdInr ? "pending" : "not_applicable",
								marginRefundStatus: fact.cashInr ? "pending" : "not_applicable",
								remarks: "Cleared from the expired window. Outstanding stays until a different checker approves.",
								dischargeRequestedOn: model.asOf
							} }));
						},
						children: "Clear"
					}) })
				] }, fact.id)) })]
			})
		})
	] });
}
//#endregion
export { ExpiredPage as component };
