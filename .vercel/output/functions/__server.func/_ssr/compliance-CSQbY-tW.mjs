import { S as Link, T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { C as useMoney, S as useModel, b as useBook } from "./router-CyH-_KBc.mjs";
import { t as Pill } from "./bits-BR3a8QhK.mjs";
import { a as lienHits, i as enforcementHits, n as claimHits, r as ebgHits, t as approvalHits } from "./compliance-GwvT5bxt.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/compliance-CSQbY-tW.js
var import_jsx_runtime = require_jsx_runtime();
function CompliancePage() {
	const model = useModel();
	const book = useBook();
	const money = useMoney();
	const live = model.facts.filter((fact) => fact.exists && !fact.cancelled && fact.inForce && fact.outstanding > 0);
	const issued = live.filter((fact) => fact.direction === "issued");
	const received = live.filter((fact) => fact.direction === "received");
	const provision = issued.filter((fact) => fact.disputed || fact.invoked > 0);
	const contingent = issued.filter((fact) => !fact.disputed && fact.invoked === 0);
	const short = enforcementHits(book, model.facts);
	const claims = claimHits(book, model.facts);
	const electronic = ebgHits(book, model.facts);
	const liens = lienHits(book, model.exceptions);
	const waiting = approvalHits(book);
	const rows = [
		{
			name: "Issued and received stay apart",
			hits: [],
			detail: `Issued outstanding ${money(issued.reduce((n, fact) => n + fact.outstandingInr, 0))} is the contingent book. Received cover ${money(received.reduce((n, fact) => n + fact.outstandingInr, 0))} is not added to it and does not use Ceigall Infra's limits.`
		},
		{
			name: "Ind AS 37 split",
			hits: [],
			detail: `${money(contingent.reduce((n, fact) => n + fact.outstandingInr, 0))} is disclosed as a contingent liability, not booked as debt. ${provision.length} guarantee${provision.length === 1 ? "" : "s"} ${provision.length === 1 ? "is" : "are"} disputed or already invoked and should be reviewed for a provision. Received guarantees are contingent assets and are not recognised.`
		},
		{
			name: "Enforcement period of at least one year",
			hits: short,
			detail: short.length ? "The right to sue ends inside one year of expiry, or the date is missing. Section 28 of the Contract Act does not allow a shorter extinguishment. Open the bank and correct that guarantee." : "Every live guarantee records an enforcement end at least one year after contractual expiry. A new record cannot be saved with a shorter date."
		},
		{
			name: "Claim end is not before expiry",
			hits: claims,
			detail: claims.length ? "The claim window closes before expiry. Open the bank and correct that guarantee." : "No live guarantee asks the beneficiary to lodge a claim before the contractual expiry."
		},
		{
			name: "e-BG closes only when the bank updates NeSL",
			hits: electronic,
			detail: electronic.length ? "An electronic guarantee is past expiry and not fully released. NeSL does not close it on the expiry date." : "No electronic guarantee is still open after expiry. Paper originals stay on the release tracker until the bank discharges them."
		},
		{
			name: "Maker and checker are different people",
			hits: waiting,
			detail: waiting.length ? "A request is waiting. It does not change the book until a different checker approves it." : "Nothing is waiting. A new guarantee, amendment, invocation or closure still needs a different checker before it changes the book."
		},
		{
			name: "Collateral stays charged until the bank confirms",
			hits: liens,
			detail: liens.length ? "A fixed-deposit lien is still on after the guarantee closed. Expiry does not lift the charge." : "No closed guarantee still has a lien-marked deposit."
		}
	];
	const open = rows.filter((row) => row.hits.length);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-2xl",
			children: "Legal compliance"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-1 max-w-3xl text-sm text-muted",
			children: [
				open.length ? `${open.length} control${open.length === 1 ? " is" : "s are"} still open. Open one to go to that bank and the guarantee that needs the action.` : "Every control on this list is met on the current book.",
				" ",
				"This is the tracker's evidence for Ceigall Infra. It is not a legal opinion, not an audit sign-off, and not an RBI certificate. The deed and the bank's own non-fund directions still govern the instrument. ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					className: "text-teal",
					to: "/guide",
					children: "How the dates differ"
				})
			]
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-3",
			children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "panel flex flex-wrap items-start justify-between gap-3 p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 max-w-3xl flex-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold",
							children: row.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: row.detail
						}),
						row.hits.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 space-y-2",
							children: row.hits.map((hit) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/banks",
								search: {
									bank: hit.bankId,
									bg: hit.bgId
								},
								className: "flex items-center justify-between gap-3 rounded-lg border border-line px-3 py-2 hover:border-bad hover:bg-bad-soft",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm font-medium",
										children: hit.bankName
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-sm text-muted",
										children: [" · ", hit.bgRef]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-0.5 block text-xs text-muted",
										children: hit.action
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "shrink-0 text-xs font-semibold text-bad",
									children: "Open"
								})]
							}) }, `${row.name}-${hit.bankId}-${hit.bgId}-${hit.bgRef}`))
						}) : null
					]
				}), row.hits.length === 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/banks",
					search: {
						bank: row.hits[0].bankId,
						bg: row.hits[0].bgId
					},
					className: "shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
						tone: "bad",
						children: "Open"
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
					tone: row.hits.length ? "bad" : "good",
					children: row.hits.length ? "Open" : "Met"
				})]
			}, row.name))
		})]
	});
}
//#endregion
export { CompliancePage as component };
