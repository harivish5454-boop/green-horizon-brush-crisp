import { S as Link, T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { g as pct, h as money, m as isoDate } from "./engine-B8Gqu1lL.mjs";
import { t as can } from "./permissions-Cpk7pTyH.mjs";
import { C as useMoney, S as useModel, b as useBook, w as useDesk, x as useCommit, y as updateFd } from "./router-CyH-_KBc.mjs";
import { t as Pill } from "./bits-BR3a8QhK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/collateral-B7aCJqcI.js
var import_jsx_runtime = require_jsx_runtime();
function CollateralPage() {
	const book = useBook();
	const model = useModel();
	const show = useMoney();
	const role = useDesk((s) => s.role);
	const name = useDesk((s) => s.actorName);
	const commit = useCommit();
	const facts = new Map(model.facts.map((f) => [f.id, f]));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-2xl",
			children: "Margin money and fixed deposits"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mb-4 max-w-3xl text-sm text-muted",
			children: [
				"Cash margin ",
				show(model.collateral.cash),
				" plus lien-marked fixed deposits ",
				show(model.collateral.fd),
				". Margin is cash the bank has debited. A fixed deposit under lien stays in Ceigall Infra's name but cannot be broken until the bank lifts the charge. Closing the guarantee does not do that by itself. ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					className: "text-teal",
					href: "/guide#collateral",
					children: "How margin and FDs work"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "table-wrap",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "grid-table min-w-[980px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "FD" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Bank" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Principal" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Rate" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Maturity" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Lien" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Linked BG" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Status" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: book.fds.map((fd) => {
					const fact = fd.linkedBgId ? facts.get(fd.linkedBgId) : void 0;
					const orphan = Boolean(fact?.closed && fd.status !== "released");
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "font-medium",
							children: fd.fdNumber
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: fd.bankName }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "num",
							children: money(fd.principal, fd.currency)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "num",
							children: pct(fd.rate, 2)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "num",
							children: isoDate(fd.maturityDate)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "num",
							children: money(fd.lienAmount, fd.currency)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: fact ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/guarantees/$id",
							params: { id: fact.id },
							children: fact.bgRef
						}) : "—" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: orphan ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
							tone: "bad",
							children: "Lien after closure"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
							tone: fd.status === "released" ? "good" : "info",
							children: fd.status.replaceAll("_", " ")
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
							className: "space-x-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "btn btn-ghost h-9",
								disabled: !can(role, "release") || fd.status === "released",
								onClick: () => void commit(updateFd({ data: {
									actor: {
										role,
										name
									},
									fdId: fd.id,
									action: "request",
									notes: "Lien removal requested"
								} })),
								children: "Request"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "btn btn-ghost h-9",
								disabled: !can(role, "limits") || fd.status === "released",
								onClick: () => void commit(updateFd({ data: {
									actor: {
										role,
										name
									},
									fdId: fd.id,
									action: "release",
									notes: "Bank confirmation attached in remarks"
								} })),
								children: "Release via checker"
							})]
						})
					] }, fd.id);
				}) })]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "mt-6 mb-2 text-sm font-semibold",
			children: "Cash margin on live issued BGs"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "table-wrap",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "grid-table min-w-[720px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "BG" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Mode" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Margin %" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Cash blocked" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "FD blocked" })
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: model.exposure.filter((f) => f.cashInr > 0 || f.marginPct > 0).map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/guarantees/$id",
						params: { id: f.id },
						children: f.bgRef
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: f.marginMode }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: pct(f.marginPct, 0)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: show(f.cashInr)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "num",
						children: show(f.fdInr)
					})
				] }, f.id)) })]
			})
		})
	] });
}
//#endregion
export { CollateralPage as component };
