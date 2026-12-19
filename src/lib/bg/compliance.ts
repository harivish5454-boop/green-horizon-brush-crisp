import { addYears } from "@/lib/bg/dates";
import type { ApprovalRow, Book, ExceptionItem, Fact } from "@/lib/bg/types";

export type ComplianceHit = {
  bankId: string;
  bgId: string;
  bgRef: string;
  bankName: string;
  action: string;
};

function bankName(book: Book, bankId: string): string {
  return book.banks.find((bank) => bank.id === bankId)?.name ?? bankId;
}

function fromFact(book: Book, fact: Fact, action: string): ComplianceHit {
  return {
    bankId: fact.bankId,
    bgId: fact.id,
    bgRef: fact.bgRef,
    bankName: bankName(book, fact.bankId),
    action,
  };
}

function guaranteeOf(book: Book, approval: ApprovalRow): { bgId: string; bankId: string } | null {
  if (approval.entityType === "guarantee" || approval.entityType === "release") {
    const fact = book.guarantees.find((row) => row.id === approval.entityId);
    return fact ? { bgId: fact.id, bankId: fact.bankId } : null;
  }
  if (approval.entityType === "amendment") {
    const row = book.amendments.find((item) => item.id === approval.entityId);
    const fact = row ? book.guarantees.find((item) => item.id === row.bgId) : undefined;
    return fact ? { bgId: fact.id, bankId: fact.bankId } : null;
  }
  if (approval.entityType === "movement") {
    const row = book.movements.find((item) => item.id === approval.entityId);
    const fact = row ? book.guarantees.find((item) => item.id === row.bgId) : undefined;
    return fact ? { bgId: fact.id, bankId: fact.bankId } : null;
  }
  if (approval.entityType === "collateral") {
    const deposit = book.fds.find((item) => item.id === approval.entityId);
    if (!deposit) return null;
    return { bgId: deposit.linkedBgId ?? "", bankId: deposit.bankId };
  }
  if (approval.entityType === "facility") {
    try {
      const payload = JSON.parse(approval.afterJson || "{}") as { bank?: string };
      return payload.bank ? { bgId: "", bankId: payload.bank } : null;
    } catch {
      return null;
    }
  }
  if (approval.entityType === "import_batch") {
    return null;
  }
  return null;
}

export function approvalHits(book: Book): ComplianceHit[] {
  const hits: ComplianceHit[] = [];
  for (const approval of book.approvals.filter((item) => item.status === "pending")) {
    if (approval.entityType === "import_batch") {
      let ids: string[] = [];
      try {
        ids = (JSON.parse(approval.afterJson || "{}") as { ids?: string[] }).ids ?? [];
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
          action: "A different checker still has to approve this guarantee before it joins the book.",
        });
      }
      continue;
    }
    const found = guaranteeOf(book, approval);
    if (!found) continue;
    const fact = found.bgId ? book.guarantees.find((row) => row.id === found.bgId) : undefined;
    const verb = approval.action.replaceAll("_", " ");
    hits.push({
      bankId: found.bankId,
      bgId: found.bgId,
      bgRef: fact?.bgRef ?? (approval.entityType === "facility" ? "Limit increase" : "Pending approval"),
      bankName: bankName(book, found.bankId),
      action: fact
        ? `A different checker still has to approve this ${verb}.`
        : "A different checker still has to approve this extra limit. It is not tied to one guarantee.",
    });
  }
  return hits;
}

export function enforcementHits(book: Book, facts: Fact[]): ComplianceHit[] {
  return facts
    .filter((fact) => fact.exists && !fact.cancelled && fact.inForce && fact.outstanding > 0)
    .filter((fact) => !fact.enforcementEnd || fact.enforcementEnd < addYears(fact.expiry, 1))
    .map((fact) => fromFact(book, fact, "Set the enforcement end to at least one year after expiry."));
}

export function claimHits(book: Book, facts: Fact[]): ComplianceHit[] {
  return facts
    .filter((fact) => fact.exists && !fact.cancelled && fact.inForce && fact.outstanding > 0 && fact.claimEnd < fact.expiry)
    .map((fact) => fromFact(book, fact, "Correct the claim end so it is not before expiry."));
}

export function ebgHits(book: Book, facts: Fact[]): ComplianceHit[] {
  return facts
    .filter((fact) => fact.exists && !fact.cancelled && fact.inForce && fact.outstanding > 0)
    .filter((fact) => fact.instrument === "ebg" && fact.expired && fact.releaseCode !== "fully_released")
    .map((fact) => fromFact(book, fact, "Ask the bank to close this electronic guarantee. The expiry date does not close it."));
}

export function lienHits(book: Book, exceptions: ExceptionItem[]): ComplianceHit[] {
  return exceptions
    .filter((item) => item.category === "FD lien after BG closure" && item.status !== "resolved" && item.bgId)
    .map((item) => {
      const fact = book.guarantees.find((row) => row.id === item.bgId);
      const bankId = fact?.bankId || item.bankId || "";
      return {
        bankId,
        bgId: item.bgId ?? "",
        bgRef: fact?.bgRef ?? item.bgRef,
        bankName: bankName(book, bankId),
        action: "Ask the bank to lift the fixed-deposit lien. Closing the guarantee did not free it.",
      };
    });
}
