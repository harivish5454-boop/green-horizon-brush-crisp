import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
import { a as addYears, s as buildFacts } from "./engine-B8Gqu1lL.mjs";
import { n as canApprove, t as can } from "./permissions-Cpk7pTyH.mjs";
import { n as validateAmendment, r as validateGuarantee, t as firstError } from "./rules-COrHy4dV.mjs";
import { a as number, i as literal, n as array, o as object, r as boolean, s as string, t as _enum } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-C2TfDqPU.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
/** Loaded only inside server-fn handlers so the client bundle never imports server modules. */
async function services() {
	const { getSql } = await import("./db-Cp8hOfnc.mjs");
	const { audit, loadBook } = await import("./load.server-B-uR-pcx.mjs");
	return {
		getSql,
		audit,
		loadBook
	};
}
var RoleSchema = _enum([
	"cfo",
	"treasury_head",
	"finance_manager",
	"operations",
	"viewer"
]);
var Actor = object({
	role: RoleSchema,
	name: string().trim().min(2).max(80)
});
var DateStr = string().regex(/^\d{4}-\d{2}-\d{2}$/);
var BgInput = object({
	actor: Actor,
	bgRef: string().trim().min(3).max(60),
	direction: _enum(["issued", "received"]),
	beneficiaryName: string().trim().min(2).max(160),
	applicantName: string().trim().min(2).max(160),
	bankId: string().trim().min(1).max(40),
	branch: string().trim().max(120).optional().default(""),
	bgType: _enum([
		"performance",
		"bid",
		"advance",
		"surety"
	]),
	purpose: string().trim().min(3).max(400),
	projectId: string().trim().max(40).optional().default(""),
	department: string().trim().min(2).max(80),
	originalAmount: number().positive().max(0x9184e72a000),
	currency: literal("INR"),
	issueDate: DateStr,
	effectiveDate: DateStr,
	expiry: DateStr,
	claimEnd: DateStr,
	enforcementEnd: DateStr,
	instrument: _enum(["paper", "ebg"]).default("paper"),
	marginPct: number().min(0).max(100),
	marginMode: _enum([
		"none",
		"cash",
		"fd",
		"mixed"
	]),
	cashMarginAmount: number().min(0).max(0x9184e72a000),
	commissionRate: number().min(0).max(20).nullable(),
	staffId: string().max(40).optional().default(""),
	remarks: string().max(800).optional().default(""),
	requiredAmount: number().min(0).max(0x9184e72a000).nullable(),
	allowDuplicate: boolean().optional().default(false)
});
function fail(error) {
	return {
		ok: false,
		error
	};
}
function id(prefix) {
	return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}
var getBook_createServerFn_handler = createServerRpc({
	id: "360acd34719660d1e7d9f086490b4667dd85968e585e06e28fcf9f9e19b25fa0",
	name: "getBook",
	filename: "src/lib/bg/api.ts"
}, (opts) => getBook.__executeServer(opts));
var getBook = createServerFn({ method: "GET" }).handler(getBook_createServerFn_handler, async () => {
	const { loadBook } = await services();
	return loadBook();
});
var getDocumentFile_createServerFn_handler = createServerRpc({
	id: "97f9b984ce9f8cb51ac1008f12a44bdd6ba4d0868fb1406cdcd9504bab574d57",
	name: "getDocumentFile",
	filename: "src/lib/bg/api.ts"
}, (opts) => getDocumentFile.__executeServer(opts));
var getDocumentFile = createServerFn({ method: "GET" }).inputValidator((input) => object({ id: string().min(1).max(80) }).parse(input)).handler(getDocumentFile_createServerFn_handler, async ({ data }) => {
	const { getSql, audit, loadBook } = await services();
	const row = (await (await getSql()).query("select title, file_name, content_b64, notes from bg_documents where id = $1", [data.id]))[0];
	if (!row) return {
		ok: false,
		error: "Document not found."
	};
	return {
		ok: true,
		title: row.title,
		fileName: row.file_name,
		contentB64: row.content_b64,
		notes: row.notes
	};
});
var createGuarantee_createServerFn_handler = createServerRpc({
	id: "7a9bcdcb01ae0350405caa740f1e14b0c64d067a03fb163f61ed68074fd91cbf",
	name: "createGuarantee",
	filename: "src/lib/bg/api.ts"
}, (opts) => createGuarantee.__executeServer(opts));
var createGuarantee = createServerFn({ method: "POST" }).inputValidator((input) => BgInput.parse(input)).handler(createGuarantee_createServerFn_handler, async ({ data }) => {
	const { getSql, audit, loadBook } = await services();
	if (!can(data.actor.role, "create")) return fail("This role cannot create guarantees.");
	const sql = await getSql();
	const taken = await sql.query("select bg_ref, bank_id, beneficiary_name, original_amount, original_expiry from guarantees");
	const issues = validateGuarantee(data, {
		scope: "guarantee",
		strict: true,
		takenRefs: taken.map((row) => row.bg_ref),
		peers: taken.map((row) => ({
			bgRef: row.bg_ref,
			bankId: row.bank_id,
			beneficiaryName: row.beneficiary_name,
			originalAmount: Number(row.original_amount),
			expiry: String(row.original_expiry).slice(0, 10)
		}))
	});
	const error = firstError(issues);
	if (error) return fail(error);
	const duplicate = issues.find((issue) => issue.level === "warn" && issue.message.startsWith("Possible duplicate"));
	if (duplicate && !data.allowDuplicate) return fail(`${duplicate.message} Confirm to save it anyway, still subject to checker approval.`);
	const bank = await sql.query("select id, branch from banks where id = $1", [data.bankId]);
	if (!bank.length) return fail("Unknown bank.");
	if (data.projectId) {
		if (!(await sql.query("select id from projects where id = $1", [data.projectId])).length) return fail("Unknown project.");
	}
	const bgId = id("bg");
	const apId = id("ap");
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	await sql.query(`insert into guarantees (
        id, bg_ref, direction, beneficiary_name, applicant_name, counterparty_id, bank_id, branch,
        bg_type, purpose, project_id, department, original_amount, currency, issue_date, effective_date,
        original_expiry, original_claim_end, enforcement_end, instrument, in_force, renewal_status, original_doc_status, margin_mode,
        cash_margin_amount, margin_pct, commission_rate, staff_id, remarks, required_amount, is_demo, created_on
      ) values (
        $1,$2,$3,$4,$5,null,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,false,'not_due','not_lodged',$20,$21,$22,$23,$24,$25,$26,false,$27
      )`, [
		bgId,
		data.bgRef,
		data.direction,
		data.beneficiaryName,
		data.applicantName,
		data.bankId,
		data.branch || bank[0].branch,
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
		today
	]);
	await sql.query(`insert into approvals (id, entity_type, entity_id, action, status, maker_role, maker_name, before_json, after_json, remarks)
       values ($1,'guarantee',$2,'create','pending',$3,$4,'', $5, $6)`, [
		apId,
		bgId,
		data.actor.role,
		data.actor.name,
		JSON.stringify({
			bgRef: data.bgRef,
			amount: data.originalAmount,
			currency: data.currency
		}),
		"Created from the register. Exposure starts only after checker approval."
	]);
	await audit(sql, data.actor.role, data.actor.name, "create_guarantee", "guarantee", bgId, data.bgRef);
	return {
		ok: true,
		message: "Saved as a pending guarantee. A different checker must approve it before it enters exposure."
	};
});
var RemarkInput = object({
	actor: Actor,
	bgId: string().min(1).max(80),
	remarks: string().max(800),
	renewalStatus: string().max(40),
	docStatus: string().max(40)
});
var saveRemark_createServerFn_handler = createServerRpc({
	id: "04a15b3204051341a7210c9390617b7a5320bcadb2346fcd1c9f090cf3ba1e70",
	name: "saveRemark",
	filename: "src/lib/bg/api.ts"
}, (opts) => saveRemark.__executeServer(opts));
var saveRemark = createServerFn({ method: "POST" }).inputValidator((input) => RemarkInput.parse(input)).handler(saveRemark_createServerFn_handler, async ({ data }) => {
	const { getSql, audit, loadBook } = await services();
	if (!can(data.actor.role, "remark")) return fail("This role cannot update operational notes.");
	const sql = await getSql();
	await sql.query(`update guarantees set remarks = $2, renewal_status = $3, original_doc_status = $4 where id = $1`, [
		data.bgId,
		data.remarks,
		data.renewalStatus,
		data.docStatus
	]);
	await audit(sql, data.actor.role, data.actor.name, "update_remarks", "guarantee", data.bgId, "Operational notes updated.");
	return {
		ok: true,
		message: "Notes saved."
	};
});
var AmendmentInput = object({
	actor: Actor,
	bgId: string().min(1).max(80),
	amendmentRef: string().trim().min(2).max(60),
	kind: _enum([
		"amount_enhancement",
		"amount_reduction",
		"expiry_extension",
		"claim_extension",
		"beneficiary",
		"contract",
		"other"
	]),
	amendmentDate: DateStr,
	effectiveDate: DateStr,
	amountDelta: number().min(-0x9184e72a000).max(0x9184e72a000),
	newExpiry: string().max(10).optional().default(""),
	newClaimEnd: string().max(10).optional().default(""),
	newBeneficiary: string().max(160).optional().default(""),
	notes: string().max(400).optional().default("")
});
var submitAmendment_createServerFn_handler = createServerRpc({
	id: "283b151a95d29b0b27ada5e52d3c4af300923debf3feb4a0aefd2bff84f03d50",
	name: "submitAmendment",
	filename: "src/lib/bg/api.ts"
}, (opts) => submitAmendment.__executeServer(opts));
var submitAmendment = createServerFn({ method: "POST" }).inputValidator((input) => AmendmentInput.parse(input)).handler(submitAmendment_createServerFn_handler, async ({ data }) => {
	const { getSql, audit, loadBook } = await services();
	if (!can(data.actor.role, "amend")) return fail("This role cannot submit amendments.");
	const invalid = firstError(validateAmendment(data));
	if (invalid) return fail(invalid);
	const sql = await getSql();
	const amId = id("am");
	await sql.query(`insert into amendments (id, bg_id, amendment_ref, kind, amendment_date, effective_date, amount_delta, new_expiry, new_claim_end, new_beneficiary, approval_status, maker_name, notes)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'pending',$11,$12)`, [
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
		data.notes
	]);
	await sql.query(`insert into approvals (id, entity_type, entity_id, action, status, maker_role, maker_name, before_json, after_json, remarks)
       values ($1,'amendment',$2,$3,'pending',$4,$5,'', $6, $7)`, [
		id("ap"),
		amId,
		data.kind,
		data.actor.role,
		data.actor.name,
		JSON.stringify({
			amountDelta: data.amountDelta,
			expiry: data.newExpiry,
			claim: data.newClaimEnd
		}),
		data.notes
	]);
	await audit(sql, data.actor.role, data.actor.name, "submit_amendment", "amendment", amId, data.amendmentRef);
	return {
		ok: true,
		message: "Amendment is pending. Current reports keep the last approved terms."
	};
});
var MovementInput = object({
	actor: Actor,
	bgId: string().min(1).max(80),
	txnDate: DateStr,
	kind: _enum([
		"invocation",
		"partial_invocation",
		"partial_release",
		"full_release",
		"cancellation"
	]),
	amount: number().positive().max(0x9184e72a000),
	notes: string().max(400).optional().default("")
});
var submitMovement_createServerFn_handler = createServerRpc({
	id: "0eb31932bd542379324670b5da8446d3261f732aa619929c718f8c313f7cd1d6",
	name: "submitMovement",
	filename: "src/lib/bg/api.ts"
}, (opts) => submitMovement.__executeServer(opts));
var submitMovement = createServerFn({ method: "POST" }).inputValidator((input) => MovementInput.parse(input)).handler(submitMovement_createServerFn_handler, async ({ data }) => {
	const { getSql, audit, loadBook } = await services();
	if (!can(data.actor.role, "amend") && !can(data.actor.role, "release")) return fail("This role cannot submit invocation or release amounts.");
	const sql = await getSql();
	const mvId = id("mv");
	await sql.query(`insert into bg_movements (id, bg_id, txn_date, kind, amount, approval_status, notes, maker_name)
       values ($1,$2,$3,$4,$5,'pending',$6,$7)`, [
		mvId,
		data.bgId,
		data.txnDate,
		data.kind,
		data.amount,
		data.notes,
		data.actor.name
	]);
	await sql.query(`insert into approvals (id, entity_type, entity_id, action, status, maker_role, maker_name, before_json, after_json, remarks)
       values ($1,'movement',$2,$3,'pending',$4,$5,'', $6, $7)`, [
		id("ap"),
		mvId,
		data.kind,
		data.actor.role,
		data.actor.name,
		JSON.stringify({
			amount: data.amount,
			date: data.txnDate
		}),
		data.notes
	]);
	await audit(sql, data.actor.role, data.actor.name, "submit_movement", "movement", mvId, data.kind);
	return {
		ok: true,
		message: "Amount change is pending checker approval. Original face value will not be overwritten."
	};
});
var ReleaseInput = object({
	actor: Actor,
	bgId: string().min(1).max(80),
	status: _enum([
		"active",
		"expired_claim_pending",
		"claim_completed_confirmation",
		"release_requested",
		"original_awaited",
		"bank_processing",
		"fd_lien_pending",
		"margin_refund_pending",
		"fully_released",
		"invoked_disputed"
	]),
	beneficiaryConfirmation: string().max(40),
	originalReturnStatus: string().max(40),
	bankConfirmation: string().max(40),
	fdLienStatus: string().max(40),
	marginRefundStatus: string().max(40),
	remarks: string().max(600),
	dischargeRequestedOn: string().max(10).optional().default("")
});
var saveRelease_createServerFn_handler = createServerRpc({
	id: "0ecf2a36a12a76cf8e31da74caf19924c50cfe56ae09abb622dfd6bad5d11ed7",
	name: "saveRelease",
	filename: "src/lib/bg/api.ts"
}, (opts) => saveRelease.__executeServer(opts));
var saveRelease = createServerFn({ method: "POST" }).inputValidator((input) => ReleaseInput.parse(input)).handler(saveRelease_createServerFn_handler, async ({ data }) => {
	const { getSql, audit, loadBook } = await services();
	if (!can(data.actor.role, "release")) return fail("This role cannot update the release tracker.");
	const sql = await getSql();
	if (data.status === "fully_released") {
		await sql.query(`insert into approvals (id, entity_type, entity_id, action, status, maker_role, maker_name, before_json, after_json, remarks)
         values ($1,'release',$2,'closure','pending',$3,$4,'', $5, $6)`, [
			id("ap"),
			data.bgId,
			data.actor.role,
			data.actor.name,
			JSON.stringify({ status: "fully_released" }),
			data.remarks
		]);
		await audit(sql, data.actor.role, data.actor.name, "request_closure", "release", data.bgId, data.remarks);
		return {
			ok: true,
			message: "Closure requested. The guarantee stays open until a different checker approves."
		};
	}
	await sql.query(`insert into release_cases (bg_id, status, beneficiary_confirmation, original_return_status, discharge_requested_on, bank_confirmation, fd_lien_status, margin_refund_status, staff_name, remarks)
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
         remarks = excluded.remarks`, [
		data.bgId,
		data.status,
		data.beneficiaryConfirmation,
		data.originalReturnStatus,
		data.dischargeRequestedOn || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		data.bankConfirmation,
		data.fdLienStatus,
		data.marginRefundStatus,
		data.actor.name,
		data.remarks
	]);
	await audit(sql, data.actor.role, data.actor.name, "update_release", "release", data.bgId, data.status);
	return {
		ok: true,
		message: "Release tracker updated. This does not by itself reduce exposure."
	};
});
var FdInput = object({
	actor: Actor,
	fdId: string().min(1).max(80),
	action: _enum(["request", "release"]),
	notes: string().max(400).optional().default("")
});
var updateFd_createServerFn_handler = createServerRpc({
	id: "43c84362fa21535ed2090be1f3ed247a9eca9b7b9c834008d494805eb34dabb3",
	name: "updateFd",
	filename: "src/lib/bg/api.ts"
}, (opts) => updateFd.__executeServer(opts));
var updateFd = createServerFn({ method: "POST" }).inputValidator((input) => FdInput.parse(input)).handler(updateFd_createServerFn_handler, async ({ data }) => {
	const { getSql, audit, loadBook } = await services();
	if (data.action === "request" && !can(data.actor.role, "release")) return fail("This role cannot request lien removal.");
	if (data.action === "release" && !can(data.actor.role, "limits") && !can(data.actor.role, "approve")) return fail("Marking collateral released needs a limit manager, and still goes through a checker.");
	const sql = await getSql();
	if (data.action === "request") {
		await sql.query(`update fixed_deposits set status = 'lien_removal_pending', release_requested_on = coalesce(release_requested_on, $2) where id = $1 and status <> 'released'`, [data.fdId, (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)]);
		await audit(sql, data.actor.role, data.actor.name, "request_fd_lien", "fd", data.fdId, data.notes);
		return {
			ok: true,
			message: "Lien removal requested. The deposit still counts as blocked collateral."
		};
	}
	await sql.query(`insert into approvals (id, entity_type, entity_id, action, status, maker_role, maker_name, before_json, after_json, remarks)
       values ($1,'collateral',$2,'fd_release','pending',$3,$4,'', '{"status":"released"}', $5)`, [
		id("ap"),
		data.fdId,
		data.actor.role,
		data.actor.name,
		data.notes
	]);
	return {
		ok: true,
		message: "FD release is pending a checker. It is still blocked until approved."
	};
});
var DecisionInput = object({
	actor: Actor,
	approvalId: string().min(1).max(80),
	decision: _enum(["approved", "rejected"]),
	remarks: string().max(400).optional().default("")
});
var decideApproval_createServerFn_handler = createServerRpc({
	id: "d5df3044b1ff965ee4596fbae29a3f47e070f2a6825991bb4d198bd93935bed4",
	name: "decideApproval",
	filename: "src/lib/bg/api.ts"
}, (opts) => decideApproval.__executeServer(opts));
var decideApproval = createServerFn({ method: "POST" }).inputValidator((input) => DecisionInput.parse(input)).handler(decideApproval_createServerFn_handler, async ({ data }) => {
	const { getSql, audit, loadBook } = await services();
	if (!canApprove(data.actor.role, "nobody")) return fail("This role cannot approve.");
	const sql = await getSql();
	const row = (await sql.query("select * from approvals where id = $1 and status = 'pending'", [data.approvalId]))[0];
	if (!row) return fail("That request is no longer pending.");
	const makerRole = String(row.maker_role);
	if (!canApprove(data.actor.role, makerRole)) return fail("A checker must be a CFO or Treasury Head, and cannot approve their own request. Switch role to the other approver.");
	const entityType = String(row.entity_type);
	const entityId = String(row.entity_id);
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	if (data.decision === "rejected") {
		if (entityType === "guarantee") await sql.query(`insert into bg_movements (id, bg_id, txn_date, kind, amount, approval_status, notes, maker_name, checker_name)
           values ($1,$2,$3,'cancellation',0,'approved',$4,$5,$6)`, [
			id("mv"),
			entityId,
			today,
			data.remarks || "Creation rejected",
			String(row.maker_name),
			data.actor.name
		]);
		if (entityType === "amendment") await sql.query(`update amendments set approval_status = 'rejected', checker_name = $2 where id = $1`, [entityId, data.actor.name]);
		if (entityType === "movement") await sql.query(`update bg_movements set approval_status = 'rejected', checker_name = $2 where id = $1`, [entityId, data.actor.name]);
		await sql.query(`update approvals set status = 'rejected', checker_role = $2, checker_name = $3, remarks = $4, decided_at = now() where id = $1`, [
			data.approvalId,
			data.actor.role,
			data.actor.name,
			data.remarks
		]);
		await audit(sql, data.actor.role, data.actor.name, "reject", entityType, entityId, data.remarks);
		return {
			ok: true,
			message: "Rejected. No financial terms were changed."
		};
	}
	if (entityType === "guarantee") await sql.query(`update guarantees set in_force = true where id = $1`, [entityId]);
	else if (entityType === "amendment") {
		await sql.query(`update amendments set approval_status = 'approved', checker_name = $2 where id = $1`, [entityId, data.actor.name]);
		const amended = await sql.query("select bg_id, new_expiry from amendments where id = $1", [entityId]);
		const extended = amended[0]?.new_expiry ? String(amended[0].new_expiry).slice(0, 10) : "";
		if (extended && /^\d{4}-\d{2}-\d{2}$/.test(extended)) await sql.query(`update guarantees
           set enforcement_end = greatest(coalesce(enforcement_end, $2::date), $2::date)
           where id = $1`, [amended[0].bg_id, addYears(extended, 1)]);
	} else if (entityType === "movement") await sql.query(`update bg_movements set approval_status = 'approved', checker_name = $2 where id = $1`, [entityId, data.actor.name]);
	else if (entityType === "release") {
		const book = await loadBook();
		const amount = buildFacts(book, book.today).find((f) => f.id === entityId)?.outstanding ?? 0;
		if (amount > 0) await sql.query(`insert into bg_movements (id, bg_id, txn_date, kind, amount, approval_status, notes, maker_name, checker_name)
           values ($1,$2,$3,'full_release',$4,'approved',$5,$6,$7)`, [
			id("mv"),
			entityId,
			today,
			amount,
			"Closure approval",
			String(row.maker_name),
			data.actor.name
		]);
		await sql.query(`insert into release_cases (bg_id, status, beneficiary_confirmation, original_return_status, bank_confirmation, fd_lien_status, margin_refund_status, actual_release_date, staff_name, remarks, discharge_requested_on)
         values ($1,'fully_released','received','returned','received','pending','pending',$2,$3,$4,$2)
         on conflict (bg_id) do update set status = 'fully_released', actual_release_date = $2, bank_confirmation = 'received', remarks = $4, staff_name = $3`, [
			entityId,
			today,
			data.actor.name,
			data.remarks || "Closed on checker approval"
		]);
	} else if (entityType === "collateral") await sql.query(`update fixed_deposits set status = 'released', released_on = $2 where id = $1`, [entityId, today]);
	else if (entityType === "facility") {
		let payload = {};
		try {
			payload = JSON.parse(String(row.after_json) || "{}");
		} catch {
			payload = {};
		}
		if (!payload.bank || payload.adhoc == null) return fail("The limit request is missing a bank or amount.");
		await sql.query(`update bank_facilities set adhoc = $2 where bank_id = $1 and facility = 'overall_nfb' and superseded_on is null`, [payload.bank, payload.adhoc]);
	} else if (entityType === "import_batch") {
		let ids = [];
		try {
			ids = JSON.parse(String(row.after_json) || "{}").ids ?? [];
		} catch {
			ids = [];
		}
		for (const bgId of ids) await sql.query(`update guarantees set in_force = true where id = $1`, [bgId]);
	}
	await sql.query(`update approvals set status = 'approved', checker_role = $2, checker_name = $3, remarks = $4, decided_at = now() where id = $1`, [
		data.approvalId,
		data.actor.role,
		data.actor.name,
		data.remarks
	]);
	await audit(sql, data.actor.role, data.actor.name, "approve", entityType, entityId, data.remarks);
	return {
		ok: true,
		message: "Approved. Reports now use the new effective terms."
	};
});
var NoteInput = object({
	actor: Actor,
	id: string().min(1).max(180),
	status: _enum([
		"open",
		"acknowledged",
		"in_progress",
		"resolved"
	]),
	remarks: string().max(600),
	assignee: string().max(80)
});
var saveException_createServerFn_handler = createServerRpc({
	id: "9c1a7952f4521422de00a49658944d29edee2a0a59817c682cb0a108647d6dfa",
	name: "saveException",
	filename: "src/lib/bg/api.ts"
}, (opts) => saveException.__executeServer(opts));
var saveException = createServerFn({ method: "POST" }).inputValidator((input) => NoteInput.parse(input)).handler(saveException_createServerFn_handler, async ({ data }) => {
	const { getSql, audit, loadBook } = await services();
	if (!can(data.actor.role, "exceptions")) return fail("This role cannot update exceptions.");
	const sql = await getSql();
	await sql.query(`insert into exception_notes (id, status, remarks, assignee) values ($1,$2,$3,$4)
       on conflict (id) do update set status = excluded.status, remarks = excluded.remarks, assignee = excluded.assignee`, [
		data.id,
		data.status,
		data.remarks,
		data.assignee
	]);
	await audit(sql, data.actor.role, data.actor.name, "exception", "exception", data.id, data.status);
	return {
		ok: true,
		message: "Exception updated."
	};
});
var ReconInput = object({
	actor: Actor,
	id: string().min(1).max(80),
	status: _enum([
		"not_reconciled",
		"matched",
		"mismatch",
		"under_investigation",
		"resolved"
	]),
	resolution: string().max(600)
});
var saveRecon_createServerFn_handler = createServerRpc({
	id: "c87686fc197c24d5708e3d2aada1c573651fc47f1080cde60b245bdb3b56cbd8",
	name: "saveRecon",
	filename: "src/lib/bg/api.ts"
}, (opts) => saveRecon.__executeServer(opts));
var saveRecon = createServerFn({ method: "POST" }).inputValidator((input) => ReconInput.parse(input)).handler(saveRecon_createServerFn_handler, async ({ data }) => {
	const { getSql, audit, loadBook } = await services();
	if (!can(data.actor.role, "reconcile")) return fail("This role cannot update reconciliation.");
	const sql = await getSql();
	await sql.query(`update reconciliations set status = $2, resolution = $3 where id = $1`, [
		data.id,
		data.status,
		data.resolution
	]);
	await audit(sql, data.actor.role, data.actor.name, "reconcile", "reconciliation", data.id, data.status);
	return {
		ok: true,
		message: "Reconciliation updated."
	};
});
var SettingsInput = object({
	actor: Actor,
	utilWarnPct: number().min(1).max(100),
	utilCriticalPct: number().min(1).max(150),
	maxBankConcentrationPct: number().min(1).max(100),
	maxProjectBgRatio: number().min(1).max(100),
	maxCollateralPct: number().min(1).max(100),
	highCommissionPct: number().min(0).max(20),
	maxBgTypePct: number().min(1).max(100),
	reminderDays: array(number().int().min(1).max(365)).min(1).max(8)
});
var saveSettings_createServerFn_handler = createServerRpc({
	id: "8358df33b84b0b95821438ef64da454924ca2eb08fec5d1bcee21f3941956d9c",
	name: "saveSettings",
	filename: "src/lib/bg/api.ts"
}, (opts) => saveSettings.__executeServer(opts));
var saveSettings = createServerFn({ method: "POST" }).inputValidator((input) => SettingsInput.parse(input)).handler(saveSettings_createServerFn_handler, async ({ data }) => {
	const { getSql, audit, loadBook } = await services();
	if (!can(data.actor.role, "settings")) return fail("Only the CFO / Administrator can change policy thresholds.");
	if (data.utilCriticalPct < data.utilWarnPct) return fail("The critical utilisation threshold must be at least the warning threshold.");
	const sql = await getSql();
	await sql.query(`update app_settings set util_warn_pct=$1, util_critical_pct=$2, max_bank_concentration_pct=$3, max_project_bg_ratio=$4, max_collateral_pct=$5, high_commission_pct=$6, max_bg_type_pct=$7, reminder_days=$8 where id = 1`, [
		data.utilWarnPct,
		data.utilCriticalPct,
		data.maxBankConcentrationPct,
		data.maxProjectBgRatio,
		data.maxCollateralPct,
		data.highCommissionPct,
		data.maxBgTypePct,
		data.reminderDays.join(",")
	]);
	await audit(sql, data.actor.role, data.actor.name, "settings", "settings", "1", "Policy thresholds updated.");
	return {
		ok: true,
		message: "Bank and project caps saved."
	};
});
var FxInput = object({
	actor: Actor,
	currency: _enum([
		"USD",
		"EUR",
		"GBP",
		"AED"
	]),
	rateInr: number().positive().max(1e3),
	asOf: DateStr
});
var saveFx_createServerFn_handler = createServerRpc({
	id: "ff75ff000ea78e1aafa3c7e8eb0755021aa8cc43d4e44f341ee8ba6666bd93a4",
	name: "saveFx",
	filename: "src/lib/bg/api.ts"
}, (opts) => saveFx.__executeServer(opts));
var saveFx = createServerFn({ method: "POST" }).inputValidator((input) => FxInput.parse(input)).handler(saveFx_createServerFn_handler, async ({ data }) => {
	const { getSql, audit, loadBook } = await services();
	if (!can(data.actor.role, "settings")) return fail("Only the CFO / Administrator can update the treasury rate card.");
	const sql = await getSql();
	await sql.query(`insert into fx_rates (currency, rate_inr, as_of) values ($1,$2,$3)
       on conflict (currency, as_of) do update set rate_inr = excluded.rate_inr`, [
		data.currency,
		data.rateInr,
		data.asOf
	]);
	await audit(sql, data.actor.role, data.actor.name, "fx", "fx", data.currency, `${data.rateInr} on ${data.asOf}`);
	return {
		ok: true,
		message: "Rate card updated. This is still not a live market feed."
	};
});
var ImportRow = object({
	bgRef: string().trim().min(3).max(60),
	direction: _enum(["issued", "received"]),
	beneficiaryName: string().trim().min(2).max(160),
	applicantName: string().trim().min(2).max(160),
	bankId: string().trim().min(1).max(40),
	bgType: _enum([
		"performance",
		"bid",
		"advance",
		"surety"
	]),
	purpose: string().trim().min(3).max(400),
	department: string().trim().min(2).max(80),
	projectId: string().max(40).optional().default(""),
	originalAmount: number().positive(),
	currency: literal("INR"),
	issueDate: DateStr,
	expiry: DateStr,
	claimEnd: DateStr
});
var importGuarantees_createServerFn_handler = createServerRpc({
	id: "cfa719313ae111cd8aaecc9abff46717262140941cc13e3c91dea3b2dac1d816",
	name: "importGuarantees",
	filename: "src/lib/bg/api.ts"
}, (opts) => importGuarantees.__executeServer(opts));
var importGuarantees = createServerFn({ method: "POST" }).inputValidator((input) => object({
	actor: Actor,
	rows: array(ImportRow).min(1).max(200)
}).parse(input)).handler(importGuarantees_createServerFn_handler, async ({ data }) => {
	const { getSql, audit, loadBook } = await services();
	if (!can(data.actor.role, "import")) return fail("This role cannot import.");
	const sql = await getSql();
	const taken = await sql.query("select bg_ref, bank_id, beneficiary_name, original_amount, original_expiry from guarantees");
	const peers = taken.map((row) => ({
		bgRef: row.bg_ref,
		bankId: row.bank_id,
		beneficiaryName: row.beneficiary_name,
		originalAmount: Number(row.original_amount),
		expiry: String(row.original_expiry).slice(0, 10)
	}));
	const refs = taken.map((row) => row.bg_ref);
	const seen = /* @__PURE__ */ new Set();
	for (const row of data.rows) {
		const key = row.bgRef.toLowerCase();
		if (seen.has(key)) return fail(`Duplicate reference inside the file: ${row.bgRef}`);
		seen.add(key);
		const issues = validateGuarantee({
			...row,
			effectiveDate: row.issueDate,
			marginMode: "none",
			marginPct: 0,
			cashMarginAmount: 0,
			commissionRate: null,
			requiredAmount: null
		}, {
			scope: "advice",
			strict: true,
			takenRefs: refs,
			peers
		});
		const error = firstError(issues);
		if (error) return fail(`${row.bgRef}: ${error}`);
		if (!(await sql.query("select id from banks where id = $1", [row.bankId])).length) return fail(`${row.bgRef} uses a bank that is not on the desk.`);
		peers.push({
			bgRef: row.bgRef,
			bankId: row.bankId,
			beneficiaryName: row.beneficiaryName,
			originalAmount: row.originalAmount,
			expiry: row.expiry
		});
		refs.push(row.bgRef);
	}
	const ids = [];
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	for (const row of data.rows) {
		const bank = await sql.query("select branch from banks where id = $1", [row.bankId]);
		const bgId = id("bg");
		ids.push(bgId);
		await sql.query(`insert into guarantees (
          id, bg_ref, direction, beneficiary_name, applicant_name, bank_id, branch, bg_type, purpose, project_id, department,
          original_amount, currency, issue_date, effective_date, original_expiry, original_claim_end, enforcement_end, instrument, in_force,
          renewal_status, original_doc_status, margin_mode, cash_margin_amount, margin_pct, remarks, is_demo, created_on
        ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$14,$15,$16,$17,'paper',false,'not_due','not_lodged','none',0,0,'Imported. Pending checker.',false,$18)`, [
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
			today
		]);
	}
	await sql.query(`insert into approvals (id, entity_type, entity_id, action, status, maker_role, maker_name, before_json, after_json, remarks)
       values ($1,'import_batch',$2,'import','pending',$3,$4,'', $5, $6)`, [
		id("ap"),
		id("batch"),
		data.actor.role,
		data.actor.name,
		JSON.stringify({ ids }),
		`${ids.length} rows staged outside exposure.`
	]);
	await audit(sql, data.actor.role, data.actor.name, "import", "import", String(ids.length), "Import staged for approval.");
	return {
		ok: true,
		message: `${ids.length} rows saved as pending. They stay out of exposure until a checker approves the batch.`
	};
});
var DocInput = object({
	actor: Actor,
	bgId: string().min(1).max(80),
	docType: _enum([
		"original",
		"amendment",
		"advice",
		"fd",
		"renewal",
		"closure"
	]),
	title: string().trim().min(2).max(160),
	fileName: string().max(180).optional().default(""),
	notes: string().max(400).optional().default(""),
	contentB64: string().max(7e5).optional().default("")
});
var addDocument_createServerFn_handler = createServerRpc({
	id: "053fd48c384754756ba3e8d5a3db695b974be3cadf4ffe3b9809d0e634d86e4c",
	name: "addDocument",
	filename: "src/lib/bg/api.ts"
}, (opts) => addDocument.__executeServer(opts));
var addDocument = createServerFn({ method: "POST" }).inputValidator((input) => DocInput.parse(input)).handler(addDocument_createServerFn_handler, async ({ data }) => {
	const { getSql, audit, loadBook } = await services();
	if (!can(data.actor.role, "remark")) return fail("This role cannot attach documents.");
	const sql = await getSql();
	await sql.query(`insert into bg_documents (id, bg_id, doc_type, title, file_name, notes, content_b64) values ($1,$2,$3,$4,$5,$6,$7)`, [
		id("doc"),
		data.bgId,
		data.docType,
		data.title,
		data.fileName,
		data.notes,
		data.contentB64 || null
	]);
	await audit(sql, data.actor.role, data.actor.name, "document", "document", data.bgId, data.title);
	return {
		ok: true,
		message: "Document recorded on this guarantee. This is the internal register, not a bank vault."
	};
});
var ChargeInput = object({
	actor: Actor,
	bgId: string().max(80).optional().default(""),
	bankId: string().min(1).max(40),
	projectId: string().max(40).optional().default(""),
	txnDate: DateStr,
	kind: _enum([
		"commission",
		"processing",
		"amendment",
		"renewal",
		"gst",
		"other"
	]),
	amountInr: number().positive().max(0xe8d4a51000),
	notes: string().max(300).optional().default("")
});
var addCharge_createServerFn_handler = createServerRpc({
	id: "436aa63b9bb3be2843b18bb1b6888fd841e4767f9579e7b6f6212f5a20354db5",
	name: "addCharge",
	filename: "src/lib/bg/api.ts"
}, (opts) => addCharge.__executeServer(opts));
var addCharge = createServerFn({ method: "POST" }).inputValidator((input) => ChargeInput.parse(input)).handler(addCharge_createServerFn_handler, async ({ data }) => {
	const { getSql, audit, loadBook } = await services();
	if (!can(data.actor.role, "charges")) return fail("This role cannot record bank charges.");
	const sql = await getSql();
	await sql.query(`insert into commission_txns (id, bg_id, bank_id, project_id, txn_date, kind, amount_inr, notes) values ($1,$2,$3,$4,$5,$6,$7,$8)`, [
		id("ch"),
		data.bgId || null,
		data.bankId,
		data.projectId || null,
		data.txnDate,
		data.kind,
		data.amountInr,
		data.notes || "Actual bank debit"
	]);
	await audit(sql, data.actor.role, data.actor.name, "charge", "charge", data.bankId, String(data.amountInr));
	return {
		ok: true,
		message: "Actual charge recorded. It is not added to the annualised estimate."
	};
});
var LimitInput = object({
	actor: Actor,
	bankId: string().min(1).max(40),
	adhoc: number().min(0).max(0x9184e72a000),
	notes: string().max(300).optional().default("")
});
var requestAdhoc_createServerFn_handler = createServerRpc({
	id: "53dd28aa2023f24947abd4064465b1c8efae1c1de77f9fffe6f2c6bb89add0fc",
	name: "requestAdhoc",
	filename: "src/lib/bg/api.ts"
}, (opts) => requestAdhoc.__executeServer(opts));
var requestAdhoc = createServerFn({ method: "POST" }).inputValidator((input) => LimitInput.parse(input)).handler(requestAdhoc_createServerFn_handler, async ({ data }) => {
	const { getSql, audit, loadBook } = await services();
	if (!can(data.actor.role, "limits")) return fail("This role cannot change bank limits.");
	const sql = await getSql();
	await sql.query(`insert into approvals (id, entity_type, entity_id, action, status, maker_role, maker_name, before_json, after_json, remarks)
       values ($1,'facility',$2,'adhoc_limit','pending',$3,$4,'', $5, $6)`, [
		id("ap"),
		`${data.bankId}-adhoc`,
		data.actor.role,
		data.actor.name,
		JSON.stringify({
			adhoc: data.adhoc,
			bank: data.bankId
		}),
		data.notes
	]);
	await audit(sql, data.actor.role, data.actor.name, "request_limit", "facility", data.bankId, String(data.adhoc));
	return {
		ok: true,
		message: "Ad hoc limit is pending a different checker. Available limit is unchanged until then."
	};
});
var AlertInput = object({
	actor: Actor,
	bgId: string().min(1).max(80),
	expiryDays: number().int().min(0).max(365),
	claimDays: number().int().min(0).max(365),
	commissionPct: number().min(0).max(20).nullable()
});
var saveAlert_createServerFn_handler = createServerRpc({
	id: "a35f2682b82ec34f926af9964f02be0c60416785d2b115ee18945a3192de40f6",
	name: "saveAlert",
	filename: "src/lib/bg/api.ts"
}, (opts) => saveAlert.__executeServer(opts));
var saveAlert = createServerFn({ method: "POST" }).inputValidator((input) => AlertInput.parse(input)).handler(saveAlert_createServerFn_handler, async ({ data }) => {
	const { getSql, audit, loadBook } = await services();
	if (!can(data.actor.role, "remark") && !can(data.actor.role, "settings")) return fail("This role cannot change alerts.");
	const sql = await getSql();
	if (!(await sql.query("select id from guarantees where id = $1", [data.bgId])).length) return fail("Guarantee not found.");
	await sql.query(`update guarantees set alert_expiry_days = $2, alert_claim_days = $3, alert_commission_pct = $4 where id = $1`, [
		data.bgId,
		data.expiryDays,
		data.claimDays,
		data.commissionPct
	]);
	await audit(sql, data.actor.role, data.actor.name, "alert", "guarantee", data.bgId, `${data.expiryDays}/${data.claimDays}/${data.commissionPct ?? "off"}`);
	return {
		ok: true,
		message: "Alert saved for this guarantee only."
	};
});
var extractGuaranteePdf_createServerFn_handler = createServerRpc({
	id: "c02bf293767cd3b24544d9e34ab0cdb081434c5f58c9439b302c62fe14ecbebd",
	name: "extractGuaranteePdf",
	filename: "src/lib/bg/api.ts"
}, (opts) => extractGuaranteePdf.__executeServer(opts));
var extractGuaranteePdf = createServerFn({ method: "POST" }).inputValidator((input) => object({
	fileName: string().trim().min(1).max(180),
	contentB64: string().min(32).max(8e6)
}).parse(input)).handler(extractGuaranteePdf_createServerFn_handler, async ({ data }) => {
	try {
		const { getDocumentProxy, extractText } = await import("../_libs/unpdf.mjs").then((n) => n.t);
		const binary = Buffer.from(data.contentB64, "base64");
		if (binary.length < 5 || binary.subarray(0, 4).toString() !== "%PDF") return {
			ok: false,
			error: `${data.fileName} is not a PDF.`
		};
		const raw = (await extractText(await getDocumentProxy(new Uint8Array(binary)), { mergePages: true })).text;
		const text = (Array.isArray(raw) ? raw.join("\n") : String(raw ?? "")).replace(/\s+\n/g, "\n").trim();
		if (text.length < 20) return {
			ok: false,
			error: `${data.fileName} has no text layer. A scanned image cannot be read. Use the bank's text PDF.`
		};
		return {
			ok: true,
			fileName: data.fileName,
			text: text.slice(0, 4e4)
		};
	} catch {
		return {
			ok: false,
			error: `${data.fileName} could not be read. Use a text PDF from the bank, not a scan.`
		};
	}
});
//#endregion
export { addCharge_createServerFn_handler, addDocument_createServerFn_handler, createGuarantee_createServerFn_handler, decideApproval_createServerFn_handler, extractGuaranteePdf_createServerFn_handler, getBook_createServerFn_handler, getDocumentFile_createServerFn_handler, importGuarantees_createServerFn_handler, requestAdhoc_createServerFn_handler, saveAlert_createServerFn_handler, saveException_createServerFn_handler, saveFx_createServerFn_handler, saveRecon_createServerFn_handler, saveRelease_createServerFn_handler, saveRemark_createServerFn_handler, saveSettings_createServerFn_handler, submitAmendment_createServerFn_handler, submitMovement_createServerFn_handler, updateFd_createServerFn_handler };
