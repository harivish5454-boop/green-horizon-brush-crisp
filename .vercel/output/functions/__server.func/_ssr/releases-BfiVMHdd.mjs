import { S as Link, T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { m as isoDate, n as RELEASE_LABELS } from "./engine-B8Gqu1lL.mjs";
import { t as can } from "./permissions-Cpk7pTyH.mjs";
import { C as useMoney, S as useModel, m as saveRelease, w as useDesk, x as useCommit } from "./router-CyH-_KBc.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/releases-BfiVMHdd.js
var import_jsx_runtime = require_jsx_runtime();
var STATUSES = Object.keys(RELEASE_LABELS);
function ReleasesPage() {
	const model = useModel();
	const money = useMoney();
	const role = useDesk((s) => s.role);
	const name = useDesk((s) => s.actorName);
	const commit = useCommit();
	const rows = model.filtered.filter((f) => f.direction === "issued" && (f.pendingRelease || f.expired || f.closed || f.releaseCode !== "active"));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-2xl",
			children: "BG release tracker"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mb-4 max-w-3xl text-sm text-muted",
			children: [
				model.pendingRelease.count,
				" open release cases, ",
				money(model.pendingRelease.collateral),
				" collateral still blocked. Expiry and the end of the claim period do not discharge a guarantee. Early steps update this tracker only. Fully released needs a different checker, and only then does outstanding become nil. ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					className: "text-teal",
					href: "/guide#release",
					children: "How release works"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "table-wrap",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "grid-table min-w-[1100px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "BG" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Status" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Expiry" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Claim end" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Days past expiry" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Collateral" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Owner" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Advance status" })
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/guarantees/$id",
						params: { id: f.id },
						className: "font-medium",
						children: f.bgRef
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs text-muted",
						children: f.beneficiary
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "text-xs",
						children: f.releaseLabel
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: isoDate(f.expiry)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: isoDate(f.claimEnd)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: f.daysToExpiry < 0 ? Math.abs(f.daysToExpiry) : "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: money(f.collateralInr)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: f.staffName || "Unassigned" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						className: "field h-9",
						defaultValue: f.releaseCode,
						disabled: !can(role, "release"),
						onChange: (e) => {
							const status = e.target.value;
							commit(saveRelease({ data: {
								actor: {
									role,
									name
								},
								bgId: f.id,
								status,
								beneficiaryConfirmation: "pending",
								originalReturnStatus: "pending",
								bankConfirmation: "pending",
								fdLienStatus: f.fdInr ? "pending" : "not_applicable",
								marginRefundStatus: f.cashInr ? "pending" : "not_applicable",
								remarks: `Status set to ${RELEASE_LABELS[status] ?? status}`,
								dischargeRequestedOn: model.asOf
							} }));
						},
						children: STATUSES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: s,
							children: RELEASE_LABELS[s]
						}, s))
					}) })
				] }, f.id)) })]
			})
		})
	] });
}
//#endregion
export { ReleasesPage as component };
