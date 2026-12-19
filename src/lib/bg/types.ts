export type Direction = "issued" | "received";

export type Role =
  | "cfo"
  | "treasury_head"
  | "finance_manager"
  | "operations"
  | "viewer";

export type Filters = {
  fy: string;
  asOf: string;
  currency: string;
  bankId: string;
  bgType: string;
  direction: string;
  projectId: string;
  department: string;
  status: string;
  expiryBucket: string;
  expiryMonth: string;
  party: string;
  q: string;
};

export const defaultFilters: Filters = {
  fy: "2026-27",
  asOf: "",
  currency: "INR",
  bankId: "all",
  bgType: "all",
  direction: "all",
  projectId: "all",
  department: "all",
  status: "all",
  expiryBucket: "all",
  expiryMonth: "",
  party: "",
  q: "",
};

export type Settings = {
  companyName: string;
  utilWarnPct: number;
  utilCriticalPct: number;
  maxBankConcentrationPct: number;
  maxProjectBgRatio: number;
  maxCollateralPct: number;
  highCommissionPct: number;
  maxBgTypePct: number;
  reminderDays: number[];
};

export type FxRow = { currency: string; rateInr: number; asOf: string };

export type BankRow = {
  id: string;
  name: string;
  shortName: string;
  branch: string;
};

export type ProjectRow = {
  id: string;
  name: string;
  code: string;
  department: string;
  contractValue: number;
  currency: string;
  clientName: string;
};

export type StaffRow = {
  id: string;
  name: string;
  roleKey: Role;
  department: string;
};

export type CounterpartyRow = { id: string; name: string; kind: string };

export type GuaranteeRow = {
  id: string;
  bgRef: string;
  direction: Direction;
  beneficiaryName: string;
  applicantName: string;
  counterpartyId: string | null;
  counterpartyName: string;
  bankId: string;
  bankName: string;
  bankShort: string;
  branch: string;
  bgType: string;
  purpose: string;
  projectId: string | null;
  projectName: string;
  department: string;
  originalAmount: number;
  currency: string;
  issueDate: string;
  effectiveDate: string;
  originalExpiry: string;
  originalClaimEnd: string;
  enforcementEnd: string;
  instrument: "paper" | "ebg";
  inForce: boolean;
  disputeSince: string | null;
  renewalStatus: string;
  originalDocStatus: string;
  marginMode: string;
  cashMarginAmount: number;
  marginPct: number;
  commissionRate: number | null;
  commissionFrequency: string | null;
  commissionBasis: string | null;
  staffId: string | null;
  staffName: string;
  remarks: string;
  alertExpiryDays: number;
  alertClaimDays: number;
  alertCommissionPct: number | null;
  requiredAmount: number | null;
  contractValue: number | null;
  advanceAmount: number;
  advanceRecovered: number;
  isDemo: boolean;
  createdOn: string;
};

export type AmendmentRow = {
  id: string;
  bgId: string;
  amendmentRef: string;
  kind: string;
  amendmentDate: string;
  effectiveDate: string;
  amountDelta: number;
  newExpiry: string | null;
  newClaimEnd: string | null;
  newBeneficiary: string | null;
  newPurpose: string | null;
  newContractRef: string | null;
  approvalStatus: string;
  makerName: string;
  checkerName: string;
  notes: string;
};

export type MovementRow = {
  id: string;
  bgId: string;
  txnDate: string;
  kind: string;
  amount: number;
  approvalStatus: string;
  notes: string;
  makerName: string;
  checkerName: string;
};

export type FacilityRow = {
  id: string;
  bankId: string;
  facility: string;
  sanctioned: number;
  adhoc: number;
  drawn: number;
  currency: string;
  validFrom: string;
  validTo: string;
  renewalDate: string | null;
  marginPct: number;
  commissionRate: number;
  commissionFrequency: string;
  commissionBasis: string;
  minCommission: number;
  supersededOn: string | null;
  notes: string;
};

export type FdRow = {
  id: string;
  fdNumber: string;
  bankId: string;
  bankName: string;
  principal: number;
  rate: number;
  startDate: string;
  maturityDate: string;
  lienAmount: number;
  linkedBgId: string | null;
  status: string;
  releaseRequestedOn: string | null;
  releasedOn: string | null;
  currency: string;
};

export type ChargeRow = {
  id: string;
  bgId: string | null;
  bankId: string;
  projectId: string | null;
  txnDate: string;
  kind: string;
  amountInr: number;
  notes: string;
};

export type AllocationRow = { bgId: string; projectId: string; sharePct: number };

export type ReleaseRow = {
  bgId: string;
  status: string;
  beneficiaryConfirmation: string;
  originalReturnStatus: string;
  dischargeRequestedOn: string | null;
  bankConfirmation: string;
  fdLienStatus: string;
  marginRefundStatus: string;
  actualReleaseDate: string | null;
  staffName: string;
  remarks: string;
};

export type EventRow = {
  id: string;
  bgId: string;
  eventDate: string;
  kind: string;
  amount: number | null;
  title: string;
  detail: string;
};

export type ApprovalRow = {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  status: string;
  makerRole: string;
  makerName: string;
  checkerRole: string | null;
  checkerName: string | null;
  beforeJson: string;
  afterJson: string;
  remarks: string;
  createdAt: string;
  decidedAt: string | null;
};

export type ReconRow = {
  id: string;
  bgId: string | null;
  bankId: string | null;
  bankName: string;
  source: string;
  externalRef: string;
  status: string;
  issue: string;
  bankAmount: number | null;
  bankExpiry: string | null;
  internalAmount: number | null;
  remarks: string;
  resolution: string;
};

export type NoteRow = {
  id: string;
  status: string;
  remarks: string;
  assignee: string;
};

export type AnticipatedRow = {
  id: string;
  projectId: string | null;
  projectName: string;
  bankId: string | null;
  bankName: string;
  bgType: string;
  amountInr: number;
  neededBy: string;
  purpose: string;
  status: string;
};

export type DocumentRow = {
  id: string;
  bgId: string;
  docType: string;
  title: string;
  fileName: string;
  notes: string;
  uploadedAt: string;
  hasFile: boolean;
};

export type AuditRow = {
  id: string;
  at: string;
  actorRole: string;
  actorName: string;
  action: string;
  entityType: string;
  entityId: string;
  detail: string;
};

export type Book = {
  today: string;
  refreshedAt: string;
  dbSource: string;
  settings: Settings;
  fx: FxRow[];
  banks: BankRow[];
  projects: ProjectRow[];
  staff: StaffRow[];
  counterparties: CounterpartyRow[];
  guarantees: GuaranteeRow[];
  amendments: AmendmentRow[];
  movements: MovementRow[];
  facilities: FacilityRow[];
  fds: FdRow[];
  charges: ChargeRow[];
  allocations: AllocationRow[];
  releases: ReleaseRow[];
  events: EventRow[];
  approvals: ApprovalRow[];
  reconciliations: ReconRow[];
  notes: NoteRow[];
  anticipated: AnticipatedRow[];
  documents: DocumentRow[];
  audit: AuditRow[];
};

export type Fact = {
  id: string;
  bgRef: string;
  direction: Direction;
  beneficiary: string;
  applicant: string;
  counterparty: string;
  bankId: string;
  bankName: string;
  bankShort: string;
  branch: string;
  bgType: string;
  purpose: string;
  projectId: string | null;
  projectName: string;
  projectIds: string[];
  department: string;
  currency: string;
  originalAmount: number;
  face: number;
  invoked: number;
  released: number;
  outstanding: number;
  outstandingInr: number;
  faceInr: number;
  issueDate: string;
  effectiveDate: string;
  expiry: string;
  claimEnd: string;
  enforcementEnd: string;
  instrument: "paper" | "ebg";
  exists: boolean;
  inForce: boolean;
  cancelled: boolean;
  closed: boolean;
  expired: boolean;
  disputed: boolean;
  daysToExpiry: number;
  daysToClaim: number;
  operational: string;
  contractual: string;
  claimStatus: string;
  renewalStatus: string;
  releaseLabel: string;
  releaseCode: string;
  pendingRelease: boolean;
  statusBucket: string;
  docStatus: string;
  marginPct: number;
  marginMode: string;
  cashInr: number;
  fdInr: number;
  collateralInr: number;
  annualizedInr: number;
  commissionRate: number;
  commissionFrequency: string;
  commissionBasis: string;
  staffName: string;
  staffId: string | null;
  alertExpiryDays: number;
  alertClaimDays: number;
  alertCommissionPct: number | null;
  remarks: string;
  requiredAmount: number | null;
  requiredInr: number | null;
  coveragePct: number | null;
  contractValue: number | null;
  advanceAmount: number;
  advanceRecovered: number;
  isDemo: boolean;
  countsAsExposure: boolean;
  originalDocStatus: string;
};

export type BankPosition = {
  bankId: string;
  name: string;
  shortName: string;
  sanctioned: number;
  adhoc: number;
  bgLimit: number;
  financialLimit: number;
  performanceLimit: number;
  bgUtil: number;
  financialUtil: number;
  performanceUtil: number;
  lcUtil: number;
  otherUtil: number;
  utilized: number;
  available: number;
  utilPct: number;
  bgHeadroom: number;
  financialHeadroom: number;
  performanceHeadroom: number;
  renewalDate: string | null;
  daysToRenewal: number | null;
  commissionRate: number;
  commissionFrequency: string;
  commissionBasis: string;
  marginPct: number;
  validTo: string | null;
  breached: boolean;
  warn: boolean;
  critical: boolean;
  sublimitBreach: boolean;
  bgCount: number;
  filteredExposure: number;
  concentrationPct: number;
};

export type ProjectCost = {
  projectId: string;
  name: string;
  code: string;
  department: string;
  clientName: string;
  contractInr: number;
  issuedInr: number;
  receivedInr: number;
  annualizedInr: number;
  actualChargesInr: number;
  cashInr: number;
  fdInr: number;
  bgCount: number;
  bgToContractPct: number;
  costRatioPct: number;
  high: boolean;
};

export type ExceptionItem = {
  id: string;
  priority: "critical" | "high" | "medium" | "low";
  category: string;
  bgId: string | null;
  bgRef: string;
  bankId: string | null;
  bankName: string;
  projectId: string | null;
  projectName: string;
  department: string;
  bgType: string;
  impactInr: number;
  deadline: string;
  staffName: string;
  action: string;
  status: string;
  remarks: string;
  assignee: string;
};

export type CockpitItem = {
  id: string;
  kind: string;
  title: string;
  detail: string;
  when: string;
  href: string;
  tone: "info" | "warn" | "bad";
};
