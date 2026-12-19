import { addMonths, addYears, daysBetween, fyBounds, fyKey, fyOf, monthKey, quarterKey } from "./dates";
import type {
  BankPosition,
  Book,
  ChargeRow,
  CockpitItem,
  ExceptionItem,
  Fact,
  FacilityRow,
  Filters,
  FxRow,
  GuaranteeRow,
  ProjectCost,
} from "./types";
import { RELEASE_LABELS, bgTypeLabel } from "./format";

const FINANCIAL_TYPES = new Set(["advance"]);
const PERFORMANCE_TYPES = new Set(["performance"]);

export function roundRupee(n: number): number {
  return Math.round(n);
}

export function rateInr(fx: FxRow[], currency: string, asOf: string): number {
  if (currency === "INR") return 1;
  const rows = fx
    .filter((r) => r.currency === currency && r.asOf <= asOf)
    .sort((a, b) => b.asOf.localeCompare(a.asOf));
  return rows[0]?.rateInr ?? fx.filter((r) => r.currency === currency).sort((a, b) => b.asOf.localeCompare(a.asOf))[0]?.rateInr ?? 0;
}

export function toInr(amount: number, currency: string, fx: FxRow[], asOf: string): number {
  return amount * rateInr(fx, currency, asOf);
}

export function fromInr(amountInr: number, currency: string, fx: FxRow[], asOf: string): number {
  if (currency === "INR") return amountInr;
  const rate = rateInr(fx, currency, asOf);
  return rate ? amountInr / rate : 0;
}

function activeFacility(rows: FacilityRow[], bankId: string, facility: string, asOf: string): FacilityRow | null {
  const matches = rows
    .filter(
      (f) =>
        f.bankId === bankId &&
        f.facility === facility &&
        f.validFrom <= asOf &&
        f.validTo >= asOf &&
        (f.supersededOn == null || f.supersededOn > asOf),
    )
    .sort((a, b) => b.validFrom.localeCompare(a.validFrom));
  return matches[0] ?? null;
}

function sharesOf(book: Book, bg: GuaranteeRow): { projectId: string; sharePct: number }[] {
  const rows = book.allocations.filter((a) => a.bgId === bg.id);
  if (rows.length) return rows;
  if (bg.projectId) return [{ projectId: bg.projectId, sharePct: 100 }];
  return [];
}

export function buildFacts(book: Book, asOf: string): Fact[] {
  const releaseBy = new Map(book.releases.map((r) => [r.bgId, r]));
  return book.guarantees.map((g) => {
    const amendments = book.amendments
      .filter((a) => a.bgId === g.id && a.approvalStatus === "approved" && a.effectiveDate <= asOf)
      .sort((a, b) => a.effectiveDate.localeCompare(b.effectiveDate) || a.id.localeCompare(b.id));
    let delta = 0;
    let expiry = g.originalExpiry;
    let claimEnd = g.originalClaimEnd;
    let beneficiary = g.beneficiaryName;
    let purpose = g.purpose;
    for (const a of amendments) {
      delta += a.amountDelta;
      if (a.newExpiry) expiry = a.newExpiry;
      if (a.newClaimEnd) claimEnd = a.newClaimEnd;
      if (a.newBeneficiary) beneficiary = a.newBeneficiary;
      if (a.newPurpose) purpose = a.newPurpose;
    }
    const face = roundRupee(g.originalAmount + delta);
    const movements = book.movements.filter(
      (m) => m.bgId === g.id && m.approvalStatus === "approved" && m.txnDate <= asOf,
    );
    let invoked = 0;
    let released = 0;
    let cancelled = false;
    for (const m of movements) {
      if (m.kind === "invocation" || m.kind === "partial_invocation") invoked += m.amount;
      else if (m.kind === "partial_release" || m.kind === "full_release") released += m.amount;
      else if (m.kind === "cancellation") {
        cancelled = true;
        released += m.amount;
      }
    }
    invoked = roundRupee(invoked);
    released = roundRupee(released);
    const outstanding = cancelled ? 0 : Math.max(0, roundRupee(face - invoked - released));
    const exists = g.createdOn <= asOf;
    const inForce = exists && g.inForce && g.issueDate <= asOf && !cancelled;
    const disputed = Boolean(g.disputeSince && g.disputeSince <= asOf && inForce && outstanding > 0);
    const fullyOut = outstanding === 0 && exists && g.inForce && g.issueDate <= asOf;
    const closed = fullyOut && !cancelled && invoked < face;
    const invokedClosed = fullyOut && invoked > 0 && released === 0;
    const expired = inForce && outstanding > 0 && expiry < asOf;
    const daysToExpiry = daysBetween(asOf, expiry);
    const daysToClaim = daysBetween(asOf, claimEnd);
    const release = releaseBy.get(g.id);
    let storedRelease = release?.status;
    if (release?.actualReleaseDate && release.actualReleaseDate > asOf) storedRelease = undefined;
    else if (
      storedRelease &&
      storedRelease !== "active" &&
      storedRelease !== "fully_released" &&
      release?.dischargeRequestedOn &&
      release.dischargeRequestedOn > asOf
    ) {
      storedRelease = undefined;
    }
    const releaseCode = deriveRelease(g, storedRelease, {
      cancelled,
      closed: closed || invokedClosed,
      expired,
      disputed,
      invokedClosed,
      claimDone: claimEnd < asOf,
      outstanding,
      inForce,
    });
    const pendingRelease = [
      "expired_claim_pending",
      "claim_completed_confirmation",
      "release_requested",
      "original_awaited",
      "bank_processing",
      "fd_lien_pending",
      "margin_refund_pending",
    ].includes(releaseCode);
    const inReleaseWorkflow = [
      "claim_completed_confirmation",
      "release_requested",
      "original_awaited",
      "bank_processing",
      "fd_lien_pending",
      "margin_refund_pending",
    ].includes(releaseCode);
    const operational = !exists
      ? "not_issued"
      : cancelled
        ? "cancelled"
        : !g.inForce
          ? "pending_approval"
          : invokedClosed
            ? "invoked"
            : closed
              ? "closed"
              : disputed
                ? "disputed"
                : invoked > 0
                  ? "partially_invoked"
                  : expired
                    ? "expired"
                    : "active";
    const contractual = !inForce ? "not_in_force" : expiry < asOf ? "expired" : "valid";
    const claimStatus = !inForce ? "not_in_force" : claimEnd < asOf ? "completed" : "open";
    const statusBucket = bucket({
      exists,
      inForce: g.inForce,
      cancelled,
      closed: closed || (fullyOut && !invokedClosed),
      invokedClosed,
      pendingRelease: inReleaseWorkflow,
      expired,
      disputed,
      daysToExpiry,
      outstanding,
    });
    const faceInr = roundRupee(toInr(face, g.currency, book.fx, asOf));
    const outstandingInr = roundRupee(toInr(outstanding, g.currency, book.fx, asOf));
    const fds = book.fds.filter((f) => f.linkedBgId === g.id);
    let fdInr = 0;
    for (const fd of fds) {
      if (fd.startDate > asOf) continue;
      if (fd.releasedOn) {
        if (asOf < fd.releasedOn) fdInr += toInr(fd.lienAmount, fd.currency, book.fx, asOf);
      } else if (fd.status !== "released") {
        fdInr += toInr(fd.lienAmount, fd.currency, book.fx, asOf);
      }
    }
    fdInr = roundRupee(fdInr);
    let cashNative = 0;
    const refundPending =
      release?.marginRefundStatus === "pending" &&
      (!release.actualReleaseDate || release.actualReleaseDate > asOf);
    if (inForce && face > 0 && g.cashMarginAmount > 0) {
      if (outstanding === 0 && refundPending) cashNative = g.cashMarginAmount;
      else if (outstanding > 0) cashNative = g.cashMarginAmount * (outstanding / face);
    }
    const cashInr = roundRupee(toInr(cashNative, g.currency, book.fx, asOf));
    const facility =
      activeFacility(book.facilities, g.bankId, "bg", asOf) ??
      activeFacility(book.facilities, g.bankId, "overall_nfb", asOf);
    const commissionRate = g.commissionRate ?? facility?.commissionRate ?? 0;
    const commissionBasis = g.commissionBasis ?? facility?.commissionBasis ?? "outstanding";
    const commissionFrequency = g.commissionFrequency ?? facility?.commissionFrequency ?? "quarterly";
    const basis = commissionBasis === "sanctioned" ? face : outstanding;
    let annualizedInr = 0;
    if (g.direction === "issued" && inForce && !cancelled && outstanding > 0) {
      annualizedInr = toInr(basis, g.currency, book.fx, asOf) * (commissionRate / 100);
      const min = facility?.minCommission ?? 0;
      if (min > 0) annualizedInr = Math.max(annualizedInr, min);
      annualizedInr = roundRupee(annualizedInr);
    }
    const requiredInr =
      g.requiredAmount == null ? null : roundRupee(toInr(g.requiredAmount, g.currency, book.fx, asOf));
    const coveragePct =
      g.direction === "received" && requiredInr && requiredInr > 0 && inForce
        ? (outstandingInr / requiredInr) * 100
        : null;
    const projectIds = sharesOf(book, g).map((s) => s.projectId);
    const countsAsExposure = g.direction === "issued" && inForce && !cancelled && outstanding > 0;
    return {
      id: g.id,
      bgRef: g.bgRef,
      direction: g.direction,
      beneficiary,
      applicant: g.applicantName,
      counterparty: g.counterpartyName,
      bankId: g.bankId,
      bankName: g.bankName,
      bankShort: g.bankShort,
      branch: g.branch,
      bgType: g.bgType,
      purpose,
      projectId: g.projectId,
      projectName: g.projectName,
      projectIds,
      department: g.department,
      currency: g.currency,
      originalAmount: g.originalAmount,
      face,
      invoked,
      released,
      outstanding,
      outstandingInr,
      faceInr,
      issueDate: g.issueDate,
      effectiveDate: g.effectiveDate,
      expiry,
      claimEnd,
      enforcementEnd: g.enforcementEnd,
      instrument: g.instrument,
      exists,
      inForce,
      cancelled,
      closed: closed || invokedClosed,
      expired,
      disputed,
      daysToExpiry,
      daysToClaim,
      operational,
      contractual,
      claimStatus,
      renewalStatus: g.renewalStatus,
      releaseLabel: RELEASE_LABELS[releaseCode] ?? releaseCode,
      releaseCode,
      pendingRelease,
      statusBucket,
      docStatus: g.originalDocStatus,
      marginPct: g.marginPct,
      marginMode: g.marginMode,
      cashInr,
      fdInr,
      collateralInr: cashInr + fdInr,
      annualizedInr,
      commissionRate,
      commissionFrequency,
      commissionBasis,
      staffName: g.staffName,
      staffId: g.staffId,
      alertExpiryDays: g.alertExpiryDays,
      alertClaimDays: g.alertClaimDays,
      alertCommissionPct: g.alertCommissionPct,
      remarks: g.remarks,
      requiredAmount: g.requiredAmount,
      requiredInr,
      coveragePct,
      contractValue: g.contractValue,
      advanceAmount: g.advanceAmount,
      advanceRecovered: g.advanceRecovered,
      isDemo: g.isDemo,
      countsAsExposure,
      originalDocStatus: g.originalDocStatus,
    };
  });
}

function deriveRelease(
  _g: GuaranteeRow,
  stored: string | undefined,
  ctx: {
    cancelled: boolean;
    closed: boolean;
    expired: boolean;
    disputed: boolean;
    invokedClosed: boolean;
    claimDone: boolean;
    outstanding: number;
    inForce: boolean;
  },
): string {
  if (ctx.cancelled) return "fully_released";
  if (ctx.invokedClosed || ctx.disputed) return "invoked_disputed";
  if (stored === "fully_released" || (ctx.closed && stored === "fully_released")) return "fully_released";
  if (ctx.closed && !stored) return "fully_released";
  if (stored && stored !== "active" && stored !== "fully_released") return stored;
  if (ctx.closed) return "fully_released";
  if (!ctx.inForce) return "active";
  if (ctx.claimDone && ctx.outstanding > 0) return "claim_completed_confirmation";
  if (ctx.expired) return "expired_claim_pending";
  return stored && stored !== "active" ? stored : "active";
}

function bucket(ctx: {
  exists: boolean;
  inForce: boolean;
  cancelled: boolean;
  closed: boolean;
  invokedClosed: boolean;
  pendingRelease: boolean;
  expired: boolean;
  disputed: boolean;
  daysToExpiry: number;
  outstanding: number;
}): string {
  if (!ctx.exists) return "not_issued";
  if (ctx.cancelled) return "cancelled";
  if (!ctx.inForce) return "pending_approval";
  if (ctx.invokedClosed) return "invoked";
  if (ctx.closed) return "closed";
  if (ctx.disputed) return "disputed";
  if (ctx.pendingRelease) return "pending_release";
  if (ctx.expired) return "expired";
  if (ctx.daysToExpiry >= 0 && ctx.daysToExpiry <= 90 && ctx.outstanding > 0) return "expiring";
  return "active";
}

function matches(fact: Fact, filters: Filters): boolean {
  if (!fact.exists) return false;
  if (filters.bankId !== "all" && fact.bankId !== filters.bankId) return false;
  if (filters.bgType !== "all" && fact.bgType !== filters.bgType) return false;
  if (filters.direction !== "all" && fact.direction !== filters.direction) return false;
  if (filters.projectId !== "all" && !fact.projectIds.includes(filters.projectId)) return false;
  if (filters.department !== "all" && fact.department !== filters.department) return false;
  if (filters.status !== "all" && fact.statusBucket !== filters.status && fact.operational !== filters.status) return false;
  if (filters.expiryBucket === "30" && !(fact.daysToExpiry >= 0 && fact.daysToExpiry <= 30 && fact.outstanding > 0)) return false;
  if (filters.expiryBucket === "60" && !(fact.daysToExpiry >= 0 && fact.daysToExpiry <= 60 && fact.outstanding > 0)) return false;
  if (filters.expiryBucket === "90" && !(fact.daysToExpiry >= 0 && fact.daysToExpiry <= 90 && fact.outstanding > 0)) return false;
  if (filters.expiryBucket === "expired" && !fact.expired) return false;
  if (filters.expiryMonth && !fact.expiry.startsWith(filters.expiryMonth)) return false;
  if (filters.party.trim()) {
    const p = filters.party.trim().toLowerCase();
    const hay = `${fact.beneficiary} ${fact.applicant} ${fact.counterparty}`.toLowerCase();
    if (!hay.includes(p)) return false;
  }
  if (filters.q.trim()) {
    const q = filters.q.trim().toLowerCase();
    const hay = `${fact.bgRef} ${fact.id} ${fact.bankName} ${fact.bankShort} ${fact.projectName} ${fact.beneficiary} ${fact.applicant} ${fact.counterparty}`.toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

function sum(facts: Fact[], pick: (f: Fact) => number): number {
  return roundRupee(facts.reduce((n, f) => n + pick(f), 0));
}

export function bankPositions(book: Book, facts: Fact[], asOf: string): BankPosition[] {
  const issued = facts.filter((f) => f.countsAsExposure && f.direction === "issued");
  const onBankLine = issued.filter((f) => f.bgType !== "surety");
  const totalExposure = sum(onBankLine, (f) => f.outstandingInr) || 1;
  return book.banks.map((bank) => {
    const overall = activeFacility(book.facilities, bank.id, "overall_nfb", asOf);
    const bg = activeFacility(book.facilities, bank.id, "bg", asOf);
    const fin = activeFacility(book.facilities, bank.id, "financial_bg", asOf);
    const perf = activeFacility(book.facilities, bank.id, "performance_bg", asOf);
    const lc = activeFacility(book.facilities, bank.id, "lc", asOf);
    const other = activeFacility(book.facilities, bank.id, "other", asOf);
    const mine = onBankLine.filter((f) => f.bankId === bank.id);
    const bgUtil = sum(mine, (f) => f.outstandingInr);
    const financialUtil = sum(
      mine.filter((f) => FINANCIAL_TYPES.has(f.bgType)),
      (f) => f.outstandingInr,
    );
    const performanceUtil = sum(
      mine.filter((f) => PERFORMANCE_TYPES.has(f.bgType)),
      (f) => f.outstandingInr,
    );
    const lcUtil = roundRupee(toInr(lc?.drawn ?? 0, lc?.currency ?? "INR", book.fx, asOf));
    const otherUtil = roundRupee(toInr(other?.drawn ?? 0, other?.currency ?? "INR", book.fx, asOf));
    const sanctioned = roundRupee(toInr((overall?.sanctioned ?? bg?.sanctioned ?? 0), overall?.currency ?? bg?.currency ?? "INR", book.fx, asOf));
    const adhoc = roundRupee(toInr(overall?.adhoc ?? 0, overall?.currency ?? "INR", book.fx, asOf));
    const capacity = sanctioned + adhoc;
    const utilized = bgUtil + lcUtil + otherUtil;
    const available = capacity - utilized;
    const utilPct = capacity > 0 ? (utilized / capacity) * 100 : 0;
    const bgLimit = roundRupee(toInr((bg?.sanctioned ?? 0) + (bg?.adhoc ?? 0), bg?.currency ?? "INR", book.fx, asOf));
    const financialLimit = roundRupee(toInr(fin?.sanctioned ?? 0, fin?.currency ?? "INR", book.fx, asOf));
    const performanceLimit = roundRupee(toInr(perf?.sanctioned ?? 0, perf?.currency ?? "INR", book.fx, asOf));
    const renewal = overall?.renewalDate ?? bg?.renewalDate ?? null;
    const sublimitBreach =
      (financialLimit > 0 && financialUtil > financialLimit) ||
      (performanceLimit > 0 && performanceUtil > performanceLimit) ||
      (bgLimit > 0 && bgUtil > bgLimit);
    const overallRoom = available;
    const bgRoom = bgLimit > 0 ? bgLimit - bgUtil : overallRoom;
    const financialRoom = financialLimit > 0 ? financialLimit - financialUtil : overallRoom;
    const performanceRoom = performanceLimit > 0 ? performanceLimit - performanceUtil : overallRoom;
    return {
      bankId: bank.id,
      name: bank.name,
      shortName: bank.shortName,
      sanctioned,
      adhoc,
      bgLimit,
      financialLimit,
      performanceLimit,
      bgUtil,
      financialUtil,
      performanceUtil,
      lcUtil,
      otherUtil,
      utilized,
      available,
      utilPct,
      bgHeadroom: Math.min(overallRoom, bgRoom),
      financialHeadroom: Math.min(overallRoom, bgRoom, financialRoom),
      performanceHeadroom: Math.min(overallRoom, bgRoom, performanceRoom),
      renewalDate: renewal,
      daysToRenewal: renewal ? daysBetween(asOf, renewal) : null,
      commissionRate: bg?.commissionRate ?? overall?.commissionRate ?? 0,
      commissionFrequency: bg?.commissionFrequency ?? "quarterly",
      commissionBasis: bg?.commissionBasis ?? "outstanding",
      marginPct: bg?.marginPct ?? overall?.marginPct ?? 0,
      validTo: overall?.validTo ?? bg?.validTo ?? null,
      breached: capacity > 0 && utilized > capacity,
      warn: utilPct >= book.settings.utilWarnPct && utilPct < book.settings.utilCriticalPct,
      critical: utilPct >= book.settings.utilCriticalPct || (capacity > 0 && utilized > capacity),
      sublimitBreach,
      bgCount: mine.length,
      filteredExposure: 0,
      concentrationPct: (bgUtil / totalExposure) * 100,
    };
  });
}

function chargeInPeriod(c: ChargeRow, start: string, end: string): boolean {
  return c.txnDate >= start && c.txnDate <= end;
}

export function projectCosts(book: Book, facts: Fact[], asOf: string, start: string, end: string): ProjectCost[] {
  const byId = new Map(facts.map((f) => [f.id, f]));
  return book.projects.map((project) => {
    const contractInr = roundRupee(toInr(project.contractValue, project.currency, book.fx, asOf));
    let issuedInr = 0;
    let receivedInr = 0;
    let annualizedInr = 0;
    let cashInr = 0;
    let fdInr = 0;
    let bgCount = 0;
    for (const g of book.guarantees) {
      const fact = byId.get(g.id);
      if (!fact || !fact.exists) continue;
      const shareRows = sharesOf(book, g).filter((s) => s.projectId === project.id);
      if (!shareRows.length) continue;
      const pct = shareRows.reduce((n, s) => n + s.sharePct, 0) / 100;
      if (fact.direction === "issued" && fact.countsAsExposure) {
        issuedInr += fact.outstandingInr * pct;
        annualizedInr += fact.annualizedInr * pct;
        cashInr += fact.cashInr * pct;
        fdInr += fact.fdInr * pct;
        bgCount += 1;
      }
      if (fact.direction === "received" && fact.inForce && fact.outstanding > 0) {
        receivedInr += fact.outstandingInr * pct;
      }
    }
    let actual = 0;
    for (const c of book.charges) {
      if (!chargeInPeriod(c, start, end)) continue;
      if (c.projectId === project.id) {
        actual += c.amountInr;
        continue;
      }
      if (!c.bgId) continue;
      const g = book.guarantees.find((x) => x.id === c.bgId);
      if (!g) continue;
      const share = sharesOf(book, g).find((s) => s.projectId === project.id);
      if (share && !c.projectId) actual += c.amountInr * (share.sharePct / 100);
    }
    issuedInr = roundRupee(issuedInr);
    const bgToContractPct = contractInr > 0 ? (issuedInr / contractInr) * 100 : 0;
    const costRatioPct = contractInr > 0 ? (roundRupee(annualizedInr) / contractInr) * 100 : 0;
    return {
      projectId: project.id,
      name: project.name,
      code: project.code,
      department: project.department,
      clientName: project.clientName,
      contractInr,
      issuedInr,
      receivedInr: roundRupee(receivedInr),
      annualizedInr: roundRupee(annualizedInr),
      actualChargesInr: roundRupee(actual),
      cashInr: roundRupee(cashInr),
      fdInr: roundRupee(fdInr),
      bgCount,
      bgToContractPct,
      costRatioPct,
      high: contractInr > 0 && bgToContractPct > book.settings.maxProjectBgRatio,
    };
  });
}

function priorityRank(p: ExceptionItem["priority"]): number {
  return { critical: 0, high: 1, medium: 2, low: 3 }[p];
}

export function buildExceptions(book: Book, facts: Fact[], banks: BankPosition[], projects: ProjectCost[], asOf: string): ExceptionItem[] {
  const notes = new Map(book.notes.map((n) => [n.id, n]));
  const items: ExceptionItem[] = [];
  const push = (item: Omit<ExceptionItem, "status" | "remarks" | "assignee">) => {
    const note = notes.get(item.id);
    items.push({
      ...item,
      status: note?.status ?? "open",
      remarks: note?.remarks ?? "",
      assignee: note?.assignee ?? item.staffName,
    });
  };
  for (const f of facts) {
    if (!f.exists || f.cancelled) continue;
    if (f.direction === "issued" && f.countsAsExposure && f.alertExpiryDays > 0 && f.daysToExpiry >= 0 && f.daysToExpiry <= f.alertExpiryDays) {
      const near = Math.max(1, Math.round(f.alertExpiryDays / 4));
      const priority = f.daysToExpiry <= near ? "critical" : f.daysToExpiry <= f.alertExpiryDays / 2 ? "high" : "medium";
      push(ex(f, priority, `Expiry within ${f.alertExpiryDays} days`, f.outstandingInr, f.expiry, `This guarantee alerts ${f.alertExpiryDays} days before expiry. The window is set on this BG alone.`));
    }
    if (f.countsAsExposure && f.alertClaimDays > 0 && f.daysToClaim >= 0 && f.daysToClaim <= f.alertClaimDays) {
      const near = Math.max(1, Math.round(f.alertClaimDays / 4));
      const priority = f.daysToClaim <= near ? "critical" : f.daysToClaim <= f.alertClaimDays / 2 ? "high" : "medium";
      push(ex(f, priority, `Claim period ending within ${f.alertClaimDays} days`, f.outstandingInr, f.claimEnd, `Claim alert is ${f.alertClaimDays} days, set on this guarantee. The claim window closing does not discharge it.`));
    }
    if (f.direction === "received" && f.inForce && f.outstanding > 0 && f.alertExpiryDays > 0 && f.daysToExpiry >= 0 && f.daysToExpiry <= f.alertExpiryDays) {
      push(ex(f, f.daysToExpiry <= Math.max(1, Math.round(f.alertExpiryDays / 4)) ? "critical" : "high", "Received BG protection expiring", f.outstandingInr, f.expiry, `Ask the vendor to renew. This BG alerts ${f.alertExpiryDays} days before expiry.`));
    }
    if (f.direction === "received" && f.coveragePct != null && f.coveragePct < 100 && f.outstanding > 0) {
      const gap = (f.requiredInr ?? 0) - f.outstandingInr;
      push(ex(f, f.coveragePct < 80 ? "critical" : "high", "Received BG below required cover", Math.max(0, gap), f.expiry, "Obtain an enhancement or document an approved waiver. Coverage is short of the contract."));
    }
    if (f.pendingRelease && f.direction === "issued") {
      const age = f.expired ? Math.abs(f.daysToExpiry) : 0;
      push(ex(f, age > 60 ? "high" : "medium", "Release still open", f.collateralInr || f.outstandingInr, f.claimEnd, "Advance the release checklist: beneficiary confirmation, original BG, bank discharge, FD lien and margin refund."));
    }
    if (f.direction === "issued" && f.alertCommissionPct != null && f.commissionRate >= f.alertCommissionPct && f.countsAsExposure) {
      push(ex(f, "high", "Commission above this BG's alert", f.annualizedInr, f.expiry, `Rate ${f.commissionRate}% is at or above the ${f.alertCommissionPct}% alert saved on this guarantee.`));
    }
    if (f.direction === "issued" && !f.staffId && f.inForce) {
      push(ex(f, "medium", "Missing responsible employee", f.outstandingInr, f.expiry, "Assign an owner so expiry and release follow-up is not orphaned."));
    }
    if (f.direction === "issued" && f.countsAsExposure && f.marginPct > 0 && f.marginMode === "none" && f.collateralInr === 0) {
      push(ex(f, "medium", "Collateral instruction incomplete", f.outstandingInr, f.expiry, "Margin is specified but no cash or FD lien is recorded."));
    }
    if (f.claimEnd < f.expiry && f.inForce) {
      push(ex(f, "high", "Date inconsistency", f.outstandingInr, f.claimEnd, "Claim period ends before contractual expiry. Correct the dates with the bank advice."));
    }
    if (f.exists && !f.cancelled && f.outstanding > 0 && f.inForce) {
      const floor = addYears(f.expiry, 1);
      if (!f.enforcementEnd) {
        push(ex(f, "high", "Enforcement period missing", f.outstandingInr, f.expiry, "Record the date the right to enforce ends. It cannot be shorter than one year after expiry."));
      } else if (f.enforcementEnd < floor) {
        push(ex(f, "high", "Enforcement period too short", f.outstandingInr, f.enforcementEnd, `The right to enforce ends ${f.enforcementEnd}, which is inside one year of expiry ${f.expiry}. Section 28 of the Contract Act does not allow a shorter extinguishment.`));
      }
      if (f.instrument === "ebg" && f.expired && f.releaseCode !== "fully_released") {
        push(ex(f, "high", "e-BG still open after expiry", f.outstandingInr, f.expiry, "NeSL does not close an electronic guarantee on the expiry date. Ask the bank to update the status before treating margin as free."));
      }
    }
  }
  const dupes = new Map<string, Fact[]>();
  for (const f of facts) {
    if (!f.exists || f.cancelled || f.direction !== "issued") continue;
    const key = `${f.bankId}|${f.beneficiary.toLowerCase()}|${f.originalAmount}|${f.expiry}`;
    const list = dupes.get(key) ?? [];
    list.push(f);
    dupes.set(key, list);
  }
  for (const group of dupes.values()) {
    if (group.length < 2) continue;
    for (const f of group) {
      push(ex(f, "high", "Possible duplicate BG", f.originalAmount, f.expiry, "Same bank, beneficiary, amount and expiry as another record. Confirm it is not a double entry."));
    }
  }
  for (const fd of book.fds) {
    const fact = facts.find((f) => f.id === fd.linkedBgId);
    const lienAlive = !fd.releasedOn || fd.releasedOn > asOf;
    if (fact && fact.closed && lienAlive && fd.status !== "released" && fd.startDate <= asOf) {
      push({
        id: `fd-lien:${fd.id}`,
        priority: "critical",
        category: "FD lien after BG closure",
        bgId: fact.id,
        bgRef: fact.bgRef,
        bankId: fd.bankId,
        bankName: fd.bankName,
        projectId: fact.projectId,
        projectName: fact.projectName,
        department: fact.department,
        bgType: fact.bgType,
        impactInr: roundRupee(toInr(fd.lienAmount, fd.currency, book.fx, asOf)),
        deadline: fd.maturityDate,
        staffName: fact.staffName || "Unassigned",
        action: "Obtain lien-removal confirmation. Closure of the BG did not release the deposit.",
      });
    }
    const days = daysBetween(asOf, fd.maturityDate);
    if (lienAlive && fd.status !== "released" && days >= 0 && days <= 90 && fd.startDate <= asOf) {
      push({
        id: `fd-maturity:${fd.id}`,
        priority: days <= 30 ? "high" : "medium",
        category: "FD approaching maturity",
        bgId: fact?.id ?? null,
        bgRef: fact?.bgRef ?? fd.fdNumber,
        bankId: fd.bankId,
        bankName: fd.bankName,
        projectId: fact?.projectId ?? null,
        projectName: fact?.projectName ?? "—",
        department: fact?.department ?? "Treasury",
        bgType: fact?.bgType ?? "other",
        impactInr: roundRupee(toInr(fd.lienAmount, fd.currency, book.fx, asOf)),
        deadline: fd.maturityDate,
        staffName: fact?.staffName || "Treasury",
        action: "Roll the deposit or substitute collateral before the liened FD matures.",
      });
    }
  }
  for (const bank of banks) {
    if (bank.critical || bank.breached) {
      push(bankEx(bank, "critical", bank.breached ? "Sanctioned limit breached" : "Utilisation at or above critical threshold", `${bank.utilPct.toFixed(1)}% of the sanctioned non-fund facility is used, including shared LC and other drawings. Do not treat residual BG headroom as available if the overall line is exhausted.`));
    } else if (bank.warn) {
      push(bankEx(bank, "high", "Utilisation above warning threshold", `Utilisation is ${bank.utilPct.toFixed(1)}%. Review pipeline BGs before committing this bank.`));
    }
    if (bank.sublimitBreach) {
      push(bankEx(bank, "high", "BG sublimit breached", "A performance, advance or overall BG sublimit is above its sanctioned cap even if the overall line still has room."));
    }
    if (bank.concentrationPct > book.settings.maxBankConcentrationPct && bank.bgUtil > 0) {
      push(bankEx(bank, "medium", "Bank concentration above policy", `${bank.shortName} holds ${bank.concentrationPct.toFixed(1)}% of issued exposure, above the ${book.settings.maxBankConcentrationPct}% policy.`));
    }
    if (bank.daysToRenewal != null && bank.daysToRenewal >= 0 && bank.daysToRenewal <= 90) {
      push(bankEx(bank, bank.daysToRenewal <= 30 ? "high" : "medium", "Bank limit renewal approaching", `Facility renewal date is within ${bank.daysToRenewal} days.`));
    }
  }
  for (const project of projects) {
    if (!project.high) continue;
    push({
      id: `project-cost:${project.projectId}`,
      priority: "medium",
      category: "High BG-to-contract ratio",
      bgId: null,
      bgRef: project.code,
      bankId: null,
      bankName: "—",
      projectId: project.projectId,
      projectName: project.name,
      department: project.department,
      bgType: "other",
      impactInr: project.issuedInr,
      deadline: asOf,
      staffName: "Finance Manager",
      action: `Issued BG cover is ${project.bgToContractPct.toFixed(1)}% of contract value, above the ${book.settings.maxProjectBgRatio}% policy.`,
    });
  }
  for (const recon of book.reconciliations) {
    if (recon.status === "matched" || recon.status === "resolved") continue;
    const fact = facts.find((f) => f.id === recon.bgId);
    push({
      id: `recon:${recon.id}`,
      priority: recon.issue === "missing_internal" || recon.issue === "amount" ? "high" : "medium",
      category: "Bank reconciliation mismatch",
      bgId: fact?.id ?? null,
      bgRef: fact?.bgRef ?? recon.externalRef,
      bankId: recon.bankId,
      bankName: recon.bankName,
      projectId: fact?.projectId ?? null,
      projectName: fact?.projectName ?? "—",
      department: fact?.department ?? "Treasury",
      bgType: fact?.bgType ?? "other",
      impactInr: Math.abs((recon.bankAmount ?? 0) - (recon.internalAmount ?? fact?.outstandingInr ?? 0)),
      deadline: recon.bankExpiry ?? asOf,
      staffName: fact?.staffName || "Treasury",
      action: recon.remarks || "Investigate the difference between the bank advice and the internal register.",
    });
  }
  const pending = book.approvals.filter((a) => a.status === "pending");
  if (pending.length) {
    push({
      id: "approvals:pending",
      priority: "medium",
      category: "Pending internal approvals",
      bgId: null,
      bgRef: `${pending.length} items`,
      bankId: null,
      bankName: "—",
      projectId: null,
      projectName: "—",
      department: "Treasury",
      bgType: "other",
      impactInr: 0,
      deadline: asOf,
      staffName: "Checker",
      action: "A maker is waiting on a checker. Switch to an authorised checker role to approve or reject. This demo role switcher is not a login.",
    });
  }
  return items.sort((a, b) => priorityRank(a.priority) - priorityRank(b.priority) || a.deadline.localeCompare(b.deadline));
}

function ex(f: Fact, priority: ExceptionItem["priority"], category: string, impact: number, deadline: string, action: string): Omit<ExceptionItem, "status" | "remarks" | "assignee"> {
  return {
    id: `${category}:${f.id}`,
    priority,
    category,
    bgId: f.id,
    bgRef: f.bgRef,
    bankId: f.bankId,
    bankName: f.bankShort,
    projectId: f.projectId,
    projectName: f.projectName,
    department: f.department,
    bgType: f.bgType,
    impactInr: roundRupee(impact),
    deadline,
    staffName: f.staffName || "Unassigned",
    action,
  };
}

function bankEx(bank: BankPosition, priority: ExceptionItem["priority"], category: string, action: string): Omit<ExceptionItem, "status" | "remarks" | "assignee"> {
  return {
    id: `${category}:${bank.bankId}`,
    priority,
    category,
    bgId: null,
    bgRef: bank.shortName,
    bankId: bank.bankId,
    bankName: bank.shortName,
    projectId: null,
    projectName: "—",
    department: "Treasury",
    bgType: "other",
    impactInr: bank.available < 0 ? Math.abs(bank.available) : bank.bgUtil,
    deadline: bank.renewalDate ?? "",
    staffName: "Treasury Head",
    action,
  };
}

export type ExpiryPoint = { key: string; label: string; amount: number; count: number; claimAmount: number };

export function expirySeries(facts: Fact[], grain: "month" | "quarter" | "fy", reporting: "issued" | "received" | "all"): ExpiryPoint[] {
  const map = new Map<string, ExpiryPoint>();
  for (const f of facts) {
    if (!f.countsAsExposure && !(reporting !== "issued" && f.direction === "received" && f.inForce && f.outstanding > 0)) continue;
    if (reporting === "issued" && f.direction !== "issued") continue;
    if (reporting === "received" && f.direction !== "received") continue;
    if (f.outstanding <= 0) continue;
    const key = grain === "month" ? monthKey(f.expiry) : grain === "quarter" ? quarterKey(f.expiry) : fyKey(f.expiry);
    const row = map.get(key) ?? { key, label: key, amount: 0, count: 0, claimAmount: 0 };
    row.amount += f.outstandingInr;
    row.count += 1;
    if (f.daysToClaim >= 0 && f.daysToClaim <= 180) row.claimAmount += f.outstandingInr;
    map.set(key, row);
  }
  return [...map.values()].sort((a, b) => a.key.localeCompare(b.key)).map((r) => ({ ...r, amount: roundRupee(r.amount), claimAmount: roundRupee(r.claimAmount) }));
}

export type Model = {
  asOf: string;
  periodStart: string;
  periodEnd: string;
  currency: string;
  fyLabel: string;
  narrowFilters: boolean;
  facts: Fact[];
  filtered: Fact[];
  exposure: Fact[];
  received: Fact[];
  reportingExposureInr: number;
  reportingExposure: number;
  countActive: number;
  momPct: number;
  yoyPct: number;
  limits: BankPosition[];
  limitTotals: { sanctioned: number; utilized: number; available: number; utilPct: number };
  expiry30: { count: number; amount: number };
  expiry60: { count: number; amount: number };
  expiry90: { count: number; amount: number };
  collateral: { cash: number; fd: number; total: number; pct: number; fdCount: number; unsecured: number };
  commission: {
    annualized: number;
    actual: number;
    ytd: number;
    monthly: { month: string; amount: number }[];
    byBank: { name: string; annualized: number; actual: number }[];
    avgRate: number;
  };
  pendingRelease: { count: number; collateral: number; fdPending: number; marginPending: number; originalPending: number };
  projects: ProjectCost[];
  exceptions: ExceptionItem[];
  openExceptions: number;
  cockpit: CockpitItem[];
  duplicateCount: number;
};

function exposureOf(book: Book, asOf: string, filters: Filters): number {
  const facts = buildFacts(book, asOf).filter((f) => matches(f, { ...filters, expiryBucket: "all", expiryMonth: "" }));
  return sum(facts.filter((f) => f.countsAsExposure), (f) => f.outstandingInr);
}

export function resolveAsOf(book: Book, filters: Filters): { asOf: string; periodStart: string; periodEnd: string; fyLabel: string } {
  const bounds = fyBounds(filters.fy);
  let asOf = filters.asOf || book.today;
  if (!filters.asOf && bounds && bounds.end < asOf) asOf = bounds.end;
  if (!filters.asOf && bounds && bounds.start > asOf) asOf = bounds.start;
  const fyLabel = bounds ? filters.fy : fyOf(asOf);
  const auto = fyBounds(fyLabel);
  const periodStart = bounds?.start ?? auto?.start ?? `${asOf.slice(0, 4)}-04-01`;
  const periodEnd = asOf < (bounds?.end ?? asOf) ? asOf : (bounds?.end ?? asOf);
  const end = periodEnd < periodStart ? periodStart : asOf;
  return { asOf, periodStart, periodEnd: end, fyLabel };
}

export function buildModel(book: Book, filters: Filters): Model {
  const { asOf, periodStart, periodEnd, fyLabel } = resolveAsOf(book, filters);
  const facts = buildFacts(book, asOf);
  const filtered = facts.filter((f) => matches(f, filters));
  const exposure = filtered.filter((f) => f.countsAsExposure);
  const received = filtered.filter((f) => f.direction === "received" && f.inForce && f.outstanding > 0 && !f.cancelled);
  const reportingExposureInr = sum(exposure, (f) => f.outstandingInr);
  const prev = exposureOf(book, addMonths(asOf, -1), filters);
  const yoyBase = exposureOf(book, addYears(asOf, -1), filters);
  const momPct = prev > 0 ? ((reportingExposureInr - prev) / prev) * 100 : 0;
  const yoyPct = yoyBase > 0 ? ((reportingExposureInr - yoyBase) / yoyBase) * 100 : 0;
  const fullFacts = facts;
  const limits = bankPositions(book, fullFacts, asOf).map((b) => ({
    ...b,
    filteredExposure: sum(exposure.filter((f) => f.bankId === b.bankId), (f) => f.outstandingInr),
  }));
  const scoped = filters.bankId === "all" ? limits : limits.filter((b) => b.bankId === filters.bankId);
  const sanctioned = sumNum(scoped.map((b) => b.sanctioned + b.adhoc));
  const utilized = sumNum(scoped.map((b) => b.utilized));
  const available = sanctioned - utilized;
  const window = (max: number, min = 0) => {
    const rows = exposure.filter((f) => f.daysToExpiry >= min && f.daysToExpiry <= max);
    return { count: rows.length, amount: sum(rows, (f) => f.outstandingInr) };
  };
  const cash = sum(exposure, (f) => f.cashInr);
  const fdIds = new Set<string>();
  let fd = 0;
  for (const f of facts) {
    if (!f.exists) continue;
    const visible = filtered.some((x) => x.id === f.id);
    if (!visible && filters.status === "all" && filters.direction !== "received") {
      /* still include orphan FD below */
    }
  }
  for (const deposit of book.fds) {
    const fact = facts.find((f) => f.id === deposit.linkedBgId);
    if (fact && !filtered.some((f) => f.id === fact.id) && filters.bankId !== "all" && deposit.bankId !== filters.bankId) continue;
    if (filters.bankId !== "all" && deposit.bankId !== filters.bankId) continue;
    if (fact && filters.projectId !== "all" && !fact.projectIds.includes(filters.projectId)) continue;
    const alive = deposit.startDate <= asOf && (!deposit.releasedOn ? deposit.status !== "released" : asOf < deposit.releasedOn);
    if (!alive) continue;
    fd += toInr(deposit.lienAmount, deposit.currency, book.fx, asOf);
    fdIds.add(deposit.id);
  }
  fd = roundRupee(fd);
  const collateralTotal = cash + fd;
  const unsecured = sum(exposure.filter((f) => f.collateralInr === 0), (f) => f.outstandingInr);
  const actualRows = book.charges.filter((c) => chargeInPeriod(c, periodStart, periodEnd) && chargeMatches(c, facts, filters));
  const actual = roundRupee(actualRows.reduce((n, c) => n + c.amountInr, 0));
  const ytdStart = fyBounds(fyOf(asOf))?.start ?? periodStart;
  const ytdRows = book.charges.filter((c) => c.txnDate >= ytdStart && c.txnDate <= asOf && chargeMatches(c, facts, filters));
  const ytd = roundRupee(ytdRows.reduce((n, c) => n + c.amountInr, 0));
  const monthMap = new Map<string, number>();
  for (const c of ytdRows) {
    const key = c.txnDate.slice(0, 7);
    monthMap.set(key, (monthMap.get(key) ?? 0) + c.amountInr);
  }
  const byBankMap = new Map<string, { name: string; annualized: number; actual: number }>();
  for (const f of exposure) {
    const row = byBankMap.get(f.bankId) ?? { name: f.bankShort, annualized: 0, actual: 0 };
    row.annualized += f.annualizedInr;
    byBankMap.set(f.bankId, row);
  }
  for (const c of actualRows) {
    const bank = book.banks.find((b) => b.id === c.bankId);
    const row = byBankMap.get(c.bankId) ?? { name: bank?.shortName ?? c.bankId, annualized: 0, actual: 0 };
    row.actual += c.amountInr;
    byBankMap.set(c.bankId, row);
  }
  const weighted = exposure.reduce((n, f) => n + f.outstandingInr * f.commissionRate, 0);
  const avgRate = reportingExposureInr > 0 ? weighted / reportingExposureInr : 0;
  const pending = filtered.filter((f) => f.direction === "issued" && f.pendingRelease);
  const projects = projectCosts(book, filtered, asOf, periodStart, periodEnd).filter((p) => {
    if (filters.projectId !== "all" && p.projectId !== filters.projectId) return false;
    if (filters.department !== "all" && p.department !== filters.department) return false;
    return true;
  });
  const exceptions = buildExceptions(book, filtered, limits, projectCosts(book, facts, asOf, periodStart, periodEnd), asOf);
  const cockpit = buildCockpit(book, facts, limits, asOf);
  const narrow = Boolean(
    filters.bankId !== "all" ||
      filters.bgType !== "all" ||
      filters.projectId !== "all" ||
      filters.department !== "all" ||
      filters.status !== "all" ||
      filters.party ||
      filters.q ||
      filters.expiryBucket !== "all" ||
      filters.expiryMonth ||
      filters.direction !== "all",
  );
  return {
    asOf,
    periodStart,
    periodEnd,
    currency: filters.currency,
    fyLabel,
    narrowFilters: narrow,
    facts,
    filtered,
    exposure,
    received,
    reportingExposureInr,
    reportingExposure: roundRupee(fromInr(reportingExposureInr, filters.currency, book.fx, asOf)),
    countActive: exposure.length,
    momPct,
    yoyPct,
    limits,
    limitTotals: {
      sanctioned: roundRupee(sanctioned),
      utilized: roundRupee(utilized),
      available: roundRupee(available),
      utilPct: sanctioned > 0 ? (utilized / sanctioned) * 100 : 0,
    },
    expiry30: window(30),
    expiry60: window(60),
    expiry90: window(90),
    collateral: {
      cash,
      fd,
      total: collateralTotal,
      pct: reportingExposureInr > 0 ? (collateralTotal / reportingExposureInr) * 100 : 0,
      fdCount: fdIds.size,
      unsecured,
    },
    commission: {
      annualized: sum(exposure, (f) => f.annualizedInr),
      actual,
      ytd,
      monthly: [...monthMap.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([month, amount]) => ({ month, amount: roundRupee(amount) })),
      byBank: [...byBankMap.values()].map((r) => ({ ...r, annualized: roundRupee(r.annualized), actual: roundRupee(r.actual) })),
      avgRate,
    },
    pendingRelease: {
      count: pending.length,
      collateral: sum(pending, (f) => f.collateralInr),
      fdPending: pending.filter((f) => f.releaseCode === "fd_lien_pending" || f.fdInr > 0).length,
      marginPending: pending.filter((f) => f.releaseCode === "margin_refund_pending" || f.cashInr > 0).length,
      originalPending: pending.filter((f) => f.releaseCode === "original_awaited").length,
    },
    projects,
    exceptions,
    openExceptions: exceptions.filter((e) => e.status !== "resolved").length,
    cockpit,
    duplicateCount: exceptions.filter((e) => e.category === "Possible duplicate BG").length,
  };
}

function sumNum(values: number[]): number {
  return values.reduce((n, v) => n + v, 0);
}

function chargeMatches(c: ChargeRow, facts: Fact[], filters: Filters): boolean {
  if (filters.bankId !== "all" && c.bankId !== filters.bankId) return false;
  if (!c.bgId) {
    if (filters.bgType !== "all" || filters.projectId !== "all" || filters.direction === "received" || filters.q || filters.party) return false;
    return true;
  }
  const fact = facts.find((f) => f.id === c.bgId);
  if (!fact) return false;
  return matches(fact, { ...filters, expiryBucket: "all", expiryMonth: "", status: "all" });
}

function buildCockpit(book: Book, facts: Fact[], limits: BankPosition[], asOf: string): CockpitItem[] {
  const items: CockpitItem[] = [];
  const renewals = facts.filter(
    (f) => f.direction === "issued" && f.countsAsExposure && f.daysToExpiry >= 0 && f.daysToExpiry <= 90,
  );
  if (renewals.length) {
    items.push({
      id: "renewals",
      kind: "Renewal decision",
      title: `${renewals.length} guarantees need a renewal decision inside 90 days`,
      detail: `${renewals.filter((f) => f.daysToExpiry <= 30).length} of them expire inside 30 days. Expiry is not the same as release.`,
      when: renewals.map((f) => f.expiry).sort()[0] ?? asOf,
      href: "/calendar",
      tone: renewals.some((f) => f.daysToExpiry <= 30) ? "warn" : "info",
    });
  }
  for (const req of book.anticipated.filter((a) => a.status === "open" && a.neededBy >= asOf)) {
    const bank = req.bankId ? limits.find((b) => b.bankId === req.bankId) : null;
    const typeRoom = !bank
      ? 0
      : req.bgType === "performance"
        ? bank.performanceHeadroom
        : req.bgType === "advance"
          ? bank.financialHeadroom
          : bank.bgHeadroom;
    const headroom = !bank || req.bgType === "surety"
      ? null
      : Math.min(bank.available, bank.bgHeadroom, typeRoom || bank.available);
    const short = headroom != null && headroom < req.amountInr;
    items.push({
      id: req.id,
      kind: "Upcoming requirement",
      title: req.purpose,
      detail: short
        ? `${bank?.shortName ?? "Bank"} does not have enough unused limit for this requirement after shared facilities.`
        : `${req.bankName || "Any bank"} · ${bgTypeLabel(req.bgType)}`,
      when: req.neededBy,
      href: "/banks",
      tone: short ? "bad" : "info",
    });
  }
  for (const fd of book.fds) {
    const days = daysBetween(asOf, fd.maturityDate);
    if (fd.status === "released" || days < 0 || days > 90) continue;
    items.push({
      id: `cockpit-${fd.id}`,
      kind: "FD maturity",
      title: `${fd.fdNumber} matures ${fd.maturityDate}`,
      detail: "Confirm whether the lien must be rolled with a new deposit before maturity.",
      when: fd.maturityDate,
      href: "/collateral",
      tone: days <= 30 ? "warn" : "info",
    });
  }
  for (const bank of limits) {
    if (bank.daysToRenewal != null && bank.daysToRenewal >= 0 && bank.daysToRenewal <= 90 && bank.renewalDate) {
      items.push({
        id: `limit-${bank.bankId}`,
        kind: "Limit renewal",
        title: `${bank.shortName} facility renewal`,
        detail: `Sanctioned line ${bank.utilPct.toFixed(1)}% utilised including shared drawings.`,
        when: bank.renewalDate,
        href: "/banks",
        tone: bank.daysToRenewal <= 30 ? "warn" : "info",
      });
    }
  }
  const pendingAmendments = book.amendments.filter((a) => a.approvalStatus === "pending");
  for (const a of pendingAmendments) {
    const g = book.guarantees.find((x) => x.id === a.bgId);
    items.push({
      id: a.id,
      kind: "Pending amendment",
      title: `${g?.bgRef ?? a.bgId} · ${a.kind.replaceAll("_", " ")}`,
      detail: "Terms stay at the last approved version until a checker approves this amendment.",
      when: a.effectiveDate,
      href: "/approvals",
      tone: "warn",
    });
  }
  const pendingApprovals = book.approvals.filter((a) => a.status === "pending");
  if (pendingApprovals.length) {
    items.push({
      id: "approvals",
      kind: "Internal approval",
      title: `${pendingApprovals.length} maker requests waiting on a checker`,
      detail: "Creation, amount, expiry, limits, collateral and closure do not apply until approved by a different role.",
      when: asOf,
      href: "/approvals",
      tone: "info",
    });
  }
  return items.sort((a, b) => a.when.localeCompare(b.when));
}

export function convertReport(amountInr: number, model: Model, book: Book): number {
  return roundRupee(fromInr(amountInr, model.currency, book.fx, model.asOf));
}
