import { o as __toESM } from "../_runtime.mjs";
import { Q as require_react, T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as addYears, t as BG_TYPES } from "./engine-B8Gqu1lL.mjs";
import { t as can } from "./permissions-Cpk7pTyH.mjs";
import { r as validateGuarantee, t as firstError } from "./rules-COrHy4dV.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { b as useBook, c as extractGuaranteePdf, d as saveAlert, g as saveSettings, o as createGuarantee, w as useDesk, x as useCommit } from "./router-CyH-_KBc.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/settings-jcWn5qW8.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MONTHS = {
	jan: 1,
	feb: 2,
	mar: 3,
	apr: 4,
	may: 5,
	jun: 6,
	jul: 7,
	aug: 8,
	sep: 9,
	oct: 10,
	nov: 11,
	dec: 12
};
function iso(year, month, day) {
	if (year < 100) year += year >= 70 ? 1900 : 2e3;
	if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1990 || year > 2100) return "";
	const dt = new Date(Date.UTC(year, month - 1, day));
	if (dt.getUTCMonth() !== month - 1) return "";
	return dt.toISOString().slice(0, 10);
}
function addDays(date, days) {
	const [year, month, day] = date.split("-").map(Number);
	return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}
function parseLooseDate(raw) {
	const text = raw.trim();
	const isoHit = text.match(/\b(20\d{2}|19\d{2})-(\d{2})-(\d{2})\b/);
	if (isoHit) return iso(Number(isoHit[1]), Number(isoHit[2]), Number(isoHit[3]));
	const word = text.match(/\b(\d{1,2})(?:st|nd|rd|th)?[ ./-]+([A-Za-z]{3,9})[ ./-]+(\d{2,4})\b/);
	if (word) {
		const month = MONTHS[word[2].slice(0, 3).toLowerCase()];
		if (month) return iso(Number(word[3]), month, Number(word[1]));
	}
	const numeric = text.match(/\b(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})\b/);
	if (numeric) return iso(Number(numeric[3]), Number(numeric[2]), Number(numeric[1]));
	return "";
}
function after(text, labels) {
	return new RegExp(`(?:${labels.map((label) => label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\s*[:\\-]?\\s*([^\\n\\r]{1,180})`, "i").exec(text)?.[1]?.replace(/\s+/g, " ").trim() ?? "";
}
function amountFrom(text) {
	const labeled = after(text, [
		"guarantee amount",
		"bg amount",
		"amount of guarantee",
		"for a sum of",
		"sum of rs",
		"sum of inr",
		"amount rs",
		"amount"
	]);
	const found = [...(labeled || text).matchAll(/(?:₹|rs\.?|inr)\s*([0-9][0-9,]*(?:\.\d{1,2})?)/gi)];
	const numbers = (found.length ? found.map((hit) => hit[1]) : labeled ? [labeled] : []).map((value) => Number(value.replace(/[^\d.]/g, ""))).filter((value) => Number.isFinite(value) && value >= 1e3);
	if (!numbers.length) return null;
	return Math.max(...numbers);
}
function bgTypeOf(text) {
	if (/surety|insurance bond|\bisb\b/i.test(text)) return {
		bgType: "surety",
		found: true
	};
	if (/bid bond|earnest|emd\b|bid security/i.test(text)) return {
		bgType: "bid",
		found: true
	};
	if (/advance payment|advance bg|mobilisation advance/i.test(text)) return {
		bgType: "advance",
		found: true
	};
	if (/performance|retention|security deposit/i.test(text)) return {
		bgType: "performance",
		found: true
	};
	return {
		bgType: "performance",
		found: false
	};
}
function bankOf(text, banks) {
	const lowered = text.toLowerCase();
	const ranked = [...banks].sort((a, b) => b.name.length - a.name.length);
	for (const bank of ranked) if (lowered.includes(bank.name.toLowerCase()) || lowered.includes(bank.shortName.toLowerCase())) return {
		id: bank.id,
		found: true
	};
	return {
		id: banks[0]?.id ?? "",
		found: false
	};
}
function projectOf(text, projects) {
	const lowered = text.toLowerCase();
	const ranked = [...projects].sort((a, b) => b.name.length - a.name.length);
	for (const project of ranked) {
		const code = project.code.trim();
		if (code.length >= 4 && new RegExp(`\\b${code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(text)) return {
			id: project.id,
			found: true
		};
		if (project.name.length >= 8 && lowered.includes(project.name.toLowerCase())) return {
			id: project.id,
			found: true
		};
	}
	return {
		id: "",
		found: false
	};
}
function referencesIn(text) {
	const found = [...text.matchAll(/\b((?:RBG|BG)[/\-][A-Z0-9][A-Z0-9/\-]{3,48})\b/gi)].map((hit) => hit[1].toUpperCase());
	return [...new Set(found)];
}
function oneDraft(chunk, banks, projects, fileName, fallbackRef) {
	const warnings = [];
	const refs = referencesIn(chunk);
	const labeledRefHit = after(chunk, [
		"guarantee no",
		"guarantee number",
		"bg no",
		"bg number",
		"bg ref",
		"bank guarantee no",
		"guarantee no."
	]).match(/\b(?:RBG|BG)[/\-][A-Z0-9][A-Z0-9/\-]{3,48}\b/i)?.[0] ?? "";
	const bgRefFound = Boolean(refs[0] || labeledRefHit);
	const bgRef = (refs[0] || labeledRefHit || fallbackRef).toUpperCase();
	const beneficiaryRaw = after(chunk, [
		"in favour of",
		"beneficiary name",
		"beneficiary"
	]).replace(/[,.].*$/, "").trim();
	const applicantRaw = after(chunk, [
		"applicant name",
		"on behalf of",
		"applicant",
		"customer name"
	]).replace(/[,.].*$/, "").trim();
	const issueRaw = after(chunk, [
		"date of issue",
		"issue date",
		"issued on",
		"date of issuance"
	]);
	const expiryRaw = after(chunk, [
		"date of expiry",
		"expiry date",
		"valid up to",
		"valid upto",
		"valid till",
		"validity date",
		"expiry"
	]);
	const claimRaw = after(chunk, [
		"claim period up to",
		"claim period upto",
		"claim expiry",
		"claim date",
		"last date for lodgement of claim",
		"last date of claim",
		"claim end"
	]);
	const issueDate = issueRaw ? parseLooseDate(issueRaw) : "";
	const expiry = expiryRaw ? parseLooseDate(expiryRaw) : "";
	let claimEnd = claimRaw ? parseLooseDate(claimRaw) : "";
	const claimFound = Boolean(claimEnd);
	if (!claimEnd && expiry) {
		claimEnd = addDays(expiry, 90);
		warnings.push("Claim end was not on the PDF. Suggested as 90 days after expiry.");
	}
	const originalAmount = amountFrom(chunk);
	const bank = bankOf(chunk, banks);
	const project = projectOf(chunk, projects);
	const typed = bgTypeOf(chunk);
	const purposeRaw = after(chunk, [
		"purpose",
		"towards",
		"for the purpose of"
	]);
	const departmentRaw = after(chunk, [
		"department",
		"division",
		"business unit"
	]).replace(/[,.].*$/, "").trim();
	const received = /received from|bg received|vendor bg|guarantee received/i.test(chunk);
	const directionFound = received || /in favour of|bank guarantee/i.test(chunk);
	return {
		bgRef: bgRef.slice(0, 60),
		direction: received ? "received" : "issued",
		beneficiaryName: beneficiaryRaw.slice(0, 160),
		applicantName: (applicantRaw || "Ceigall Infra").slice(0, 160),
		bankId: bank.id,
		bgType: typed.bgType,
		purpose: (purposeRaw || `Imported from ${fileName}`).slice(0, 400),
		department: (departmentRaw || "Treasury").slice(0, 80),
		projectId: project.id,
		originalAmount,
		currency: "INR",
		issueDate,
		expiry,
		claimEnd,
		warnings,
		found: {
			bgRef: bgRefFound,
			direction: directionFound,
			beneficiaryName: Boolean(beneficiaryRaw),
			applicantName: Boolean(applicantRaw),
			bankId: bank.found,
			bgType: typed.found,
			purpose: Boolean(purposeRaw),
			department: Boolean(departmentRaw),
			projectId: project.found,
			originalAmount: originalAmount != null,
			issueDate: Boolean(issueDate),
			expiry: Boolean(expiry),
			claimEnd: claimFound
		}
	};
}
function parseGuaranteePdf(text, banks, fileName, projects = []) {
	const clean = text.replace(/\u0000/g, " ").replace(/[ \t]+\n/g, "\n");
	const refs = referencesIn(clean);
	if (refs.length <= 1) return [oneDraft(clean, banks, projects, fileName, "BG/NEW/001")];
	return refs.map((ref) => {
		const at = clean.toUpperCase().indexOf(ref);
		return oneDraft(clean.slice(Math.max(0, at - 500), at + 900), banks, projects, fileName, ref);
	});
}
function SettingsPage() {
	const book = useBook();
	const role = useDesk((s) => s.role);
	const name = useDesk((s) => s.actorName);
	const commit = useCommit();
	const s = book.settings;
	const [caps, setCaps] = (0, import_react.useState)({
		utilWarnPct: s.utilWarnPct,
		utilCriticalPct: s.utilCriticalPct,
		maxBankConcentrationPct: s.maxBankConcentrationPct,
		maxProjectBgRatio: s.maxProjectBgRatio
	});
	const [form, setForm] = (0, import_react.useState)(null);
	const [later, setLater] = (0, import_react.useState)([]);
	const [waiting, setWaiting] = (0, import_react.useState)([]);
	const [reading, setReading] = (0, import_react.useState)(false);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const allowed = can(role, "settings");
	const guarantees = (0, import_react.useMemo)(() => [...book.guarantees].sort((a, b) => a.bgRef.localeCompare(b.bgRef)), [book.guarantees]);
	async function openPdf(file) {
		if (file.size > 6e6) {
			toast.error(`${file.name} is over 6 MB.`);
			return false;
		}
		setReading(true);
		try {
			const contentB64 = await fileToBase64(file);
			const result = await extractGuaranteePdf({ data: {
				fileName: file.name,
				contentB64
			} });
			if (!result.ok) {
				toast.error(result.error);
				return false;
			}
			const [first, ...rest] = parseGuaranteePdf(result.text, book.banks, file.name, book.projects);
			if (!first) {
				toast.error("Nothing that looks like a guarantee was found in that PDF.");
				return false;
			}
			setForm(fromDraft(first, file.name));
			if (rest.length) setLater((current) => [...rest.map((draft) => ({
				fileName: file.name,
				draft
			})), ...current]);
			return true;
		} finally {
			setReading(false);
		}
	}
	async function beginPdfCheck(files) {
		let rest = files;
		while (rest.length) {
			const file = rest[0];
			rest = rest.slice(1);
			setWaiting(rest);
			if (await openPdf(file)) return;
		}
		setWaiting([]);
	}
	function patchForm(patch) {
		setForm((current) => current ? {
			...current,
			...patch
		} : current);
	}
	async function addGuarantee(allowDuplicate) {
		if (!form || saving) return;
		setSaving(true);
		const amount = numOrNull(form.originalAmount);
		const required = numOrNull(form.requiredAmount);
		const commission = numOrNull(form.commissionRate);
		const marginPct = numOrNull(form.marginPct) ?? 0;
		const cashMargin = numOrNull(form.cashMarginAmount) ?? 0;
		const peers = book.guarantees.map((row) => ({
			bgRef: row.bgRef,
			bankId: row.bankId,
			beneficiaryName: row.beneficiaryName,
			originalAmount: row.originalAmount,
			expiry: row.originalExpiry
		}));
		const blocked = firstError(validateGuarantee({
			bgRef: form.bgRef,
			direction: form.direction,
			beneficiaryName: form.beneficiaryName,
			applicantName: form.applicantName,
			bankId: form.bankId,
			purpose: form.purpose,
			department: form.department,
			originalAmount: amount,
			issueDate: form.issueDate,
			effectiveDate: form.effectiveDate,
			expiry: form.expiry,
			claimEnd: form.claimEnd,
			enforcementEnd: form.enforcementEnd,
			marginPct,
			marginMode: form.marginMode,
			cashMarginAmount: cashMargin,
			commissionRate: commission,
			requiredAmount: form.direction === "received" ? required : null
		}, {
			peers,
			takenRefs: peers.map((row) => row.bgRef),
			strict: true
		}));
		if (blocked) {
			toast.error(blocked);
			setSaving(false);
			return;
		}
		const result = await createGuarantee({ data: {
			actor: {
				role,
				name
			},
			bgRef: form.bgRef.trim(),
			direction: form.direction,
			beneficiaryName: form.beneficiaryName.trim(),
			applicantName: form.applicantName.trim(),
			bankId: form.bankId,
			branch: "",
			bgType: form.bgType,
			purpose: form.purpose.trim(),
			projectId: form.projectId,
			department: form.department.trim(),
			originalAmount: amount ?? 0,
			currency: "INR",
			issueDate: form.issueDate,
			effectiveDate: form.effectiveDate,
			expiry: form.expiry,
			claimEnd: form.claimEnd,
			enforcementEnd: form.enforcementEnd,
			instrument: form.instrument,
			marginPct,
			marginMode: form.marginMode,
			cashMarginAmount: cashMargin,
			commissionRate: commission,
			staffId: "",
			remarks: form.remarks,
			requiredAmount: form.direction === "received" ? required : null,
			allowDuplicate
		} });
		if (!result.ok && result.error.startsWith("Possible duplicate") && !allowDuplicate) {
			setSaving(false);
			if (window.confirm(`${result.error}\n\nAdd it anyway? It still needs a checker.`)) addGuarantee(true);
			return;
		}
		const ok = await commit(result);
		setSaving(false);
		if (!ok) return;
		if (later.length) {
			const [next, ...rest] = later;
			setLater(rest);
			setForm(fromDraft(next.draft, next.fileName));
			return;
		}
		const more = waiting;
		setForm(null);
		setWaiting([]);
		if (more.length) beginPdfCheck(more);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-2xl",
				children: "Master data and settings"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Alerts are saved on each guarantee. A bank line or a project cap is not an alert on one BG."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "panel p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold",
						children: "Alert policy, one guarantee at a time"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 mb-3 max-w-3xl text-sm text-muted",
						children: "An alert opens in the exception centre only for the guarantee you edit. Expiry days: how many days before that BG's contractual expiry the item appears. Claim days: the same for the claim-period end. Commission %: an item appears when that BG's rate is at or above the number. Leave commission blank to turn the commission alert off for that BG. Zero days turns the date alert off. Nothing here changes any other guarantee."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "table-wrap max-h-[28rem] overflow-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "grid-table min-w-[760px]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Guarantee" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Expiry alert (days)" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Claim alert (days)" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Commission alert %" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {})
							] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: guarantees.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertRow, { guarantee: g }, g.id)) })]
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "panel grid gap-3 p-4 sm:grid-cols-2",
				onSubmit: (e) => {
					e.preventDefault();
					commit(saveSettings({ data: {
						actor: {
							role,
							name
						},
						...caps,
						maxCollateralPct: s.maxCollateralPct,
						highCommissionPct: s.highCommissionPct,
						maxBgTypePct: s.maxBgTypePct,
						reminderDays: s.reminderDays
					} }));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "sm:col-span-2 text-sm font-semibold",
						children: "Bank and project caps"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "sm:col-span-2 text-sm text-muted",
						children: "These describe a whole bank line or a project, so they cannot sit on one guarantee. Watch and critical on the bank page use the utilisation percents."
					}),
					[
						["utilWarnPct", "Bank utilisation watch %"],
						["utilCriticalPct", "Bank utilisation critical %"],
						["maxBankConcentrationPct", "Max share of issued book with one bank %"],
						["maxProjectBgRatio", "Max BG-to-contract %"]
					].map(([key, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mb-1 block text-xs text-muted",
							children: label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field",
							type: "number",
							step: "0.01",
							value: caps[key],
							disabled: !allowed,
							onChange: (e) => setCaps({
								...caps,
								[key]: Number(e.target.value)
							})
						})]
					}, key)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn btn-primary sm:col-span-2 w-fit",
						type: "submit",
						disabled: !allowed,
						children: "Save caps"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "add-bg",
				className: "panel scroll-mt-24 p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-2 text-sm font-semibold",
						children: "Add a guarantee from a PDF"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-3 text-sm text-muted",
						children: "Upload the bank advice. The tracker reads the particulars it can, then shows them here so you can change anything that is wrong before the guarantee is added. It stays out of exposure until a different checker approves it. A scan with no text cannot be read. Amounts are Indian rupees."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "file",
						accept: "application/pdf,.pdf",
						multiple: true,
						disabled: reading || form != null || !can(role, "import"),
						onChange: (e) => {
							const files = [...e.target.files ?? []];
							e.target.value = "";
							beginPdfCheck(files);
						}
					}),
					reading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: "Reading the PDF…"
					}) : null,
					waiting.length || later.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-xs text-muted",
						children: [waiting.length + later.length, " more to add after this one."]
					}) : null,
					form ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DraftForm, {
						form,
						banks: book.banks,
						projects: book.projects,
						saving,
						onPatch: patchForm,
						onCancel: () => {
							setForm(null);
							setLater([]);
							setWaiting([]);
						},
						onSave: () => void addGuarantee(false)
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-3 md:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Master, {
						title: "Banks",
						rows: book.banks.map((b) => `${b.name} · ${b.branch}`)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Master, {
						title: "Projects",
						rows: book.projects.map((p) => `${p.code} · ${p.name}`)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Master, {
						title: "Counterparties",
						rows: book.counterparties.map((c) => `${c.name} · ${c.kind}`)
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted",
				children: [
					"BG types: ",
					BG_TYPES.map((t) => t[1]).join(", "),
					"."
				]
			})
		]
	});
}
function AlertRow({ guarantee }) {
	const role = useDesk((s) => s.role);
	const name = useDesk((s) => s.actorName);
	const commit = useCommit();
	const [expiryDays, setExpiryDays] = (0, import_react.useState)(String(guarantee.alertExpiryDays));
	const [claimDays, setClaimDays] = (0, import_react.useState)(String(guarantee.alertClaimDays));
	const [commission, setCommission] = (0, import_react.useState)(guarantee.alertCommissionPct == null ? "" : String(guarantee.alertCommissionPct));
	const editable = can(role, "remark") || can(role, "settings");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "font-medium",
			children: guarantee.bgRef
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-xs text-muted",
			children: guarantee.beneficiaryName
		})] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			className: "field h-9",
			inputMode: "numeric",
			value: expiryDays,
			disabled: !editable,
			onChange: (e) => setExpiryDays(e.target.value),
			"aria-label": `Expiry alert for ${guarantee.bgRef}`
		}) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			className: "field h-9",
			inputMode: "numeric",
			value: claimDays,
			disabled: !editable,
			onChange: (e) => setClaimDays(e.target.value),
			"aria-label": `Claim alert for ${guarantee.bgRef}`
		}) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			className: "field h-9",
			inputMode: "decimal",
			value: commission,
			disabled: !editable,
			placeholder: "Off",
			onChange: (e) => setCommission(e.target.value),
			"aria-label": `Commission alert for ${guarantee.bgRef}`
		}) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "btn btn-ghost h-9",
			disabled: !editable,
			onClick: () => {
				const expiry = Number(expiryDays);
				const claim = Number(claimDays);
				const commissionPct = commission.trim() === "" ? null : Number(commission);
				if (!Number.isInteger(expiry) || expiry < 0 || expiry > 365 || !Number.isInteger(claim) || claim < 0 || claim > 365) {
					toast.error("Days must be a whole number from 0 to 365.");
					return;
				}
				if (commissionPct != null && (!Number.isFinite(commissionPct) || commissionPct < 0 || commissionPct > 20)) {
					toast.error("Commission alert must be blank or between 0 and 20.");
					return;
				}
				commit(saveAlert({ data: {
					actor: {
						role,
						name
					},
					bgId: guarantee.id,
					expiryDays: expiry,
					claimDays: claim,
					commissionPct
				} }));
			},
			children: "Save"
		}) })
	] });
}
function fromDraft(draft, fileName) {
	return {
		fileName,
		bgRef: draft.bgRef,
		direction: draft.direction,
		beneficiaryName: draft.beneficiaryName,
		applicantName: draft.applicantName,
		bankId: draft.bankId,
		bgType: draft.bgType,
		purpose: draft.purpose,
		department: draft.department,
		projectId: draft.projectId,
		originalAmount: draft.originalAmount == null ? "" : String(Math.round(draft.originalAmount)),
		issueDate: draft.issueDate,
		effectiveDate: draft.issueDate,
		expiry: draft.expiry,
		claimEnd: draft.claimEnd,
		enforcementEnd: /^\d{4}-\d{2}-\d{2}$/.test(draft.expiry) ? addYears(draft.expiry, 1) : "",
		instrument: "paper",
		marginPct: "0",
		marginMode: "none",
		cashMarginAmount: "0",
		commissionRate: "",
		requiredAmount: "",
		remarks: "",
		found: draft.found
	};
}
function numOrNull(value) {
	if (value.trim() === "") return null;
	const amount = Number(value.replace(/,/g, ""));
	return Number.isFinite(amount) ? amount : null;
}
function sourceNote(found) {
	return found ? "Read from the PDF. Change it if it is wrong." : "Not on the PDF. Enter it.";
}
function DraftForm({ form, banks, projects, saving, onPatch, onCancel, onSave }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 grid gap-3 sm:grid-cols-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "sm:col-span-2 text-xs text-muted",
				children: [form.fileName, ". Change any particular before adding this guarantee."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "BG reference",
				note: sourceNote(form.found.bgRef),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					value: form.bgRef,
					onChange: (e) => onPatch({ bgRef: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Issued or received",
				note: sourceNote(form.found.direction),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "field",
					value: form.direction,
					onChange: (e) => onPatch({ direction: e.target.value }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "issued",
						children: "Issued"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "received",
						children: "Received"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Beneficiary",
				note: sourceNote(form.found.beneficiaryName),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					value: form.beneficiaryName,
					onChange: (e) => onPatch({ beneficiaryName: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Applicant",
				note: sourceNote(form.found.applicantName),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					value: form.applicantName,
					onChange: (e) => onPatch({ applicantName: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Bank",
				note: sourceNote(form.found.bankId),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "field",
					value: form.bankId,
					onChange: (e) => onPatch({ bankId: e.target.value }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "",
						children: "Select a bank"
					}), banks.map((bank) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: bank.id,
						children: bank.name
					}, bank.id))]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Type",
				note: sourceNote(form.found.bgType),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					className: "field",
					value: form.bgType,
					onChange: (e) => onPatch({ bgType: e.target.value }),
					children: BG_TYPES.map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: id,
						children: label
					}, id))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Purpose",
				note: sourceNote(form.found.purpose),
				wide: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					value: form.purpose,
					onChange: (e) => onPatch({ purpose: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Project",
				note: sourceNote(form.found.projectId),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "field",
					value: form.projectId,
					onChange: (e) => onPatch({ projectId: e.target.value }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "",
						children: "Unallocated"
					}), projects.map((project) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
						value: project.id,
						children: [
							project.code,
							" · ",
							project.name
						]
					}, project.id))]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Department",
				note: sourceNote(form.found.department),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					value: form.department,
					onChange: (e) => onPatch({ department: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Amount (INR)",
				note: sourceNote(form.found.originalAmount),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					inputMode: "decimal",
					value: form.originalAmount,
					onChange: (e) => onPatch({ originalAmount: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Issue date",
				note: sourceNote(form.found.issueDate),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					type: "date",
					value: form.issueDate,
					onChange: (e) => onPatch({
						issueDate: e.target.value,
						effectiveDate: form.effectiveDate || e.target.value
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Effective date",
				note: sourceNote(form.found.issueDate),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					type: "date",
					value: form.effectiveDate,
					onChange: (e) => onPatch({ effectiveDate: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Expiry",
				note: sourceNote(form.found.expiry),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					type: "date",
					value: form.expiry,
					onChange: (e) => onPatch({ expiry: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Claim end",
				note: sourceNote(form.found.claimEnd),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					type: "date",
					value: form.claimEnd,
					onChange: (e) => onPatch({ claimEnd: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Enforcement end",
				note: "Not on the PDF. One year after expiry unless the advice says otherwise.",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					type: "date",
					value: form.enforcementEnd,
					onChange: (e) => onPatch({ enforcementEnd: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Instrument",
				note: "Not on the PDF.",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "field",
					value: form.instrument,
					onChange: (e) => onPatch({ instrument: e.target.value }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "paper",
						children: "Paper original"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "ebg",
						children: "e-BG on NeSL"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Margin %",
				note: "Not on the PDF.",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					value: form.marginPct,
					onChange: (e) => onPatch({ marginPct: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Margin mode",
				note: "Not on the PDF.",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "field",
					value: form.marginMode,
					onChange: (e) => onPatch({ marginMode: e.target.value }),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "none",
							children: "None"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "cash",
							children: "Cash"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "fd",
							children: "Fixed deposit"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "mixed",
							children: "Cash and FD"
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Cash margin (INR)",
				note: "Not on the PDF.",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					value: form.cashMarginAmount,
					onChange: (e) => onPatch({ cashMarginAmount: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Commission % (blank uses the bank card)",
				note: "Not on the PDF.",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					value: form.commissionRate,
					onChange: (e) => onPatch({ commissionRate: e.target.value })
				})
			}),
			form.direction === "received" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Required cover (INR)",
				note: "Not on the PDF.",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					value: form.requiredAmount,
					onChange: (e) => onPatch({ requiredAmount: e.target.value })
				})
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Remarks",
				note: "Optional.",
				wide: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					value: form.remarks,
					onChange: (e) => onPatch({ remarks: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sm:col-span-2 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn btn-primary",
					disabled: saving,
					onClick: onSave,
					children: saving ? "Adding…" : "Add this guarantee"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn btn-ghost",
					disabled: saving,
					onClick: onCancel,
					children: "Discard"
				})]
			})
		]
	});
}
function Field({ label, note, wide, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: wide ? "sm:col-span-2 text-sm" : "text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mb-1 block text-xs text-muted",
				children: label
			}),
			children,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-1 block text-[11px] text-muted",
				children: note
			})
		]
	});
}
function fileToBase64(file) {
	return file.arrayBuffer().then((buffer) => {
		const bytes = new Uint8Array(buffer);
		let binary = "";
		const step = 32768;
		for (let i = 0; i < bytes.length; i += step) binary += String.fromCharCode(...bytes.subarray(i, i + step));
		return btoa(binary);
	});
}
function Master({ title, rows }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "panel p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "mb-2 text-sm font-semibold",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-1 text-sm text-muted",
			children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: row }, row))
		})]
	});
}
//#endregion
export { SettingsPage as component };
