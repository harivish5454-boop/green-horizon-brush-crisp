import { o as __toESM } from "../_runtime.mjs";
import { Q as require_react, S as Link, T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { g as pct, h as money, m as isoDate, o as bgTypeLabel } from "./engine-B8Gqu1lL.mjs";
import { t as can } from "./permissions-Cpk7pTyH.mjs";
import { n as validateAmendment, t as firstError } from "./rules-COrHy4dV.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { S as useModel, _ as submitAmendment, a as addDocument, b as useBook, d as saveAlert, h as saveRemark, l as getDocumentFile, n as Route, v as submitMovement, w as useDesk, x as useCommit } from "./router-CyH-_KBc.mjs";
import { r as StatusPill, t as Pill } from "./bits-BR3a8QhK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/guarantees._id-ogUAF2cS.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TABS = [
	"General",
	"Validity",
	"Financial",
	"Documents",
	"Activity"
];
function DetailPage() {
	const { id } = Route.useParams();
	const book = useBook();
	const fact = useModel().facts.find((f) => f.id === id);
	const [tab, setTab] = (0, import_react.useState)("General");
	if (!fact) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "text-sm",
		children: ["This guarantee is not in the book for the selected as-of date. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/register",
			children: "Back to the register"
		})]
	});
	const amendments = book.amendments.filter((a) => a.bgId === id);
	const movements = book.movements.filter((m) => m.bgId === id);
	const docs = book.documents.filter((d) => d.bgId === id);
	const events = book.events.filter((e) => e.bgId === id);
	const fds = book.fds.filter((f) => f.linkedBgId === id);
	const charges = book.charges.filter((c) => c.bgId === id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/register",
			className: "text-xs font-medium text-teal",
			children: "Register"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-2 flex flex-wrap items-start justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-2xl",
				children: fact.bgRef
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					fact.id,
					" · ",
					fact.isDemo ? "Demo record" : "Live entry",
					" · ",
					fact.bankName,
					", ",
					fact.branch
				]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusPill, { bucket: fact.statusBucket }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
					tone: fact.direction === "issued" ? "info" : "neutral",
					children: fact.direction
				})]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-4 flex flex-wrap gap-2",
			children: TABS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: `btn h-9 ${tab === t ? "btn-primary" : "btn-ghost"}`,
				onClick: () => setTab(t),
				children: t
			}, t))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "panel mt-4 p-4",
			children: [
				tab === "General" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(General, { factId: id }) : null,
				tab === "Validity" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Grid, { rows: [
							["Issue", isoDate(fact.issueDate)],
							["Effective", isoDate(fact.effectiveDate)],
							["Expiry", isoDate(fact.expiry)],
							["Claim period end", isoDate(fact.claimEnd)],
							["Contractual status", fact.contractual],
							["Claim status", fact.claimStatus],
							["Renewal", fact.renewalStatus]
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-semibold",
							children: "Amendments"
						}),
						amendments.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							a.amendmentRef,
							" · ",
							a.kind.replaceAll("_", " "),
							" · ",
							a.approvalStatus,
							" · effective ",
							isoDate(a.effectiveDate),
							" · delta ",
							a.amountDelta,
							" ",
							a.notes
						] }, a.id)),
						amendments.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted",
							children: "No amendments."
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AmendForm, { bgId: id })
					]
				}) : null,
				tab === "Financial" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Grid, { rows: [
							["Original", money(fact.originalAmount, fact.currency)],
							["Current face", money(fact.face, fact.currency)],
							["Invoked", money(fact.invoked, fact.currency)],
							["Released", money(fact.released, fact.currency)],
							["Outstanding", money(fact.outstanding, fact.currency)],
							["INR equivalent", money(fact.outstandingInr, "INR")],
							["Margin", `${pct(fact.marginPct, 0)} · ${fact.marginMode}`],
							["Cash blocked", money(fact.cashInr, "INR")],
							["FD lien", money(fact.fdInr, "INR")],
							["Commission", `${fact.commissionRate}% ${fact.commissionFrequency} on ${fact.commissionBasis}`],
							["Annualised", money(fact.annualizedInr, "INR")],
							["Required cover", fact.requiredAmount == null ? "—" : money(fact.requiredAmount, fact.currency)],
							["Coverage", fact.coveragePct == null ? "—" : pct(fact.coveragePct)]
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-semibold",
							children: "Linked deposits"
						}),
						fds.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							f.fdNumber,
							" · lien ",
							money(f.lienAmount, f.currency),
							" · ",
							f.status,
							" · matures ",
							isoDate(f.maturityDate)
						] }, f.id)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-semibold",
							children: "Recorded charges"
						}),
						charges.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							isoDate(c.txnDate),
							" · ",
							c.kind,
							" · ",
							money(c.amountInr, "INR"),
							" · ",
							c.notes
						] }, c.id)),
						charges.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted",
							children: "No debits tagged to this BG. Bank-level debits may still exist."
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MovementForm, { bgId: id })
					]
				}) : null,
				tab === "Documents" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Docs, {
					bgId: id,
					docs
				}) : null,
				tab === "Activity" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
					className: "space-y-2 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							isoDate(fact.issueDate),
							" · Created and issued · original ",
							money(fact.originalAmount, fact.currency)
						] }),
						events.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							isoDate(e.eventDate),
							" · ",
							e.title,
							" · ",
							e.detail
						] }, e.id)),
						amendments.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							isoDate(a.amendmentDate),
							" · Amendment ",
							a.amendmentRef,
							" (",
							a.approvalStatus,
							")"
						] }, a.id)),
						movements.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							isoDate(m.txnDate),
							" · ",
							m.kind.replaceAll("_", " "),
							" ",
							money(m.amount, fact.currency),
							" (",
							m.approvalStatus,
							") · ",
							m.notes
						] }, m.id))
					]
				}) : null
			]
		})
	] });
}
function Grid({ rows }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
		className: "grid gap-2 sm:grid-cols-2",
		children: rows.map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-lg bg-paper px-3 py-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
				className: "text-xs text-muted",
				children: k
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
				className: "num",
				children: v
			})]
		}, k))
	});
}
function General({ factId }) {
	const fact = useModel().facts.find((f) => f.id === factId);
	const role = useDesk((s) => s.role);
	const name = useDesk((s) => s.actorName);
	const commit = useCommit();
	const [remarks, setRemarks] = (0, import_react.useState)(fact.remarks);
	const [renewal, setRenewal] = (0, import_react.useState)(fact.renewalStatus);
	const [doc, setDoc] = (0, import_react.useState)(fact.docStatus);
	const [expiryDays, setExpiryDays] = (0, import_react.useState)(String(fact.alertExpiryDays));
	const [claimDays, setClaimDays] = (0, import_react.useState)(String(fact.alertClaimDays));
	const [commissionAlert, setCommissionAlert] = (0, import_react.useState)(fact.alertCommissionPct == null ? "" : String(fact.alertCommissionPct));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3 text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Grid, { rows: [
				["Beneficiary", fact.beneficiary],
				["Applicant", fact.applicant],
				["Counterparty", fact.counterparty || "—"],
				["Bank", `${fact.bankName}, ${fact.branch}`],
				["Type", bgTypeLabel(fact.bgType)],
				["Purpose", fact.purpose],
				["Project", fact.projectName],
				["Department", fact.department],
				["Owner", fact.staffName || "Unassigned"],
				["Document", fact.docStatus],
				["Instrument", fact.instrument === "ebg" ? "e-BG on NeSL" : "Paper original"],
				["Enforcement end", fact.enforcementEnd || "Not recorded"],
				["Release", fact.releaseLabel],
				["Operational", fact.operational.replaceAll("_", " ")]
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mb-1 block text-xs text-muted",
					children: "Remarks"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					className: "field h-24 py-2",
					value: remarks,
					onChange: (e) => setRemarks(e.target.value)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-2 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mb-1 block text-xs text-muted",
					children: "Renewal status"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					className: "field",
					value: renewal,
					onChange: (e) => setRenewal(e.target.value),
					children: [
						"not_due",
						"due",
						"in_progress",
						"renewed",
						"waived"
					].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mb-1 block text-xs text-muted",
					children: "Original document"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					className: "field",
					value: doc,
					onChange: (e) => setDoc(e.target.value),
					children: [
						"with_beneficiary",
						"with_bank",
						"with_us",
						"returned",
						"not_lodged"
					].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "btn btn-primary",
				disabled: !can(role, "remark"),
				onClick: () => void commit(saveRemark({ data: {
					actor: {
						role,
						name
					},
					bgId: fact.id,
					remarks,
					renewalStatus: renewal,
					docStatus: doc
				} })),
				children: "Save notes"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-2 border-t border-line pt-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mb-1 block text-xs text-muted",
						children: "Expiry alert (days)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field",
						value: expiryDays,
						onChange: (e) => setExpiryDays(e.target.value)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mb-1 block text-xs text-muted",
						children: "Claim alert (days)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field",
						value: claimDays,
						onChange: (e) => setClaimDays(e.target.value)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mb-1 block text-xs text-muted",
						children: "Commission alert % (blank = off)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field",
						value: commissionAlert,
						onChange: (e) => setCommissionAlert(e.target.value)
					})] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted",
				children: [
					"These three numbers apply only to ",
					fact.bgRef,
					". They do not change the rest of the book."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "btn btn-ghost",
				disabled: !can(role, "remark") && !can(role, "settings"),
				onClick: () => {
					const expiry = Number(expiryDays);
					const claim = Number(claimDays);
					const commissionPct = commissionAlert.trim() === "" ? null : Number(commissionAlert);
					if (!Number.isInteger(expiry) || !Number.isInteger(claim) || expiry < 0 || claim < 0 || commissionPct != null && !Number.isFinite(commissionPct)) return;
					commit(saveAlert({ data: {
						actor: {
							role,
							name
						},
						bgId: fact.id,
						expiryDays: expiry,
						claimDays: claim,
						commissionPct
					} }));
				},
				children: "Save this BG's alerts"
			})
		]
	});
}
function AmendForm({ bgId }) {
	const role = useDesk((s) => s.role);
	const name = useDesk((s) => s.actorName);
	const commit = useCommit();
	const model = useModel();
	const [ref, setRef] = (0, import_react.useState)(`AMD-${bgId}-NEW`);
	const [kind, setKind] = (0, import_react.useState)("expiry_extension");
	const [delta, setDelta] = (0, import_react.useState)("0");
	const [expiry, setExpiry] = (0, import_react.useState)("");
	const [claim, setClaim] = (0, import_react.useState)("");
	const issues = validateAmendment({
		kind,
		amendmentDate: model.asOf,
		effectiveDate: model.asOf,
		amountDelta: Number(delta),
		newExpiry: expiry,
		newClaimEnd: claim,
		newBeneficiary: ""
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "grid gap-2 border-t border-line pt-3 sm:grid-cols-2",
		onSubmit: (e) => {
			e.preventDefault();
			const blocked = firstError(issues);
			if (blocked) {
				toast.error(blocked);
				return;
			}
			commit(submitAmendment({ data: {
				actor: {
					role,
					name
				},
				bgId,
				amendmentRef: ref,
				kind,
				amendmentDate: model.asOf,
				effectiveDate: model.asOf,
				amountDelta: Number(delta) || 0,
				newExpiry: expiry,
				newClaimEnd: claim,
				newBeneficiary: "",
				notes: "Submitted from the guarantee file."
			} }));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "sm:col-span-2 font-semibold",
				children: "New amendment"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: "field",
				value: ref,
				onChange: (e) => setRef(e.target.value),
				"aria-label": "Amendment reference"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
				className: "field",
				value: kind,
				onChange: (e) => setKind(e.target.value),
				children: [
					"amount_enhancement",
					"amount_reduction",
					"expiry_extension",
					"claim_extension",
					"beneficiary",
					"contract",
					"other"
				].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: k }, k))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: "field",
				value: delta,
				onChange: (e) => setDelta(e.target.value),
				"aria-label": "Amount delta",
				placeholder: "Amount delta, negative for a reduction"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: "field",
				type: "date",
				value: expiry,
				onChange: (e) => setExpiry(e.target.value),
				"aria-label": "New expiry"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: "field",
				type: "date",
				value: claim,
				onChange: (e) => setClaim(e.target.value),
				"aria-label": "New claim end"
			}),
			issues.filter((issue) => issue.level === "error").map((issue) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-bad sm:col-span-2",
				children: issue.message
			}, issue.message)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "btn btn-primary",
				type: "submit",
				disabled: !can(role, "amend"),
				children: "Submit amendment"
			})
		]
	});
}
function MovementForm({ bgId }) {
	const role = useDesk((s) => s.role);
	const name = useDesk((s) => s.actorName);
	const commit = useCommit();
	const model = useModel();
	const [kind, setKind] = (0, import_react.useState)("partial_release");
	const [amount, setAmount] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "grid gap-2 border-t border-line pt-3 sm:grid-cols-3",
		onSubmit: (e) => {
			e.preventDefault();
			const figure = Number(amount);
			if (!Number.isFinite(figure) || figure <= 0) {
				toast.error("Enter a positive rupee amount.");
				return;
			}
			commit(submitMovement({ data: {
				actor: {
					role,
					name
				},
				bgId,
				txnDate: model.asOf,
				kind,
				amount: figure,
				notes: "Submitted from the guarantee file."
			} }));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "sm:col-span-3 font-semibold",
				children: "Invocation or partial release"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
				className: "field",
				value: kind,
				onChange: (e) => setKind(e.target.value),
				children: [
					"partial_release",
					"full_release",
					"partial_invocation",
					"invocation",
					"cancellation"
				].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: k }, k))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: "field",
				value: amount,
				onChange: (e) => setAmount(e.target.value),
				placeholder: "Amount in BG currency",
				"aria-label": "Movement amount"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "btn btn-primary",
				type: "submit",
				disabled: !can(role, "amend") && !can(role, "release"),
				children: "Submit for approval"
			})
		]
	});
}
function Docs({ bgId, docs }) {
	const role = useDesk((s) => s.role);
	const name = useDesk((s) => s.actorName);
	const commit = useCommit();
	const [title, setTitle] = (0, import_react.useState)("");
	const [docType, setDocType] = (0, import_react.useState)("advice");
	const [notes, setNotes] = (0, import_react.useState)("");
	const [fileName, setFileName] = (0, import_react.useState)("");
	const [contentB64, setContentB64] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3 text-sm",
		children: [
			docs.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "font-medium",
					children: d.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-xs text-muted",
					children: [
						d.docType,
						" · ",
						d.fileName || "metadata only",
						" · ",
						d.notes
					]
				})] }), d.hasFile ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn btn-ghost h-9",
					onClick: () => void downloadDoc(d.id),
					children: "Download"
				}) : null]
			}, d.id)),
			docs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted",
				children: "No documents on this guarantee yet."
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "grid gap-2 border-t border-line pt-3",
				onSubmit: (e) => {
					e.preventDefault();
					commit(addDocument({ data: {
						actor: {
							role,
							name
						},
						bgId,
						docType,
						title,
						fileName,
						notes,
						contentB64
					} }));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field",
						placeholder: "Title",
						value: title,
						onChange: (e) => setTitle(e.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						className: "field",
						value: docType,
						onChange: (e) => setDocType(e.target.value),
						children: [
							"original",
							"amendment",
							"advice",
							"fd",
							"renewal",
							"closure"
						].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: t }, t))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field",
						placeholder: "Notes",
						value: notes,
						onChange: (e) => setNotes(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "file",
						onChange: (e) => {
							const file = e.target.files?.[0];
							if (!file) return;
							setFileName(file.name);
							if (file.size > 4e5) {
								setContentB64("");
								setNotes((n) => n || "File was larger than 400 KB, so only the name was stored.");
								return;
							}
							const reader = new FileReader();
							reader.onload = () => setContentB64(String(reader.result || "").split(",")[1] || "");
							reader.readAsDataURL(file);
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn btn-primary w-fit",
						type: "submit",
						disabled: !can(role, "remark"),
						children: "Attach"
					})
				]
			})
		]
	});
}
async function downloadDoc(id) {
	const res = await getDocumentFile({ data: { id } });
	if (!res.ok || !res.contentB64) return;
	const bytes = Uint8Array.from(atob(res.contentB64), (c) => c.charCodeAt(0));
	const blob = new Blob([bytes]);
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = res.fileName || "document";
	a.click();
	URL.revokeObjectURL(url);
}
//#endregion
export { DetailPage as component };
