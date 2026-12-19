import { o as __toESM } from "../_runtime.mjs";
import { Q as require_react, T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { g as pct, m as isoDate } from "./engine-B8Gqu1lL.mjs";
import { t as can } from "./permissions-Cpk7pTyH.mjs";
import { C as useMoney, S as useModel, b as useBook, i as addCharge, w as useDesk, x as useCommit } from "./router-CyH-_KBc.mjs";
import { a as HBars } from "./charts-DufKXggJ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/charges-DlBK_VG_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ChargesPage() {
	const book = useBook();
	const model = useModel();
	const money = useMoney();
	const role = useDesk((s) => s.role);
	const name = useDesk((s) => s.actorName);
	const commit = useCommit();
	const [bankId, setBankId] = (0, import_react.useState)("sbi");
	const [amount, setAmount] = (0, import_react.useState)("100000");
	const [kind, setKind] = (0, import_react.useState)("commission");
	const [date, setDate] = (0, import_react.useState)(model.asOf);
	const [notes, setNotes] = (0, import_react.useState)("");
	const rows = book.charges.filter((c) => c.txnDate >= model.periodStart && c.txnDate <= model.periodEnd);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-2xl",
			children: "Commission and bank charges"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mb-4 max-w-3xl text-sm text-muted",
			children: [
				"Annualised estimate ",
				money(model.commission.annualized),
				" is the run-rate of live issued guarantees. Actual debits from ",
				isoDate(model.periodStart),
				" to ",
				isoDate(model.periodEnd),
				" are ",
				money(model.commission.actual),
				". They are not the same number. Average card rate ",
				pct(model.commission.avgRate, 2),
				"."
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-3 lg:grid-cols-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "panel p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-2 text-sm font-semibold",
					children: "Annualised vs actual by bank"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HBars, { data: model.commission.byBank.map((b) => ({
					name: `${b.name} est.`,
					value: b.annualized
				})) })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "panel p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-2 text-sm font-semibold",
					children: "Actual charges by month"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HBars, {
					data: model.commission.monthly.map((m) => ({
						name: m.month,
						value: m.amount
					})),
					color: "#0c2340"
				})]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "table-wrap mt-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "grid-table min-w-[760px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Date" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Bank" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Kind" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Amount INR" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Note" })
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: isoDate(c.txnDate)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: book.banks.find((b) => b.id === c.bankId)?.shortName }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "capitalize",
						children: c.kind
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: money(c.amountInr)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "text-xs text-muted",
						children: c.notes
					})
				] }, c.id)) })]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "panel mt-4 grid gap-3 p-4 md:grid-cols-5 md:items-end",
			onSubmit: (e) => {
				e.preventDefault();
				commit(addCharge({ data: {
					actor: {
						role,
						name
					},
					bankId,
					txnDate: date,
					kind,
					amountInr: Number(amount),
					notes,
					bgId: "",
					projectId: ""
				} }));
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "mb-1 block text-xs text-muted",
					children: "Bank"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					className: "field",
					value: bankId,
					onChange: (e) => setBankId(e.target.value),
					children: book.banks.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: b.id,
						children: b.shortName
					}, b.id))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "mb-1 block text-xs text-muted",
					children: "Kind"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					className: "field",
					value: kind,
					onChange: (e) => setKind(e.target.value),
					children: [
						"commission",
						"processing",
						"amendment",
						"renewal",
						"gst",
						"other"
					].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: k }, k))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "mb-1 block text-xs text-muted",
					children: "Date"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					type: "date",
					value: date,
					onChange: (e) => setDate(e.target.value)
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "mb-1 block text-xs text-muted",
					children: "Amount INR"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					value: amount,
					onChange: (e) => setAmount(e.target.value)
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "btn btn-primary",
					type: "submit",
					disabled: !can(role, "charges"),
					children: "Record actual debit"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field md:col-span-5",
					placeholder: "Bank advice reference",
					value: notes,
					onChange: (e) => setNotes(e.target.value)
				})
			]
		})
	] });
}
//#endregion
export { ChargesPage as component };
