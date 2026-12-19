import { T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/guide-B7-yM5oE.js
var import_jsx_runtime = require_jsx_runtime();
var handbook_default = {
	title: "How this dashboard works",
	subtitle: "A plain guide to every page. Amounts are in Indian rupees. A new guarantee is still added by uploading the bank's PDF.",
	sections: [
		{
			"id": "start",
			"heading": "What this tracker is",
			"paragraphs": [
				"This is the bank guarantee register for Ceigall Infra. It shows the promises the company has given through its banks, and the promises vendors have given back to the company.",
				"A bank guarantee is a bank's promise to pay a client if Ceigall does not do what the contract says. The money is not a loan. It still uses the bank's limit until the bank lets it go.",
				"Issued and received are kept apart. Issued is our risk. Received is cover we hold from a vendor. The two are never added together."
			]
		},
		{
			"id": "move",
			"heading": "How to move around",
			"paragraphs": [
				"The menu on the left is the list of pages. The top bar is the same on every page. It shows the company, the date the numbers use, and the financial year.",
				"The filters under the title change what you see: year, date, bank, type, issued or received, project, department and status. The cards follow those filters. A bank's credit limit does not. Picking one project cannot free space on a bank line, because the line belongs to the whole company.",
				"The name at the bottom of the menu is who you are acting as. It is not a password. A person who enters a change cannot approve their own change. Approvals in the top bar is the queue waiting for a different person."
			]
		},
		{
			"id": "cockpit",
			"heading": "Dashboard",
			"paragraphs": [
				"The home page is today's picture, not a filed report. The six cards answer the first questions: how much is still outstanding, how much bank limit is left, what expires soon, how much cash and fixed deposit is blocked, what commission is running, and how many releases are still open.",
				"Outstanding means the amount the bank still stands for, after any approved increase, reduction, part payment or release. The first amount on the advice is kept and is not overwritten.",
				"An expired guarantee is still in these cards until it is cleared and a checker agrees. After that, it drops out. A cleared guarantee is no longer a live promise.",
				"Lower on the page, the treasury list is work that has a date: renewals inside 90 days, a new guarantee that may not fit the spare limit, a fixed deposit about to mature, a bank line coming up for renewal, and a change still waiting for a checker. It is a to-do list. The exception centre is the separate list of rule breaks."
			]
		},
		{
			"id": "register",
			"heading": "BG Register",
			"paragraphs": [
				"This is the full list. Every guarantee that matches the filters is here, issued and received.",
				"Open a row to see that one guarantee: the parties, the dates, the amount, the margin, the amendments and the movements. Amendments are agreed changes. Movements are money events, such as a part release or a claim.",
				"Use this page when you need the detail. Use the dashboard when you need the total."
			]
		},
		{
			"id": "issued",
			"heading": "Issued guarantees",
			"paragraphs": ["Issued means Ceigall asked a bank to give the promise. The client can call on the bank. That amount uses our credit limit and can block cash or a fixed deposit.", "This page is only that side of the book. Received guarantees are not mixed in."]
		},
		{
			"id": "received",
			"heading": "Received guarantees",
			"paragraphs": ["Received means a vendor or subcontractor gave Ceigall a guarantee. It protects us. It does not use our bank limit and it is not our liability.", "If the vendor's guarantee is smaller than the contract asks for, the page shows the gap. That gap is also raised in the exception centre so someone can ask for a top-up or record a waiver."]
		},
		{
			"id": "limits",
			"heading": "Bank and credit limits",
			"paragraphs": [
				"Each bank gives a sanctioned line for non-fund business. Bank guarantees share that line with letters of credit and other drawings. Available is the sanction, plus any extra a checker has approved, minus everything already drawn.",
				"Watch means use has crossed the warning level, usually 80 percent, but is not yet at the critical level, usually 90 percent. It is a signal to slow down, not a breach.",
				"Critical means use is at the critical level, or drawings are already above the sanction. Do not treat spare room on one product as free if the whole line is full.",
				"A product cap can be tighter than the whole line. Performance left and advance left show the amount you can still issue of that kind, and they cannot be larger than the guarantee cap or the whole line. An insurance surety bond does not use this line, because an insurer issued it, not the bank."
			]
		},
		{
			"id": "collateral",
			"heading": "Margin money and fixed deposits",
			"paragraphs": [
				"The outstanding guarantee is the promise. Margin is the money the bank holds so it can pay if the client claims.",
				"Margin money is cash the bank has taken from the current account. A fixed deposit under lien stays in the company's name, but the bank has a charge on it. It cannot be broken until the bank lifts that charge.",
				"Closing the guarantee does not free the deposit or the cash. Someone has to ask, the bank has to confirm, and a checker has to agree. Until then the money still counts as blocked.",
				"If a margin percent is written down but no cash and no deposit is linked, the tracker treats that as unfinished. The clause is there. The money is not evidenced."
			]
		},
		{
			"id": "calendar",
			"heading": "Expiry and renewal calendar",
			"paragraphs": [
				"Three dates are coloured so they are not mixed up.",
				"Red is the expiry date. That is the last day the guarantee was meant to cover. It is the day to decide on renewal. It does not close the guarantee.",
				"Yellow is a renewal. That can be the date the bank's own line must be renewed, or a guarantee already marked as due for renewal.",
				"Green is the claim date. After expiry the client usually has more time to make a claim. When the green date passes, the bank may still want a discharge letter. The money is not free just because the claim window has closed.",
				"A fixed-deposit maturity is shown in a plain chip. It is a different event from expiry."
			]
		},
		{
			"id": "expired",
			"heading": "Expired guarantees",
			"paragraphs": [
				"This window lists guarantees whose expiry date has passed and that still have an amount outstanding.",
				"Nothing here is deleted on the expiry date. The bank can still be claimed, and the limit is still used, until someone clears it.",
				"Clear asks a different person to approve the closure. Only that approval takes the guarantee off the live book. Until then it stays in the totals."
			]
		},
		{
			"id": "release",
			"heading": "BG release tracker",
			"paragraphs": [
				"Release is the checklist for getting a guarantee off the bank's books. Expiry is only the start.",
				"The usual order is: the cover period has ended, the claim window is still open or has just closed, we have asked for discharge, we are waiting for the paper to come back, the bank is processing it, the fixed-deposit charge is still on, or the cash margin has not come back. Fully released means a checker has agreed and the outstanding amount is now nil.",
				"Moving a case along the early steps updates the checklist only. It does not reduce the amount. Choosing fully released raises an approval. The person who asked cannot approve it."
			]
		},
		{
			"id": "charges",
			"heading": "Commission and charges",
			"paragraphs": [
				"The bank charges a fee for keeping the guarantee. The running cost on the dashboard is the outstanding amount times the rate on that bank's card.",
				"The page also shows what the bank has actually debited. The estimate and the debit can differ. A debit above the card is listed so it can be checked.",
				"A blank commission alert on a guarantee means that guarantee does not raise a fee warning. If you set a percent, a warning opens when that guarantee's rate is at or above it."
			]
		},
		{
			"id": "projects",
			"heading": "Project BG cost",
			"paragraphs": ["This page ties guarantees to the job they support. A guarantee can be split across two projects. Each project then carries its share.", "BG-to-contract is the issued cover divided by the contract value. If that share is above the cap saved in settings, usually 15 percent, the project is flagged. It is a company rule, not a bank rule."]
		},
		{
			"id": "policy",
			"heading": "Bank concentration",
			"paragraphs": [
				"Policy here means a cap the company sets. It is not a rating of the bank and not a comment on its service.",
				"Concentration asks one question: what share of our issued book sits with one bank? If that share is above the cap, usually 35 percent, too much depends on one sanction and one renewal date.",
				"A bank can be inside its own limit and still be outside this policy, because it holds too large a slice of the whole book. The page does not rank banks."
			]
		},
		{
			"id": "exceptions",
			"heading": "Exception centre",
			"paragraphs": [
				"This is the list of things that break a rule or need a person. It is not an error log, and it is not a list of every guarantee.",
				"An item opens on its own when, for example, a guarantee is near its own expiry alert, a vendor's cover is short, a bank is on watch or critical, one bank holds too much of the book, a fee is above that guarantee's alert, a deposit is still charged after closure, or two records look like the same guarantee.",
				"Each guarantee has its own alert days. Changing one does not change the others. There is no single alert for the whole sheet.",
				"You can mark an item open, acknowledged, in progress or resolved, and add a note. Resolved means someone has dealt with the conversation. It does not change the rupees. The guarantee, the limit or the lien still has to be fixed. When the underlying fact is fixed, the item drops off by itself."
			]
		},
		{
			"id": "compliance",
			"heading": "Legal compliance",
			"paragraphs": [
				"This page is a checklist the company can show. It is not a legal opinion and it does not replace the bank or the auditor.",
				"Issued outstanding is a contingent liability. It is disclosed. It is not booked as a loan, unless a claim is likely and a provision is needed. Received guarantees are cover we hold. They are not added to the issued total.",
				"Three dates stay separate. Expiry is the end of the cover. The claim end is the last day to demand payment from the bank. The enforcement end is the last day a party may sue. That last date cannot be shorter than one year after expiry.",
				"An electronic guarantee does not close itself on the expiry date. The bank has to update it. A paper original stays on the release list until it is discharged. Closing the guarantee does not lift a fixed-deposit charge."
			]
		},
		{
			"id": "reports",
			"heading": "Reports and analytics",
			"paragraphs": ["Each report is a picture and the table behind it. The chart uses the same rows as the table under it, for the filters you have set.", "Use this page to see the book by bank, by type, by month or by project. It does not create a new number. If a total looks odd, the register is the place to see which guarantee caused it."]
		},
		{
			"id": "add",
			"heading": "Adding a guarantee",
			"paragraphs": [
				"A new guarantee is added from a PDF. On Master data and settings, or from Add New BG, upload the bank's advice. The file must be a PDF. A scan with no text cannot be read.",
				"The tracker reads the reference, the parties, the bank, the type, the amount, the dates, the purpose and the project. Every field is then shown so you can change anything that is wrong. A line under each field says whether it was read from the PDF or still needs to be typed.",
				"Add this guarantee saves it for a checker. It stays out of the totals until a different person approves it.",
				"The same page holds the alert days for each guarantee, and the caps for bank use, concentration and project cover. Those caps describe a whole bank or a whole project, so they are not stored on one guarantee."
			]
		},
		{
			"id": "approvals",
			"heading": "Approvals",
			"paragraphs": ["A new guarantee, a change, a release and an extra limit all wait here until a second person agrees.", "The person who entered the request cannot approve it. Until approval, the live totals stay as they were. After approval, the amount, the date or the closure is applied."]
		},
		{
			"id": "types",
			"heading": "The four types",
			"paragraphs": ["Performance covers the work itself. Bid is the earnest money for a tender. Advance covers a mobilisation payment the client has already made.", "Insurance surety bond is the insurer's version of the same promise. Government buyers can accept it in place of a bank guarantee. It stays on the contingent book, but it does not use a bank's credit line."]
		}
	]
};
function GuidePage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-3xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-medium tracking-wide text-teal uppercase",
					children: "Ceigall Infra · India"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-2xl",
					children: handbook_default.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: handbook_default.subtitle
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-3 lg:grid-cols-[240px_1fr]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				className: "panel h-fit p-3 text-sm lg:sticky lg:top-24",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mb-2 text-xs font-medium text-muted",
					children: "On this page"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-1",
					children: handbook_default.sections.map((section) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						className: "block rounded-lg px-2 py-1 hover:bg-paper",
						href: `#${section.id}`,
						children: section.heading
					}) }, section.id))
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: handbook_default.sections.map((section) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					id: section.id,
					className: "panel scroll-mt-24 p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl",
						children: section.heading
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2 space-y-2 text-sm leading-relaxed",
						children: section.paragraphs.map((paragraph) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: paragraph }, paragraph))
					})]
				}, section.id))
			})]
		})]
	});
}
//#endregion
export { GuidePage as component };
