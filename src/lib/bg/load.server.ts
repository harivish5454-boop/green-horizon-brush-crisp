import { getSql, dbSource } from "@/lib/db";
import type { Sql } from "@/lib/db";
import type {
  AmendmentRow,
  AnticipatedRow,
  ApprovalRow,
  AuditRow,
  BankRow,
  Book,
  ChargeRow,
  CounterpartyRow,
  DocumentRow,
  EventRow,
  FacilityRow,
  FdRow,
  FxRow,
  GuaranteeRow,
  MovementRow,
  NoteRow,
  ProjectRow,
  ReconRow,
  ReleaseRow,
  Settings,
  StaffRow,
} from "./types";

function num(v: unknown): number {
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  if (typeof v === "string" && v.trim()) {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

function presentNum(v: unknown): number | null {
  if (v == null || v === "") return null;
  return num(v);
}

function str(v: unknown): string {
  if (v == null) return "";
  if (v instanceof Date) return v.toISOString();
  return String(v);
}

function day(v: unknown): string {
  return str(v).slice(0, 10);
}

function maybe(v: unknown): string | null {
  if (v == null || v === "") return null;
  return day(v);
}

function bool(v: unknown): boolean {
  return v === true || v === "t" || v === "true" || v === 1;
}

export async function loadBook(): Promise<Book> {
  const sql = await getSql();
  const settingsRows = await sql<Record<string, unknown>>`select * from app_settings where id = 1`;
  const s = settingsRows[0];
  if (!s) throw new Error("Treasury settings are not initialised.");
  const settings: Settings = {
    companyName: str(s.company_name),
    utilWarnPct: num(s.util_warn_pct),
    utilCriticalPct: num(s.util_critical_pct),
    maxBankConcentrationPct: num(s.max_bank_concentration_pct),
    maxProjectBgRatio: num(s.max_project_bg_ratio),
    maxCollateralPct: num(s.max_collateral_pct),
    highCommissionPct: num(s.high_commission_pct),
    maxBgTypePct: num(s.max_bg_type_pct),
    reminderDays: str(s.reminder_days)
      .split(",")
      .map((n) => Number(n.trim()))
      .filter((n) => Number.isFinite(n)),
  };
  const [fx, banks, projects, staff, counterparties, guarantees, amendments, movements, facilities, fds, charges, allocations, releases, events, approvals, reconciliations, notes, anticipated, documents, audit] =
    await Promise.all([
      sql<Record<string, unknown>>`select currency, rate_inr, as_of from fx_rates order by currency, as_of`,
      sql<Record<string, unknown>>`select * from banks order by name`,
      sql<Record<string, unknown>>`select * from projects order by name`,
      sql<Record<string, unknown>>`select * from staff order by display_name`,
      sql<Record<string, unknown>>`select * from counterparties order by name`,
      sql<Record<string, unknown>>`select g.*, c.name as counterparty_name, b.name as bank_name, b.short_name as bank_short, p.name as project_name, st.display_name as staff_name
        from guarantees g
        join banks b on b.id = g.bank_id
        left join counterparties c on c.id = g.counterparty_id
        left join projects p on p.id = g.project_id
        left join staff st on st.id = g.staff_id
        order by g.issue_date desc, g.bg_ref`,
      sql<Record<string, unknown>>`select * from amendments order by effective_date, id`,
      sql<Record<string, unknown>>`select * from bg_movements order by txn_date, id`,
      sql<Record<string, unknown>>`select * from bank_facilities order by bank_id, facility, valid_from`,
      sql<Record<string, unknown>>`select f.*, b.name as bank_name from fixed_deposits f join banks b on b.id = f.bank_id order by f.maturity_date`,
      sql<Record<string, unknown>>`select * from commission_txns order by txn_date`,
      sql<Record<string, unknown>>`select * from bg_allocations`,
      sql<Record<string, unknown>>`select * from release_cases`,
      sql<Record<string, unknown>>`select * from bg_events order by event_date, id`,
      sql<Record<string, unknown>>`select * from approvals order by created_at desc`,
      sql<Record<string, unknown>>`select r.*, coalesce(b.short_name, '') as bank_name from reconciliations r left join banks b on b.id = r.bank_id order by r.id`,
      sql<Record<string, unknown>>`select * from exception_notes`,
      sql<Record<string, unknown>>`select a.*, coalesce(p.name, '') as project_name, coalesce(b.short_name, '') as bank_name
        from anticipated_bgs a
        left join projects p on p.id = a.project_id
        left join banks b on b.id = a.bank_id
        order by a.needed_by`,
      sql<Record<string, unknown>>`select id, bg_id, doc_type, title, file_name, notes, uploaded_at, (content_b64 is not null) as has_file from bg_documents order by uploaded_at desc`,
      sql<Record<string, unknown>>`select * from audit_logs order by at desc limit 80`,
    ]);

  const bankName = new Map(banks.map((b) => [str(b.id), str(b.short_name)]));
  const projectName = new Map(projects.map((p) => [str(p.id), str(p.name)]));

  const book: Book = {
    today: new Date().toISOString().slice(0, 10),
    refreshedAt: new Date().toISOString(),
    dbSource,
    settings,
    fx: fx.map((r) => ({ currency: str(r.currency), rateInr: num(r.rate_inr), asOf: day(r.as_of) })) as FxRow[],
    banks: banks.map((r) => ({ id: str(r.id), name: str(r.name), shortName: str(r.short_name), branch: str(r.branch) })) as BankRow[],
    projects: projects.map((r) => ({
      id: str(r.id),
      name: str(r.name),
      code: str(r.code),
      department: str(r.department),
      contractValue: num(r.contract_value),
      currency: str(r.currency),
      clientName: str(r.client_name),
    })) as ProjectRow[],
    staff: staff.map((r) => ({
      id: str(r.id),
      name: str(r.display_name),
      roleKey: str(r.role_key) as StaffRow["roleKey"],
      department: str(r.department),
    })),
    counterparties: counterparties.map((r) => ({ id: str(r.id), name: str(r.name), kind: str(r.kind) })) as CounterpartyRow[],
    guarantees: guarantees.map((r) => ({
      id: str(r.id),
      bgRef: str(r.bg_ref),
      direction: str(r.direction) === "received" ? "received" : "issued",
      beneficiaryName: str(r.beneficiary_name),
      applicantName: str(r.applicant_name),
      counterpartyId: r.counterparty_id ? str(r.counterparty_id) : null,
      counterpartyName: str(r.counterparty_name),
      bankId: str(r.bank_id),
      bankName: str(r.bank_name),
      bankShort: str(r.bank_short),
      branch: str(r.branch),
      bgType: str(r.bg_type),
      purpose: str(r.purpose),
      projectId: r.project_id ? str(r.project_id) : null,
      projectName: str(r.project_name || "Unallocated"),
      department: str(r.department),
      originalAmount: num(r.original_amount),
      currency: str(r.currency),
      issueDate: day(r.issue_date),
      effectiveDate: day(r.effective_date),
      originalExpiry: day(r.original_expiry),
      originalClaimEnd: day(r.original_claim_end),
      enforcementEnd: r.enforcement_end ? day(r.enforcement_end) : "",
      instrument: str(r.instrument) === "ebg" ? "ebg" : "paper",
      inForce: bool(r.in_force),
      disputeSince: maybe(r.dispute_since),
      renewalStatus: str(r.renewal_status),
      originalDocStatus: str(r.original_doc_status),
      marginMode: str(r.margin_mode),
      cashMarginAmount: num(r.cash_margin_amount),
      marginPct: num(r.margin_pct),
      commissionRate: r.commission_rate == null ? null : num(r.commission_rate),
      commissionFrequency: r.commission_frequency ? str(r.commission_frequency) : null,
      commissionBasis: r.commission_basis ? str(r.commission_basis) : null,
      staffId: r.staff_id ? str(r.staff_id) : null,
      staffName: str(r.staff_name),
      remarks: str(r.remarks),
      alertExpiryDays: Math.max(0, Math.round(presentNum(r.alert_expiry_days) ?? 30)),
      alertClaimDays: Math.max(0, Math.round(presentNum(r.alert_claim_days) ?? 30)),
      alertCommissionPct: r.alert_commission_pct == null || r.alert_commission_pct === "" ? null : num(r.alert_commission_pct),
      requiredAmount: r.required_amount == null ? null : num(r.required_amount),
      contractValue: r.contract_value == null ? null : num(r.contract_value),
      advanceAmount: num(r.advance_amount),
      advanceRecovered: num(r.advance_recovered),
      isDemo: bool(r.is_demo),
      createdOn: day(r.created_on),
    })) as GuaranteeRow[],
    amendments: amendments.map((r) => ({
      id: str(r.id),
      bgId: str(r.bg_id),
      amendmentRef: str(r.amendment_ref),
      kind: str(r.kind),
      amendmentDate: day(r.amendment_date),
      effectiveDate: day(r.effective_date),
      amountDelta: num(r.amount_delta),
      newExpiry: maybe(r.new_expiry),
      newClaimEnd: maybe(r.new_claim_end),
      newBeneficiary: r.new_beneficiary ? str(r.new_beneficiary) : null,
      newPurpose: r.new_purpose ? str(r.new_purpose) : null,
      newContractRef: r.new_contract_ref ? str(r.new_contract_ref) : null,
      approvalStatus: str(r.approval_status),
      makerName: str(r.maker_name),
      checkerName: str(r.checker_name),
      notes: str(r.notes),
    })) as AmendmentRow[],
    movements: movements.map((r) => ({
      id: str(r.id),
      bgId: str(r.bg_id),
      txnDate: day(r.txn_date),
      kind: str(r.kind),
      amount: num(r.amount),
      approvalStatus: str(r.approval_status),
      notes: str(r.notes),
      makerName: str(r.maker_name),
      checkerName: str(r.checker_name),
    })) as MovementRow[],
    facilities: facilities.map((r) => ({
      id: str(r.id),
      bankId: str(r.bank_id),
      facility: str(r.facility),
      sanctioned: num(r.sanctioned),
      adhoc: num(r.adhoc),
      drawn: num(r.drawn),
      currency: str(r.currency),
      validFrom: day(r.valid_from),
      validTo: day(r.valid_to),
      renewalDate: maybe(r.renewal_date),
      marginPct: num(r.margin_pct),
      commissionRate: num(r.commission_rate),
      commissionFrequency: str(r.commission_frequency),
      commissionBasis: str(r.commission_basis),
      minCommission: num(r.min_commission),
      supersededOn: maybe(r.superseded_on),
      notes: str(r.notes),
    })) as FacilityRow[],
    fds: fds.map((r) => ({
      id: str(r.id),
      fdNumber: str(r.fd_number),
      bankId: str(r.bank_id),
      bankName: str(r.bank_name),
      principal: num(r.principal),
      rate: num(r.rate),
      startDate: day(r.start_date),
      maturityDate: day(r.maturity_date),
      lienAmount: num(r.lien_amount),
      linkedBgId: r.linked_bg_id ? str(r.linked_bg_id) : null,
      status: str(r.status),
      releaseRequestedOn: maybe(r.release_requested_on),
      releasedOn: maybe(r.released_on),
      currency: str(r.currency),
    })) as FdRow[],
    charges: charges.map((r) => ({
      id: str(r.id),
      bgId: r.bg_id ? str(r.bg_id) : null,
      bankId: str(r.bank_id),
      projectId: r.project_id ? str(r.project_id) : null,
      txnDate: day(r.txn_date),
      kind: str(r.kind),
      amountInr: num(r.amount_inr),
      notes: str(r.notes),
    })) as ChargeRow[],
    allocations: allocations.map((r) => ({ bgId: str(r.bg_id), projectId: str(r.project_id), sharePct: num(r.share_pct) })),
    releases: releases.map((r) => ({
      bgId: str(r.bg_id),
      status: str(r.status),
      beneficiaryConfirmation: str(r.beneficiary_confirmation),
      originalReturnStatus: str(r.original_return_status),
      dischargeRequestedOn: maybe(r.discharge_requested_on),
      bankConfirmation: str(r.bank_confirmation),
      fdLienStatus: str(r.fd_lien_status),
      marginRefundStatus: str(r.margin_refund_status),
      actualReleaseDate: maybe(r.actual_release_date),
      staffName: str(r.staff_name),
      remarks: str(r.remarks),
    })) as ReleaseRow[],
    events: events.map((r) => ({
      id: str(r.id),
      bgId: str(r.bg_id),
      eventDate: day(r.event_date),
      kind: str(r.kind),
      amount: r.amount == null ? null : num(r.amount),
      title: str(r.title),
      detail: str(r.detail),
    })) as EventRow[],
    approvals: approvals.map((r) => ({
      id: str(r.id),
      entityType: str(r.entity_type),
      entityId: str(r.entity_id),
      action: str(r.action),
      status: str(r.status),
      makerRole: str(r.maker_role),
      makerName: str(r.maker_name),
      checkerRole: r.checker_role ? str(r.checker_role) : null,
      checkerName: r.checker_name ? str(r.checker_name) : null,
      beforeJson: str(r.before_json),
      afterJson: str(r.after_json),
      remarks: str(r.remarks),
      createdAt: str(r.created_at),
      decidedAt: r.decided_at ? str(r.decided_at) : null,
    })) as ApprovalRow[],
    reconciliations: reconciliations.map((r) => ({
      id: str(r.id),
      bgId: r.bg_id ? str(r.bg_id) : null,
      bankId: r.bank_id ? str(r.bank_id) : null,
      bankName: str(r.bank_name) || bankName.get(str(r.bank_id)) || "",
      source: str(r.source),
      externalRef: str(r.external_ref),
      status: str(r.status),
      issue: str(r.issue),
      bankAmount: r.bank_amount == null ? null : num(r.bank_amount),
      bankExpiry: maybe(r.bank_expiry),
      internalAmount: r.internal_amount == null ? null : num(r.internal_amount),
      remarks: str(r.remarks),
      resolution: str(r.resolution),
    })) as ReconRow[],
    notes: notes.map((r) => ({
      id: str(r.id),
      status: str(r.status),
      remarks: str(r.remarks),
      assignee: str(r.assignee),
    })) as NoteRow[],
    anticipated: anticipated.map((r) => ({
      id: str(r.id),
      projectId: r.project_id ? str(r.project_id) : null,
      projectName: str(r.project_name) || projectName.get(str(r.project_id)) || "",
      bankId: r.bank_id ? str(r.bank_id) : null,
      bankName: str(r.bank_name),
      bgType: str(r.bg_type),
      amountInr: num(r.amount_inr),
      neededBy: day(r.needed_by),
      purpose: str(r.purpose),
      status: str(r.status),
    })) as AnticipatedRow[],
    documents: documents.map((r) => ({
      id: str(r.id),
      bgId: str(r.bg_id),
      docType: str(r.doc_type),
      title: str(r.title),
      fileName: str(r.file_name),
      notes: str(r.notes),
      uploadedAt: str(r.uploaded_at),
      hasFile: bool(r.has_file),
    })) as DocumentRow[],
    audit: audit.map((r) => ({
      id: str(r.id),
      at: str(r.at),
      actorRole: str(r.actor_role),
      actorName: str(r.actor_name),
      action: str(r.action),
      entityType: str(r.entity_type),
      entityId: str(r.entity_id),
      detail: str(r.detail),
    })) as AuditRow[],
  };
  return book;
}

export async function audit(
  sql: Sql,
  actorRole: string,
  actorName: string,
  action: string,
  entityType: string,
  entityId: string,
  detail: string,
) {
  const id = `au-${crypto.randomUUID()}`;
  await sql.query(
    `insert into audit_logs (id, actor_role, actor_name, action, entity_type, entity_id, detail) values ($1,$2,$3,$4,$5,$6,$7)`,
    [id, actorRole, actorName, action, entityType, entityId, detail],
  );
}
