import { a as addYears } from "./engine-B8Gqu1lL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/compliance-GwvT5bxt.js
function bankName(book, bankId) {
	return book.banks.find((bank) => bank.id === bankId)?.name ?? bankId;
}
function fromFact(book, fact, action) {
	return {
		bankId: fact.bankId,
		bgId: fact.id,
		bgRef: fact.bgRef,
		bankName: bankName(book, fact.bankId),
		action
	};
}
function guaranteeOf(book, approval) {
	if (approval.entityType === "guarantee" || approval.entityType === "release") {
		const fact = book.guarantees.find((row) => row.id === approval.entityId);
		return fact ? {
			bgId: fact.id,
			bankId: fact.bankId
		} : null;
	}
	if (approval.entityType === "amendment") {
		const row = book.amendments.find((item) => item.id === approval.entityId);
		const fact = row ? book.guarantees.find((item) => item.id === row.bgId) : void 0;
		return fact ? {
			bgId: fact.id,
			bankId: fact.bankId
		} : null;
	}
	if (approval.entityType === "movement") {
		const row = book.movements.find((item) => item.id === approval.entityId);
		const fact = row ? book.guarantees.find((item) => item.id === row.bgId) : void 0;
		return fact ? {
			bgId: fact.id,
			bankId: fact.bankId
		} : null;
	}
	if (approval.entityType === "collateral") {
		const deposit = book.fds.find((item) => item.id === approval.entityId);
		if (!deposit) return null;
		return {
			bgId: deposit.linkedBgId ?? "",
			bankId: deposit.bankId
		};
	}
	if (approval.entityType === "facility") try {
		const payload = JSON.parse(approval.afterJson || "{}");
		return payload.bank ? {
			bgId: "",
			bankId: payload.bank
		} : null;
	} catch {
		return null;
	}
	if (approval.entityType === "import_batch") return null;
	return null;
}
function approvalHits(book) {
	const hits = [];
	for (const approval of book.approvals.filter((item) => item.status === "pending")) {
		if (approval.entityType === "import_batch") {
			let ids = [];
			try {
				ids = JSON.parse(approval.afterJson || "{}").ids ?? [];
			} catch {
				ids = [];
			}
			for (const bgId of ids) {
				const fact = book.guarantees.find((row) => row.id === bgId);
				if (!fact) continue;
				hits.push({
					bankId: fact.bankId,
					bgId: fact.id,
					bgRef: fact.bgRef,
					bankName: bankName(book, fact.bankId),
					action: "A different checker still has to approve this guarantee before it joins the book."
				});
			}
			continue;
		}
		const found = guaranteeOf(book, approval);
		if (!found) continue;
		const fact = found.bgId ? book.guarantees.find((row) => row.id === found.bgId) : void 0;
		const verb = approval.action.replaceAll("_", " ");
		hits.push({
			bankId: found.bankId,
			bgId: found.bgId,
			bgRef: fact?.bgRef ?? (approval.entityType === "facility" ? "Limit increase" : "Pending approval"),
			bankName: bankName(book, found.bankId),
			action: fact ? `A different checker still has to approve this ${verb}.` : "A different checker still has to approve this extra limit. It is not tied to one guarantee."
		});
	}
	return hits;
}
function enforcementHits(book, facts) {
	return facts.filter((fact) => fact.exists && !fact.cancelled && fact.inForce && fact.outstanding > 0).filter((fact) => !fact.enforcementEnd || fact.enforcementEnd < addYears(fact.expiry, 1)).map((fact) => fromFact(book, fact, "Set the enforcement end to at least one year after expiry."));
}
function claimHits(book, facts) {
	return facts.filter((fact) => fact.exists && !fact.cancelled && fact.inForce && fact.outstanding > 0 && fact.claimEnd < fact.expiry).map((fact) => fromFact(book, fact, "Correct the claim end so it is not before expiry."));
}
function ebgHits(book, facts) {
	return facts.filter((fact) => fact.exists && !fact.cancelled && fact.inForce && fact.outstanding > 0).filter((fact) => fact.instrument === "ebg" && fact.expired && fact.releaseCode !== "fully_released").map((fact) => fromFact(book, fact, "Ask the bank to close this electronic guarantee. The expiry date does not close it."));
}
function lienHits(book, exceptions) {
	return exceptions.filter((item) => item.category === "FD lien after BG closure" && item.status !== "resolved" && item.bgId).map((item) => {
		const fact = book.guarantees.find((row) => row.id === item.bgId);
		const bankId = fact?.bankId || item.bankId || "";
		return {
			bankId,
			bgId: item.bgId ?? "",
			bgRef: fact?.bgRef ?? item.bgRef,
			bankName: bankName(book, bankId),
			action: "Ask the bank to lift the fixed-deposit lien. Closing the guarantee did not free it."
		};
	});
}
//#endregion
export { lienHits as a, enforcementHits as i, claimHits as n, ebgHits as r, approvalHits as t };
