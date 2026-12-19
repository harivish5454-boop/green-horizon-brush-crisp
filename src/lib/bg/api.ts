import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { addYears } from "./dates";
import { buildFacts } from "./engine";
import { can, canApprove } from "./permissions";
import { firstError, validateAmendment, validateGuarantee } from "./rules";
import type { Role } from "./types";

/** Loaded only inside server-fn handlers so the client bundle never imports server modules. */
async function services() {
  const { getSql } = await import("@/lib/db");
  const { audit, loadBook } = await import("./load.server");
  return { getSql, audit, loadBook };
}

const RoleSchema = z.enum(["cfo", "treasury_head", "finance_manager", "operations", "viewer"]);

const Actor = z.object({
  role: RoleSchema,
  name: z.string().trim().min(2).max(80),
});

const DateStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const BgInput = z.object({
  actor: Actor,
  bgRef: z.string().trim().min(3).max(60),
  direction: z.enum(["issued", "received"]),
  beneficiaryName: z.string().trim().min(2).max(160),
  applicantName: z.string().trim().min(2).max(160),
  bankId: z.string().trim().min(1).max(40),
  branch: z.string().trim().max(120).optional().default(""),
  bgType: z.enum(["performance", "bid", "advance", "surety"]),
  purpose: z.string().trim().min(3).max(400),
  projectId: z.string().trim().max(40).optional().default(""),
  department: z.string().trim().min(2).max(80),
  originalAmount: z.number().positive().max(1e13),
  currency: z.literal("INR"),
  issueDate: DateStr,
  effectiveDate: DateStr,
  expiry: DateStr,
  claimEnd: DateStr,
  enforcementEnd: DateStr,
  instrument: z.enum(["paper", "ebg"]).default("paper"),
  marginPct: z.number().min(0).max(100),
  marginMode: z.enum(["none", "cash", "fd", "mixed"]),
  cashMarginAmount: z.number().min(0).max(1e13),
  commissionRate: z.number().min(0).max(20).nullable(),
  staffId: z.string().max(40).optional().default(""),
  remarks: z.string().max(800).optional().default(""),
  requiredAmount: z.number().min(0).max(1e13).nullable(),
  allowDuplicate: z.boolean().optional().default(false),
});

export type MutationResult = { ok: true; message: string } | { ok: false; error: string };

function fail(error: string): MutationResult {
  return { ok: false, error };
}

function id(prefix: string) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

export const getBook = createServerFn({ method: "GET" }).handler(async () => {
  const { loadBook } = await services();
  return loadBook();
});

export const getDocumentFile = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ id: z.string().min(1).max(80) }).parse(input))
  .handler(async ({ data }) => {
    const { getSql, audit, loadBook } = await services();
    const sql = await getSql();
    const rows = await sql.query<{ title: string; file_name: string; content_b64: string | null; notes: string }>(
      "select title, file_name, content_b64, notes from bg_documents where id = $1",
      [data.id],
    );
    const row = rows[0];
    if (!row) return { ok: false as const, error: "Document not found." };
    return { ok: true as const, title: row.title, fileName: row.file_name, contentB64: row.content_b64, notes: row.notes };
  });

export const createGuarantee = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => BgInput.parse(input))
  .handler(async ({ data }): Promise<MutationResult> => {
    const { getSql, audit, loadBook } = await services();
    if (!can(data.actor.role, "create")) return fail("This role cannot create guarantees.");
    const sql = await getSql();
    const taken = await sql.query<{ bg_ref: string; bank_id: string; beneficiary_name: string; original_amount: string | number; original_expiry: string }>(
      "select bg_ref, bank_id, beneficiary_name, original_amount, original_expiry from guarantees",
    );
    const issues = validateGuarantee(data, {
      scope: "guarantee",
      strict: true,
      takenRefs: taken.map((row) => row.bg_ref),
      peers: taken.map((row) => ({
        bgRef: row.bg_ref,
        bankId: row.bank_id,
        beneficiaryName: row.beneficiary_name,
        originalAmount: Number(row.original_amount),
        expiry: String(row.original_expiry).slice(0, 10),
      })),
    });
    const error = firstError(issues);
    if (error) return fail(error);
    const duplicate = issues.find((issue) => issue.level === "warn" && issue.message.startsWith("Possible duplicate"));
    if (duplicate && !data.allowDuplicate) {
      return fail(`${duplicate.message} Confirm to save it anyway, still subject to checker approval.`);
    }
    const bank = await sql.query("select id, branch from banks where id = $1", [data.bankId]);
    if (!bank.length) return fail("Unknown bank.");
    if (data.projectId) {
      const project = await sql.query("select id from projects where id = $1", [data.projectId]);
      if (!project.length) return fail("Unknown project.");
    }
    const bgId = id("bg");
    const apId = id("ap");
    const today = new Date().toISOString().slice(0, 10);
    await sql.query(
      `insert into guarantees (
        id, bg_ref, direction, beneficiary_name, applicant_name, counterparty_id, bank_id, branch,
        bg_type, purpose, project_id, department, original_amount, currency, issue_date, effective_date,
        original_expiry, original_claim_end, enforcement_end, instrument, in_force, renewal_status, original_doc_status, margin_mode,
        cash_margin_amount, margin_pct, commission_rate, staff_id, remarks, required_amount, is_demo, created_on
      ) values (
        $1,$2,$3,$4,$5,null,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,false,'not_due','not_lodged',$20,$21,$22,$23,$24,$25,$26,false,$27
      )`,
      [
        bgId,
        data.bgRef,
        data.direction,
        data.beneficiaryName,
        data.applicantName,
        data.bankId,
        data.branch || (bank[0] as { branch: string }).branch,
        data.bgType,
        data.purpose,
        data.projectId || null,
        data.department,
        data.originalAmount,
        data.currency,
        data.issueDate,
        data.effectiveDate,
        data.expiry,
        data.claimEnd,
        data.enforcementEnd,
        data.instrument,
        data.marginMode,
        data.cashMarginAmount,
        data.marginPct,
        data.commissionRate,
        data.staffId || null,
        data.remarks,
        data.direction === "received" ? data.requiredAmount : null,
        today,
      ],
    );
    await sql.query(
      `insert into approvals (id, entity_type, entity_id, action, status, maker_role, maker_name, before_json, after_json, remarks)
       values ($1,'guarantee',$2,'create','pending',$3,$4,'', $5, $6)`,
      [apId, bgId, data.actor.role, data.actor.name, JSON.stringify({ bgRef: data.bgRef, amount: data.originalAmount, currency: data.currency }), "Created from the register. Exposure starts only after checker approval."],
    );
    await audit(sql, data.actor.role, data.actor.name, "create_guarantee", "guarantee", bgId, data.bgRef);
    return { ok: true, message: "Saved as a pending guarantee. A different checker must approve it before it enters exposure." };
  });

const RemarkInput = z.object({
  actor: Actor,
  bgId: z.string().min(1).max(80),
  remarks: z.string().max(800),
  renewalStatus: z.string().max(40),
  docStatus: z.string().max(40),
});

export const saveRemark = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => RemarkInput.parse(input))
  .handler(async ({ data }): Promise<MutationResult> => {
    const { getSql, audit, loadBook } = await services();
    if (!can(data.actor.role, "remark")) return fail("This role cannot update operational notes.");
    const sql = await getSql();
    await sql.query(
      `update guarantees set remarks = $2, renewal_status = $3, original_doc_status = $4 where id = $1`,
      [data.bgId, data.remarks, data.renewalStatus, data.docStatus],
    );
    await audit(sql, data.actor.role, data.actor.name, "update_remarks", "guarantee", data.bgId, "Operational notes updated.");
    return { ok: true, message: "Notes saved." };
  });

const AmendmentInput = z.object({
  actor: Actor,
  bgId: z.string().min(1).max(80),
  amendmentRef: z.string().trim().min(2).max(60),
  kind: z.enum(["amount_enhancement", "amount_reduction", "expiry_extension", "claim_extension", "beneficiary", "contract", "other"]),
  amendmentDate: DateStr,
  effectiveDate: DateStr,
  amountDelta: z.number().min(-1e13).max(1e13),
  newExpiry: z.string().max(10).optional().default(""),
  newClaimEnd: z.string().max(10).optional().default(""),
  newBeneficiary: z.string().max(160).optional().default(""),
  notes: z.string().max(400).optional().default(""),
});

export const submitAmendment = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => AmendmentInput.parse(input))
  .handler(async ({ data }): Promise<MutationResult> => {
    const { getSql, audit, loadBook } = await services();
    if (!can(data.actor.role, "amend")) return fail("This role cannot submit amendments.");
    const invalid = firstError(validateAmendment(data));
    if (invalid) return fail(invalid);
    const sql = await getSql();
    const amId = id("am");
    await sql.query(
      `insert into amendments (id, bg_id, amendment_ref, kind, amendment_date, effective_date, amount_delta, new_expiry, new_claim_end, new_beneficiary, approval_status, maker_name, notes)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'pending',$11,$12)`,
      [
        amId,
        data.bgId,
        data.amendmentRef,
        data.kind,
        data.amendmentDate,
        data.effectiveDate,
        data.amountDelta,
        data.newExpiry || null,
        data.newClaimEnd || null,
        data.newBeneficiary || null,
        data.actor.name,
        data.notes,
      ],
    );
    await sql.query(
      `insert into approvals (id, entity_type, entity_id, action, status, maker_role, maker_name, before_json, after_json, remarks)
       values ($1,'amendment',$2,$3,'pending',$4,$5,'', $6, $7)`,
      [id("ap"), amId, data.kind, data.actor.role, data.actor.name, JSON.stringify({ amountDelta: data.amountDelta, expiry: data.newExpiry, claim: data.newClaimEnd }), data.notes],
    );
    await audit(sql, data.actor.role, data.actor.name, "submit_amendment", "amendment", amId, data.amendmentRef);
    return { ok: true, message: "Amendment is pending. Current reports keep the last approved terms." };
  });

const MovementInput = z.object({
  actor: Actor,
  bgId: z.string().min(1).max(80),
  txnDate: DateStr,
  kind: z.enum(["invocation", "partial_invocation", "partial_release", "full_release", "cancellation"]),
  amount: z.number().positive().max(1e13),
  notes: z.string().max(400).optional().default(""),
});

export const submitMovement = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => MovementInput.parse(input))
  .handler(async ({ data }): Promise<MutationResult> => {
    const { getSql, audit, loadBook } = await services();
    if (!can(data.actor.role, "amend") && !can(data.actor.role, "release")) return fail("This role cannot submit invocation or release amounts.");
    const sql = await getSql();
    const mvId = id("mv");
    await sql.query(
      `insert into bg_movements (id, bg_id, txn_date, kind, amount, approval_status, notes, maker_name)
       values ($1,$2,$3,$4,$5,'pending',$6,$7)`,
      [mvId, data.bgId, data.txnDate, data.kind, data.amount, data.notes, data.actor.name],
    );
    await sql.query(
      `insert into approvals (id, entity_type, entity_id, action, status, maker_role, maker_name, before_json, after_json, remarks)
       values ($1,'movement',$2,$3,'pending',$4,$5,'', $6, $7)`,
      [id("ap"), mvId, data.kind, data.actor.role, data.actor.name, JSON.stringify({ amount: data.amount, date: data.txnDate }), data.notes],
    );
    await audit(sql, data.actor.role, data.actor.name, "submit_movement", "movement", mvId, data.kind);
    return { ok: true, message: "Amount change is pending checker approval. Original face value will not be overwritten." };
  });

const ReleaseInput = z.object({
  actor: Actor,
  bgId: z.string().min(1).max(80),
  status: z.enum([
    "active",
    "expired_claim_pending",
    "claim_completed_confirmation",
    "release_requested",
    "original_awaited",
    "bank_processing",
    "fd_lien_pending",
    "margin_refund_pending",
    "fully_released",
    "invoked_disputed",
  ]),
  beneficiaryConfirmation: z.string().max(40),
  originalReturnStatus: z.string().max(40),
  bankConfirmation: z.string().max(40),
  fdLienStatus: z.string().max(40),
  marginRefundStatus: z.string().max(40),
  remarks: z.string().max(600),
  dischargeRequestedOn: z.string().max(10).optional().default(""),
});

export const saveRelease = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => ReleaseInput.parse(input))
  .handler(async ({ data }): Promise<MutationResult> => {
    const { getSql, audit, loadBook } = await services();
    if (!can(data.actor.role, "release")) return fail("This role cannot update the release tracker.");
    const sql = await getSql();
    if (data.status === "fully_released") {
      await sql.query(
        `insert into approvals (id, entity_type, entity_id, action, status, maker_role, maker_name, before_json, after_json, remarks)
         values ($1,'release',$2,'closure','pending',$3,$4,'', $5, $6)`,
        [id("ap"), data.bgId, data.actor.role, data.actor.name, JSON.stringify({ status: "fully_released" }), data.remarks],
      );
      await audit(sql, data.actor.role, data.actor.name, "request_closure", "release", data.bgId, data.remarks);
      return { ok: true, message: "Closure requested. The guarantee stays open until a different checker approves." };
    }
    await sql.query(
      `insert into release_cases (bg_id, status, beneficiary_confirmation, original_return_status, discharge_requested_on, bank_confirmation, fd_lien_status, margin_refund_status, staff_name, remarks)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       on conflict (bg_id) do update set
         status = excluded.status,
         beneficiary_confirmation = excluded.beneficiary_confirmation,
         original_return_status = excluded.original_return_status,
         discharge_requested_on = excluded.discharge_requested_on,
         bank_confirmation = excluded.bank_confirmation,
         fd_lien_status = excluded.fd_lien_status,
         margin_refund_status = excluded.margin_refund_status,
         staff_name = excluded.staff_name,
         remarks = excluded.remarks`,
      [
        data.bgId,
        data.status,
        data.beneficiaryConfirmation,
        data.originalReturnStatus,
        data.dischargeRequestedOn || new Date().toISOString().slice(0, 10),
        data.bankConfirmation,
        data.fdLienStatus,
        data.marginRefundStatus,
        data.actor.name,
        data.remarks,
      ],
    );
    await audit(sql, data.actor.role, data.actor.name, "update_release", "release", data.bgId, data.status);
    return { ok: true, message: "Release tracker updated. This does not by itself reduce exposure." };
  });

const FdInput = z.object({
  actor: Actor,
  fdId: z.string().min(1).max(80),
  action: z.enum(["request", "release"]),
  notes: z.string().max(400).optional().default(""),
});

export const updateFd = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => FdInput.parse(input))
  .handler(async ({ data }): Promise<MutationResult> => {
    const { getSql, audit, loadBook } = await services();
    if (data.action === "request" && !can(data.actor.role, "release")) return fail("This role cannot request lien removal.");
    if (data.action === "release" && !can(data.actor.role, "limits") && !can(data.actor.role, "approve")) {
      return fail("Marking collateral released needs a limit manager, and still goes through a checker.");
    }
    const sql = await getSql();
    if (data.action === "request") {
      await sql.query(
        `update fixed_deposits set status = 'lien_removal_pending', release_requested_on = coalesce(release_requested_on, $2) where id = $1 and status <> 'released'`,
        [data.fdId, new Date().toISOString().slice(0, 10)],
      );
      await audit(sql, data.actor.role, data.actor.name, "request_fd_lien", "fd", data.fdId, data.notes);
      return { ok: true, message: "Lien removal requested. The deposit still counts as blocked collateral." };
    }
    await sql.query(
      `insert into approvals (id, entity_type, entity_id, action, status, maker_role, maker_name, before_json, after_json, remarks)
       values ($1,'collateral',$2,'fd_release','pending',$3,$4,'', '{"status":"released"}', $5)`,
      [id("ap"), data.fdId, data.actor.role, data.actor.name, data.notes],
    );
    return { ok: true, message: "FD release is pending a checker. It is still blocked until approved." };
  });

const DecisionInput = z.object({
  actor: Actor,
  approvalId: z.string().min(1).max(80),
  decision: z.enum(["approved", "rejected"]),
  remarks: z.string().max(400).optional().default(""),
});

export const decideApproval = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => DecisionInput.parse(input))
  .handler(async ({ data }): Promise<MutationResult> => {
    const { getSql, audit, loadBook } = await services();
    if (!canApprove(data.actor.role as Role, "nobody")) return fail("This role cannot approve.");
    const sql = await getSql();
    const rows = await sql.query<Record<string, unknown>>(
      "select * from approvals where id = $1 and status = 'pending'",
      [data.approvalId],
    );
    const row = rows[0];
    if (!row) return fail("That request is no longer pending.");
    const makerRole = String(row.maker_role);
    if (!canApprove(data.actor.role, makerRole)) {
      return fail("A checker must be a CFO or Treasury Head, and cannot approve their own request. Switch role to the other approver.");
    }
    const entityType = String(row.entity_type);
    const entityId = String(row.entity_id);
    const today = new Date().toISOString().slice(0, 10);
    if (data.decision === "rejected") {
      if (entityType === "guarantee") {
        await sql.query(
          `insert into bg_movements (id, bg_id, txn_date, kind, amount, approval_status, notes, maker_name, checker_name)
           values ($1,$2,$3,'cancellation',0,'approved',$4,$5,$6)`,
          [id("mv"), entityId, today, data.remarks || "Creation rejected", String(row.maker_name), data.actor.name],
        );
      }
      if (entityType === "amendment") {
        await sql.query(`update amendments set approval_status = 'rejected', checker_name = $2 where id = $1`, [entityId, data.actor.name]);
      }
      if (entityType === "movement") {
        await sql.query(`update bg_movements set approval_status = 'rejected', checker_name = $2 where id = $1`, [entityId, data.actor.name]);
      }
      await sql.query(
        `update approvals set status = 'rejected', checker_role = $2, checker_name = $3, remarks = $4, decided_at = now() where id = $1`,
        [data.approvalId, data.actor.role, data.actor.name, data.remarks],
      );
      await audit(sql, data.actor.role, data.actor.name, "reject", entityType, entityId, data.remarks);
      return { ok: true, message: "Rejected. No financial terms were changed." };
    }
    if (entityType === "guarantee") {
      await sql.query(`update guarantees set in_force = true where id = $1`, [entityId]);
    } else if (entityType === "amendment") {
      await sql.query(
        `update amendments set approval_status = 'approved', checker_name = $2 where id = $1`,
        [entityId, data.actor.name],
      );
      const amended = await sql.query<{ bg_id: string; new_expiry: string | null }>(
        "select bg_id, new_expiry from amendments where id = $1",
        [entityId],
      );
      const extended = amended[0]?.new_expiry ? String(amended[0].new_expiry).slice(0, 10) : "";
      if (extended && /^\d{4}-\d{2}-\d{2}$/.test(extended)) {
        await sql.query(
          `update guarantees
           set enforcement_end = greatest(coalesce(enforcement_end, $2::date), $2::date)
           where id = $1`,
          [amended[0].bg_id, addYears(extended, 1)],
        );
      }
    } else if (entityType === "movement") {
      await sql.query(
        `update bg_movements set approval_status = 'approved', checker_name = $2 where id = $1`,
        [entityId, data.actor.name],
      );
    } else if (entityType === "release") {
      const book = await loadBook();
      const fact = buildFacts(book, book.today).find((f) => f.id === entityId);
      const amount = fact?.outstanding ?? 0;
      if (amount > 0) {
        await sql.query(
          `insert into bg_movements (id, bg_id, txn_date, kind, amount, approval_status, notes, maker_name, checker_name)
           values ($1,$2,$3,'full_release',$4,'approved',$5,$6,$7)`,
          [id("mv"), entityId, today, amount, "Closure approval", String(row.maker_name), data.actor.name],
        );
      }
      await sql.query(
        `insert into release_cases (bg_id, status, beneficiary_confirmation, original_return_status, bank_confirmation, fd_lien_status, margin_refund_status, actual_release_date, staff_name, remarks, discharge_requested_on)
         values ($1,'fully_released','received','returned','received','pending','pending',$2,$3,$4,$2)
         on conflict (bg_id) do update set status = 'fully_released', actual_release_date = $2, bank_confirmation = 'received', remarks = $4, staff_name = $3`,
        [entityId, today, data.actor.name, data.remarks || "Closed on checker approval"],
      );
    } else if (entityType === "collateral") {
      await sql.query(
        `update fixed_deposits set status = 'released', released_on = $2 where id = $1`,
        [entityId, today],
      );
    } else if (entityType === "facility") {
      let payload: { adhoc?: number; bank?: string } = {};
      try {
        payload = JSON.parse(String(row.after_json) || "{}") as { adhoc?: number; bank?: string };
      } catch {
        payload = {};
      }
      if (!payload.bank || payload.adhoc == null) return fail("The limit request is missing a bank or amount.");
      await sql.query(
        `update bank_facilities set adhoc = $2 where bank_id = $1 and facility = 'overall_nfb' and superseded_on is null`,
        [payload.bank, payload.adhoc],
      );
    } else if (entityType === "import_batch") {
      let ids: string[] = [];
      try {
        ids = (JSON.parse(String(row.after_json) || "{}") as { ids?: string[] }).ids ?? [];
      } catch {
        ids = [];
      }
      for (const bgId of ids) {
        await sql.query(`update guarantees set in_force = true where id = $1`, [bgId]);
      }
    }
    await sql.query(
      `update approvals set status = 'approved', checker_role = $2, checker_name = $3, remarks = $4, decided_at = now() where id = $1`,
      [data.approvalId, data.actor.role, data.actor.name, data.remarks],
    );
    await audit(sql, data.actor.role, data.actor.name, "approve", entityType, entityId, data.remarks);
    return { ok: true, message: "Approved. Reports now use the new effective terms." };
  });

const NoteInput = z.object({
  actor: Actor,
  id: z.string().min(1).max(180),
  status: z.enum(["open", "acknowledged", "in_progress", "resolved"]),
  remarks: z.string().max(600),
  assignee: z.string().max(80),
});

export const saveException = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => NoteInput.parse(input))
  .handler(async ({ data }): Promise<MutationResult> => {
    const { getSql, audit, loadBook } = await services();
    if (!can(data.actor.role, "exceptions")) return fail("This role cannot update exceptions.");
    const sql = await getSql();
    await sql.query(
      `insert into exception_notes (id, status, remarks, assignee) values ($1,$2,$3,$4)
       on conflict (id) do update set status = excluded.status, remarks = excluded.remarks, assignee = excluded.assignee`,
      [data.id, data.status, data.remarks, data.assignee],
    );
    await audit(sql, data.actor.role, data.actor.name, "exception", "exception", data.id, data.status);
    return { ok: true, message: "Exception updated." };
  });

const ReconInput = z.object({
  actor: Actor,
  id: z.string().min(1).max(80),
  status: z.enum(["not_reconciled", "matched", "mismatch", "under_investigation", "resolved"]),
  resolution: z.string().max(600),
});

export const saveRecon = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => ReconInput.parse(input))
  .handler(async ({ data }): Promise<MutationResult> => {
    const { getSql, audit, loadBook } = await services();
    if (!can(data.actor.role, "reconcile")) return fail("This role cannot update reconciliation.");
    const sql = await getSql();
    await sql.query(`update reconciliations set status = $2, resolution = $3 where id = $1`, [data.id, data.status, data.resolution]);
    await audit(sql, data.actor.role, data.actor.name, "reconcile", "reconciliation", data.id, data.status);
    return { ok: true, message: "Reconciliation updated." };
  });

const SettingsInput = z.object({
  actor: Actor,
  utilWarnPct: z.number().min(1).max(100),
  utilCriticalPct: z.number().min(1).max(150),
  maxBankConcentrationPct: z.number().min(1).max(100),
  maxProjectBgRatio: z.number().min(1).max(100),
  maxCollateralPct: z.number().min(1).max(100),
  highCommissionPct: z.number().min(0).max(20),
  maxBgTypePct: z.number().min(1).max(100),
  reminderDays: z.array(z.number().int().min(1).max(365)).min(1).max(8),
});

export const saveSettings = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => SettingsInput.parse(input))
  .handler(async ({ data }): Promise<MutationResult> => {
    const { getSql, audit, loadBook } = await services();
    if (!can(data.actor.role, "settings")) return fail("Only the CFO / Administrator can change policy thresholds.");
    if (data.utilCriticalPct < data.utilWarnPct) return fail("The critical utilisation threshold must be at least the warning threshold.");
    const sql = await getSql();
    await sql.query(
      `update app_settings set util_warn_pct=$1, util_critical_pct=$2, max_bank_concentration_pct=$3, max_project_bg_ratio=$4, max_collateral_pct=$5, high_commission_pct=$6, max_bg_type_pct=$7, reminder_days=$8 where id = 1`,
      [
        data.utilWarnPct,
        data.utilCriticalPct,
        data.maxBankConcentrationPct,
        data.maxProjectBgRatio,
        data.maxCollateralPct,
        data.highCommissionPct,
        data.maxBgTypePct,
        data.reminderDays.join(","),
      ],
    );
    await audit(sql, data.actor.role, data.actor.name, "settings", "settings", "1", "Policy thresholds updated.");
    return { ok: true, message: "Bank and project caps saved." };
  });

const FxInput = z.object({
  actor: Actor,
  currency: z.enum(["USD", "EUR", "GBP", "AED"]),
  rateInr: z.number().positive().max(1000),
  asOf: DateStr,
});

export const saveFx = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => FxInput.parse(input))
  .handler(async ({ data }): Promise<MutationResult> => {
    const { getSql, audit, loadBook } = await services();
    if (!can(data.actor.role, "settings")) return fail("Only the CFO / Administrator can update the treasury rate card.");
    const sql = await getSql();
    await sql.query(
      `insert into fx_rates (currency, rate_inr, as_of) values ($1,$2,$3)
       on conflict (currency, as_of) do update set rate_inr = excluded.rate_inr`,
      [data.currency, data.rateInr, data.asOf],
    );
    await audit(sql, data.actor.role, data.actor.name, "fx", "fx", data.currency, `${data.rateInr} on ${data.asOf}`);
    return { ok: true, message: "Rate card updated. This is still not a live market feed." };
  });

const ImportRow = z.object({
  bgRef: z.string().trim().min(3).max(60),
  direction: z.enum(["issued", "received"]),
  beneficiaryName: z.string().trim().min(2).max(160),
  applicantName: z.string().trim().min(2).max(160),
  bankId: z.string().trim().min(1).max(40),
  bgType: z.enum(["performance", "bid", "advance", "surety"]),
  purpose: z.string().trim().min(3).max(400),
  department: z.string().trim().min(2).max(80),
  projectId: z.string().max(40).optional().default(""),
  originalAmount: z.number().positive(),
  currency: z.literal("INR"),
  issueDate: DateStr,
  expiry: DateStr,
  claimEnd: DateStr,
});

export const importGuarantees = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z.object({ actor: Actor, rows: z.array(ImportRow).min(1).max(200) }).parse(input),
  )
  .handler(async ({ data }): Promise<MutationResult> => {
    const { getSql, audit, loadBook } = await services();
    if (!can(data.actor.role, "import")) return fail("This role cannot import.");
    const sql = await getSql();
    const taken = await sql.query<{ bg_ref: string; bank_id: string; beneficiary_name: string; original_amount: string | number; original_expiry: string }>(
      "select bg_ref, bank_id, beneficiary_name, original_amount, original_expiry from guarantees",
    );
    const peers = taken.map((row) => ({
      bgRef: row.bg_ref,
      bankId: row.bank_id,
      beneficiaryName: row.beneficiary_name,
      originalAmount: Number(row.original_amount),
      expiry: String(row.original_expiry).slice(0, 10),
    }));
    const refs = taken.map((row) => row.bg_ref);
    const seen = new Set<string>();
    for (const row of data.rows) {
      const key = row.bgRef.toLowerCase();
      if (seen.has(key)) return fail(`Duplicate reference inside the file: ${row.bgRef}`);
      seen.add(key);
      const issues = validateGuarantee(
        { ...row, effectiveDate: row.issueDate, marginMode: "none", marginPct: 0, cashMarginAmount: 0, commissionRate: null, requiredAmount: null },
        { scope: "advice", strict: true, takenRefs: refs, peers },
      );
      const error = firstError(issues);
      if (error) return fail(`${row.bgRef}: ${error}`);
      const bank = await sql.query("select id from banks where id = $1", [row.bankId]);
      if (!bank.length) return fail(`${row.bgRef} uses a bank that is not on the desk.`);
      peers.push({
        bgRef: row.bgRef,
        bankId: row.bankId,
        beneficiaryName: row.beneficiaryName,
        originalAmount: row.originalAmount,
        expiry: row.expiry,
      });
      refs.push(row.bgRef);
    }
    const ids: string[] = [];
    const today = new Date().toISOString().slice(0, 10);
    for (const row of data.rows) {
      const bank = await sql.query<{ branch: string }>("select branch from banks where id = $1", [row.bankId]);
      const bgId = id("bg");
      ids.push(bgId);
      await sql.query(
        `insert into guarantees (
          id, bg_ref, direction, beneficiary_name, applicant_name, bank_id, branch, bg_type, purpose, project_id, department,
          original_amount, currency, issue_date, effective_date, original_expiry, original_claim_end, enforcement_end, instrument, in_force,
          renewal_status, original_doc_status, margin_mode, cash_margin_amount, margin_pct, remarks, is_demo, created_on
        ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$14,$15,$16,$17,'paper',false,'not_due','not_lodged','none',0,0,'Imported. Pending checker.',false,$18)`,
        [
          bgId,
          row.bgRef,
          row.direction,
          row.beneficiaryName,
          row.applicantName,
          row.bankId,
          bank[0].branch,
          row.bgType,
          row.purpose,
          row.projectId || null,
          row.department,
          row.originalAmount,
          row.currency,
          row.issueDate,
          row.expiry,
          row.claimEnd,
          addYears(row.expiry, 1),
          today,
        ],
      );
    }
    await sql.query(
      `insert into approvals (id, entity_type, entity_id, action, status, maker_role, maker_name, before_json, after_json, remarks)
       values ($1,'import_batch',$2,'import','pending',$3,$4,'', $5, $6)`,
      [id("ap"), id("batch"), data.actor.role, data.actor.name, JSON.stringify({ ids }), `${ids.length} rows staged outside exposure.`],
    );
    await audit(sql, data.actor.role, data.actor.name, "import", "import", String(ids.length), "Import staged for approval.");
    return { ok: true, message: `${ids.length} rows saved as pending. They stay out of exposure until a checker approves the batch.` };
  });

const DocInput = z.object({
  actor: Actor,
  bgId: z.string().min(1).max(80),
  docType: z.enum(["original", "amendment", "advice", "fd", "renewal", "closure"]),
  title: z.string().trim().min(2).max(160),
  fileName: z.string().max(180).optional().default(""),
  notes: z.string().max(400).optional().default(""),
  contentB64: z.string().max(700_000).optional().default(""),
});

export const addDocument = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => DocInput.parse(input))
  .handler(async ({ data }): Promise<MutationResult> => {
    const { getSql, audit, loadBook } = await services();
    if (!can(data.actor.role, "remark")) return fail("This role cannot attach documents.");
    const sql = await getSql();
    await sql.query(
      `insert into bg_documents (id, bg_id, doc_type, title, file_name, notes, content_b64) values ($1,$2,$3,$4,$5,$6,$7)`,
      [id("doc"), data.bgId, data.docType, data.title, data.fileName, data.notes, data.contentB64 || null],
    );
    await audit(sql, data.actor.role, data.actor.name, "document", "document", data.bgId, data.title);
    return { ok: true, message: "Document recorded on this guarantee. This is the internal register, not a bank vault." };
  });

const ChargeInput = z.object({
  actor: Actor,
  bgId: z.string().max(80).optional().default(""),
  bankId: z.string().min(1).max(40),
  projectId: z.string().max(40).optional().default(""),
  txnDate: DateStr,
  kind: z.enum(["commission", "processing", "amendment", "renewal", "gst", "other"]),
  amountInr: z.number().positive().max(1e12),
  notes: z.string().max(300).optional().default(""),
});

export const addCharge = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => ChargeInput.parse(input))
  .handler(async ({ data }): Promise<MutationResult> => {
    const { getSql, audit, loadBook } = await services();
    if (!can(data.actor.role, "charges")) return fail("This role cannot record bank charges.");
    const sql = await getSql();
    await sql.query(
      `insert into commission_txns (id, bg_id, bank_id, project_id, txn_date, kind, amount_inr, notes) values ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [id("ch"), data.bgId || null, data.bankId, data.projectId || null, data.txnDate, data.kind, data.amountInr, data.notes || "Actual bank debit"],
    );
    await audit(sql, data.actor.role, data.actor.name, "charge", "charge", data.bankId, String(data.amountInr));
    return { ok: true, message: "Actual charge recorded. It is not added to the annualised estimate." };
  });

const LimitInput = z.object({
  actor: Actor,
  bankId: z.string().min(1).max(40),
  adhoc: z.number().min(0).max(1e13),
  notes: z.string().max(300).optional().default(""),
});

export const requestAdhoc = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => LimitInput.parse(input))
  .handler(async ({ data }): Promise<MutationResult> => {
    const { getSql, audit, loadBook } = await services();
    if (!can(data.actor.role, "limits")) return fail("This role cannot change bank limits.");
    const sql = await getSql();
    await sql.query(
      `insert into approvals (id, entity_type, entity_id, action, status, maker_role, maker_name, before_json, after_json, remarks)
       values ($1,'facility',$2,'adhoc_limit','pending',$3,$4,'', $5, $6)`,
      [id("ap"), `${data.bankId}-adhoc`, data.actor.role, data.actor.name, JSON.stringify({ adhoc: data.adhoc, bank: data.bankId }), data.notes],
    );
    await audit(sql, data.actor.role, data.actor.name, "request_limit", "facility", data.bankId, String(data.adhoc));
    return { ok: true, message: "Ad hoc limit is pending a different checker. Available limit is unchanged until then." };
  });

const AlertInput = z.object({
  actor: Actor,
  bgId: z.string().min(1).max(80),
  expiryDays: z.number().int().min(0).max(365),
  claimDays: z.number().int().min(0).max(365),
  commissionPct: z.number().min(0).max(20).nullable(),
});

export const saveAlert = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => AlertInput.parse(input))
  .handler(async ({ data }): Promise<MutationResult> => {
    const { getSql, audit, loadBook } = await services();
    if (!can(data.actor.role, "remark") && !can(data.actor.role, "settings")) return fail("This role cannot change alerts.");
    const sql = await getSql();
    const rows = await sql.query("select id from guarantees where id = $1", [data.bgId]);
    if (!rows.length) return fail("Guarantee not found.");
    await sql.query(
      `update guarantees set alert_expiry_days = $2, alert_claim_days = $3, alert_commission_pct = $4 where id = $1`,
      [data.bgId, data.expiryDays, data.claimDays, data.commissionPct],
    );
    await audit(sql, data.actor.role, data.actor.name, "alert", "guarantee", data.bgId, `${data.expiryDays}/${data.claimDays}/${data.commissionPct ?? "off"}`);
    return { ok: true, message: "Alert saved for this guarantee only." };
  });

export const extractGuaranteePdf = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z.object({
      fileName: z.string().trim().min(1).max(180),
      contentB64: z.string().min(32).max(8_000_000),
    }).parse(input),
  )
  .handler(async ({ data }) => {
    try {
      const { getDocumentProxy, extractText } = await import("unpdf");
      const binary = Buffer.from(data.contentB64, "base64");
      if (binary.length < 5 || binary.subarray(0, 4).toString() !== "%PDF") {
        return { ok: false as const, error: `${data.fileName} is not a PDF.` };
      }
      const pdf = await getDocumentProxy(new Uint8Array(binary));
      const extracted = await extractText(pdf, { mergePages: true });
      const raw: unknown = extracted.text;
      const text = (Array.isArray(raw) ? raw.join("\n") : String(raw ?? "")).replace(/\s+\n/g, "\n").trim();
      if (text.length < 20) {
        return { ok: false as const, error: `${data.fileName} has no text layer. A scanned image cannot be read. Use the bank's text PDF.` };
      }
      return { ok: true as const, fileName: data.fileName, text: text.slice(0, 40_000) };
    } catch {
      return { ok: false as const, error: `${data.fileName} could not be read. Use a text PDF from the bank, not a scan.` };
    }
  });

