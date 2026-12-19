-- Ceigall Infra, India — demonstration bank-guarantee book. Amounts are INR.
-- All seeded rows are sample records (is_demo = true), not live bank data.

create table if not exists app_settings (
  id int primary key,
  company_name text not null,
  util_warn_pct numeric not null,
  util_critical_pct numeric not null,
  max_bank_concentration_pct numeric not null,
  max_project_bg_ratio numeric not null,
  max_collateral_pct numeric not null,
  high_commission_pct numeric not null,
  max_bg_type_pct numeric not null,
  reminder_days text not null
);

create table if not exists fx_rates (
  currency text not null,
  rate_inr numeric not null,
  as_of date not null,
  primary key (currency, as_of)
);

create table if not exists banks (
  id text primary key,
  name text not null,
  short_name text not null,
  branch text not null
);

create table if not exists projects (
  id text primary key,
  name text not null,
  code text not null,
  department text not null,
  contract_value numeric not null,
  currency text not null default 'INR',
  client_name text not null default ''
);

create table if not exists staff (
  id text primary key,
  display_name text not null,
  role_key text not null,
  department text not null
);

create table if not exists counterparties (
  id text primary key,
  name text not null,
  kind text not null
);

create table if not exists guarantees (
  id text primary key,
  bg_ref text not null unique,
  direction text not null,
  beneficiary_name text not null,
  applicant_name text not null,
  counterparty_id text references counterparties (id),
  bank_id text not null references banks (id),
  branch text not null,
  bg_type text not null,
  purpose text not null,
  project_id text references projects (id),
  department text not null,
  original_amount numeric not null,
  currency text not null,
  issue_date date not null,
  effective_date date not null,
  original_expiry date not null,
  original_claim_end date not null,
  in_force boolean not null default false,
  dispute_since date,
  renewal_status text not null default 'not_due',
  original_doc_status text not null default 'with_beneficiary',
  margin_mode text not null default 'none',
  cash_margin_amount numeric not null default 0,
  margin_pct numeric not null default 0,
  commission_rate numeric,
  commission_frequency text,
  commission_basis text,
  staff_id text references staff (id),
  remarks text not null default '',
  required_amount numeric,
  contract_value numeric,
  advance_amount numeric not null default 0,
  advance_recovered numeric not null default 0,
  is_demo boolean not null default true,
  created_on date not null
);

create table if not exists bg_allocations (
  bg_id text not null references guarantees (id),
  project_id text not null references projects (id),
  share_pct numeric not null,
  primary key (bg_id, project_id)
);

create table if not exists amendments (
  id text primary key,
  bg_id text not null references guarantees (id),
  amendment_ref text not null,
  kind text not null,
  amendment_date date not null,
  effective_date date not null,
  amount_delta numeric not null default 0,
  new_expiry date,
  new_claim_end date,
  new_beneficiary text,
  new_purpose text,
  new_contract_ref text,
  approval_status text not null,
  maker_name text not null default '',
  checker_name text not null default '',
  notes text not null default ''
);

create table if not exists bg_movements (
  id text primary key,
  bg_id text not null references guarantees (id),
  txn_date date not null,
  kind text not null,
  amount numeric not null,
  approval_status text not null,
  notes text not null default '',
  maker_name text not null default '',
  checker_name text not null default ''
);

create table if not exists bank_facilities (
  id text primary key,
  bank_id text not null references banks (id),
  facility text not null,
  sanctioned numeric not null,
  adhoc numeric not null default 0,
  drawn numeric not null default 0,
  currency text not null default 'INR',
  valid_from date not null,
  valid_to date not null,
  renewal_date date,
  margin_pct numeric not null default 0,
  commission_rate numeric not null default 0,
  commission_frequency text not null default 'quarterly',
  commission_basis text not null default 'outstanding',
  min_commission numeric not null default 0,
  superseded_on date,
  notes text not null default ''
);

create table if not exists fixed_deposits (
  id text primary key,
  fd_number text not null unique,
  bank_id text not null references banks (id),
  principal numeric not null,
  rate numeric not null,
  start_date date not null,
  maturity_date date not null,
  lien_amount numeric not null,
  linked_bg_id text references guarantees (id),
  status text not null,
  release_requested_on date,
  released_on date,
  currency text not null default 'INR'
);

create table if not exists commission_txns (
  id text primary key,
  bg_id text references guarantees (id),
  bank_id text not null references banks (id),
  project_id text references projects (id),
  txn_date date not null,
  kind text not null,
  amount_inr numeric not null,
  notes text not null default ''
);

create table if not exists release_cases (
  bg_id text primary key references guarantees (id),
  status text not null,
  beneficiary_confirmation text not null default 'pending',
  original_return_status text not null default 'pending',
  discharge_requested_on date,
  bank_confirmation text not null default 'pending',
  fd_lien_status text not null default 'not_applicable',
  margin_refund_status text not null default 'not_applicable',
  actual_release_date date,
  staff_name text not null default '',
  remarks text not null default ''
);

create table if not exists bg_events (
  id text primary key,
  bg_id text not null references guarantees (id),
  event_date date not null,
  kind text not null,
  amount numeric,
  title text not null,
  detail text not null default ''
);

create table if not exists approvals (
  id text primary key,
  entity_type text not null,
  entity_id text not null,
  action text not null,
  status text not null,
  maker_role text not null,
  maker_name text not null,
  checker_role text,
  checker_name text,
  before_json text not null default '',
  after_json text not null default '',
  remarks text not null default '',
  created_at timestamptz not null default now(),
  decided_at timestamptz
);

create table if not exists audit_logs (
  id text primary key,
  at timestamptz not null default now(),
  actor_role text not null,
  actor_name text not null,
  action text not null,
  entity_type text not null default '',
  entity_id text not null default '',
  detail text not null default ''
);

create table if not exists reconciliations (
  id text primary key,
  bg_id text references guarantees (id),
  bank_id text references banks (id),
  source text not null,
  external_ref text not null default '',
  status text not null,
  issue text not null,
  bank_amount numeric,
  bank_expiry date,
  internal_amount numeric,
  remarks text not null default '',
  resolution text not null default ''
);

create table if not exists exception_notes (
  id text primary key,
  status text not null default 'open',
  remarks text not null default '',
  assignee text not null default ''
);

create table if not exists anticipated_bgs (
  id text primary key,
  project_id text references projects (id),
  bank_id text references banks (id),
  bg_type text not null,
  amount_inr numeric not null,
  needed_by date not null,
  purpose text not null,
  status text not null default 'open'
);

create table if not exists bg_documents (
  id text primary key,
  bg_id text not null references guarantees (id),
  doc_type text not null,
  title text not null,
  file_name text not null default '',
  notes text not null default '',
  content_b64 text,
  uploaded_at timestamptz not null default now()
);

create index if not exists guarantees_bank_idx on guarantees (bank_id);
create index if not exists guarantees_project_idx on guarantees (project_id);
create index if not exists amendments_bg_idx on amendments (bg_id);
create index if not exists movements_bg_idx on bg_movements (bg_id);
create index if not exists charges_date_idx on commission_txns (txn_date);

insert into app_settings (
  id, company_name, util_warn_pct, util_critical_pct, max_bank_concentration_pct,
  max_project_bg_ratio, max_collateral_pct, high_commission_pct, max_bg_type_pct, reminder_days
) values (
  1, 'Ceigall Infra', 80, 90, 35, 15, 25, 1.50, 40, '90,60,30,7'
) on conflict (id) do nothing;

insert into fx_rates (currency, rate_inr, as_of) values
  ('INR', 1, '2026-03-31'),
  ('USD', 83.10, '2026-03-31'),
  ('EUR', 90.20, '2026-03-31'),
  ('GBP', 105.40, '2026-03-31'),
  ('AED', 22.63, '2026-03-31'),
  ('USD', 84.20, '2026-12-01'),
  ('EUR', 91.40, '2026-12-01'),
  ('GBP', 106.80, '2026-12-01'),
  ('AED', 22.93, '2026-12-01')
on conflict (currency, as_of) do nothing;

insert into banks (id, name, short_name, branch) values
  ('sbi', 'State Bank of India', 'SBI', 'Corporate, New Delhi'),
  ('hdfc', 'HDFC Bank', 'HDFC', 'Treasury, Gurugram'),
  ('icici', 'ICICI Bank', 'ICICI', 'Connaught Place, New Delhi'),
  ('axis', 'Axis Bank', 'Axis', 'Fort, Mumbai'),
  ('bob', 'Bank of Baroda', 'BoB', 'Alkapuri, Vadodara'),
  ('scb', 'Standard Chartered', 'SCB', 'DLF Cyber City, Gurugram')
on conflict (id) do nothing;

insert into projects (id, name, code, department, contract_value, currency, client_name) values
  ('nh48', 'NH-48 Package 4', 'NH48-P4', 'Highways', 8400000000, 'INR', 'National Highways Authority'),
  ('dmrc', 'DMRC Depot Civil', 'DMRC-DC', 'Metro', 3100000000, 'INR', 'Delhi Metro Rail Corporation'),
  ('bhadla', 'Bhadla Solar BOS', 'BHADLA', 'Renewables', 1900000000, 'INR', 'Solar Energy Corporation'),
  ('mundra', 'Mundra Berth 7', 'MUN-B7', 'Ports', 4600000000, 'INR', 'Mundra Seaport Authority'),
  ('noida', 'Noida DC-2 Fitout', 'NDC-2', 'Data Centres', 1250000000, 'INR', 'Noida Data Parks'),
  ('pune', 'Pune Depot Shed', 'PUNE-DS', 'Highways', 80000000, 'INR', 'Pune Municipal Works'),
  ('corp', 'Corporate / unallocated', 'CORP', 'Corporate Treasury', 0, 'INR', 'Ceigall Infra')
on conflict (id) do nothing;

insert into staff (id, display_name, role_key, department) values
  ('st-cfo', 'Ananya Rao', 'cfo', 'Finance'),
  ('st-th', 'Vikram Sethi', 'treasury_head', 'Treasury'),
  ('st-fm', 'Meera Iyer', 'finance_manager', 'Finance'),
  ('st-op', 'Rohan Das', 'operations', 'Treasury Ops'),
  ('st-vw', 'Leela Krishnan', 'viewer', 'Management')
on conflict (id) do nothing;

insert into counterparties (id, name, kind) values
  ('cp-nhai', 'National Highways Authority', 'beneficiary'),
  ('cp-dmrc', 'Delhi Metro Rail Corporation', 'beneficiary'),
  ('cp-seci', 'Solar Energy Corporation', 'beneficiary'),
  ('cp-mundra', 'Mundra Seaport Authority', 'beneficiary'),
  ('cp-noida', 'Noida Data Parks', 'beneficiary'),
  ('cp-pune', 'Pune Municipal Works', 'beneficiary'),
  ('cp-cbic', 'Central Indirect Tax Authority', 'beneficiary'),
  ('cp-kaveri', 'Kaveri Earthworks', 'vendor'),
  ('cp-sagar', 'Sagar Piling Co', 'vendor'),
  ('cp-aravali', 'Aravali Electricals', 'vendor'),
  ('cp-narmada', 'Narmada Cement', 'vendor'),
  ('cp-deccan', 'Deccan Steel', 'vendor'),
  ('cp-hvac', 'Himalayan HVAC', 'vendor'),
  ('cp-glass', 'Godavari Glass', 'vendor'),
  ('cp-tapi', 'Tapi Interiors', 'vendor'),
  ('cp-yamuna', 'Yamuna Cables', 'vendor'),
  ('cp-krishna', 'Krishna Scaffolding', 'vendor')
on conflict (id) do nothing;

-- direction, amounts in original currency. in_force false means not yet approved.
insert into guarantees (
  id, bg_ref, direction, beneficiary_name, applicant_name, counterparty_id, bank_id, branch,
  bg_type, purpose, project_id, department, original_amount, currency, issue_date, effective_date,
  original_expiry, original_claim_end, in_force, dispute_since, renewal_status, original_doc_status,
  margin_mode, cash_margin_amount, margin_pct, commission_rate, commission_frequency, commission_basis,
  staff_id, remarks, required_amount, contract_value, advance_amount, advance_recovered, is_demo, created_on
) values
  ('bg1','BG/SBI/2024/118','issued','National Highways Authority','Ceigall Infra','cp-nhai','sbi','Corporate, New Delhi','performance','Performance security for NH-48 Package 4','nh48','Highways',185000000,'INR','2024-11-02','2024-11-02','2027-03-31','2027-09-30',true,null,'not_due','with_beneficiary','fd',0,10,null,null,null,'st-th','FD lien covers the contractual 10% margin. Original BG lodged with NHAI.',null,null,0,0,true,'2024-11-02'),
  ('bg2','BG/SBI/2025/044','issued','National Highways Authority','Ceigall Infra','cp-nhai','sbi','Corporate, New Delhi','financial','Financial BG against retention release on NH-48','nh48','Highways',120000000,'INR','2025-01-15','2025-01-15','2026-12-31','2027-03-31',true,null,'in_progress','with_beneficiary','cash',18000000,15,null,null,null,'st-fm','Cash margin 15% debited to the SBI current account. Renewal file is with the bank.',null,null,0,0,true,'2025-01-15'),
  ('bg3','BG/SBI/2025/091','issued','Delhi Metro Rail Corporation','Ceigall Infra','cp-dmrc','sbi','Corporate, New Delhi','advance','Advance payment guarantee for depot civil works','dmrc','Metro',84000000,'INR','2025-06-01','2025-06-01','2027-06-30','2027-12-31',true,null,'not_due','with_beneficiary','none',0,0,null,null,null,'st-op','Enhanced by approved amendment AMD-091-1 in August 2026. Original face is preserved.',null,null,0,0,true,'2025-06-01'),
  ('bg4','BG/SBI/2023/210','issued','National Highways Authority','Ceigall Infra','cp-nhai','sbi','Corporate, New Delhi','security','Security deposit for mobilization on an earlier NH-48 slice','nh48','Highways',32000000,'INR','2023-08-01','2023-08-01','2026-08-01','2026-11-01',true,null,'waived','with_beneficiary','none',0,0,null,null,null,'st-op','Contractually expired and the claim period has also ended. Not closed until NHAI confirms discharge.',null,null,0,0,true,'2023-08-01'),
  ('bg5','BG/HDFC/2025/012','issued','Mundra Seaport Authority','Ceigall Infra','cp-mundra','hdfc','Treasury, Gurugram','performance','Performance BG for Berth 7 marine and civil package','mundra','Ports',157500000,'INR','2025-04-18','2025-04-18','2027-01-20','2027-07-20',true,null,'due','with_beneficiary','fd',0,10,null,null,null,'st-th','Renewal decision required before 20 January 2027.',null,null,0,0,true,'2025-04-18'),
  ('bg6','BG/HDFC/2025/033','issued','Solar Energy Corporation','Ceigall Infra','cp-seci','hdfc','Treasury, Gurugram','bid','Bid bond for Bhadla BOS tender','bhadla','Renewables',15000000,'INR','2025-09-01','2025-09-01','2027-01-05','2027-04-05',true,null,'due','with_beneficiary','cash',750000,5,null,null,null,'st-fm','EMD-style bid bond. Convert or release once the award is final.',null,null,0,0,true,'2025-09-01'),
  ('bg7','BG/HDFC/2024/188','issued','Mundra Seaport Authority','Ceigall Infra','cp-mundra','hdfc','Treasury, Gurugram','financial','Financial BG for milestone retention on Berth 7','mundra','Ports',96000000,'INR','2024-12-10','2024-12-10','2027-09-30','2028-03-31',true,null,'not_due','with_beneficiary','none',0,0,null,null,null,'st-fm','Partial contractual reduction of 2 crore on 1 Oct 2026. Original 9.60 crore is unchanged.',null,null,0,0,true,'2024-12-10'),
  ('bg8','BG/HDFC/2026/007','issued','Central Indirect Tax Authority','Ceigall Infra','cp-cbic','hdfc','Treasury, Gurugram','customs','Customs continuity bond for project imports','corp','Corporate Treasury',22500000,'INR','2026-05-02','2026-05-02','2027-04-15','2027-07-15',true,null,'not_due','with_bank','none',0,0,null,null,null,'st-op','Issued after 31 March 2026, so it is outside the previous year-end book.',null,null,0,0,true,'2026-05-02'),
  ('bg9','BG/ICICI/2025/055','issued','Noida Data Parks','Ceigall Infra','cp-noida','icici','Connaught Place, New Delhi','performance','Performance security for DC-2 fitout','noida','Data Centres',68000000,'INR','2025-07-22','2025-07-22','2027-02-28','2027-08-31',true,null,'due','with_beneficiary','none',0,5,null,null,null,'st-th','Margin clause is 5% but the cash debit has not been evidenced. See exceptions.',null,null,0,0,true,'2025-07-22'),
  ('bg10','BG/ICICI/2025/070','issued','Solar Energy Corporation','Ceigall Infra','cp-seci','icici','Connaught Place, New Delhi','advance','Advance BG against Bhadla mobilisation','bhadla','Renewables',41000000,'INR','2025-03-12','2025-03-12','2026-11-15','2027-02-15',true,null,'waived','with_beneficiary','none',0,0,null,null,null,'st-op','Expiry has passed. Claim period is still open, so the BG is not closed and not released.',null,null,0,0,true,'2025-03-12'),
  ('bg11','BG/ICICI/2024/099','issued','Delhi Metro Rail Corporation','Ceigall Infra','cp-dmrc','icici','Connaught Place, New Delhi','financial','Financial BG invoked in part against a delayed milestone','dmrc','Metro',55000000,'INR','2024-09-01','2024-09-01','2027-12-31','2028-03-31',true,null,'not_due','with_beneficiary','none',0,0,null,null,null,'st-fm','Partial invocation of 80 lakh on 12 Sep 2026. Remaining exposure stays on the limit.',null,null,0,0,true,'2024-09-01'),
  ('bg12','BG/AXIS/2025/021','issued','National Highways Authority','Ceigall Infra','cp-nhai','axis','Fort, Mumbai','performance','Performance BG shared across NH-48 and a metro interface','nh48','Highways',112000000,'INR','2025-02-14','2025-02-14','2027-05-31','2027-11-30',true,null,'not_due','with_beneficiary','cash',11200000,10,null,null,null,'st-th','Allocated 60% NH-48 and 40% DMRC depot interface. Cash margin is not an FD.',null,null,0,0,true,'2025-02-14'),
  ('bg13','BG/AXIS/2025/040','issued','Mundra Seaport Authority','Ceigall Infra','cp-mundra','axis','Fort, Mumbai','financial','Financial BG for port authority liquidated damages cover','mundra','Ports',74000000,'INR','2025-05-20','2025-05-20','2027-01-31','2027-04-30',true,null,'due','with_beneficiary','fd',0,10,null,null,null,'st-fm','Linked FD matures on 10 January 2027, before the BG expiry.',null,null,0,0,true,'2025-05-20'),
  ('bg14','BG/AXIS/2026/003','issued','Mundra Seaport Authority','Ceigall Infra','cp-mundra','axis','Fort, Mumbai','bid','Bid bond for a variation package at Berth 7','mundra','Ports',9500000,'INR','2026-06-01','2026-06-01','2026-12-28','2027-03-28',true,null,'in_progress','with_beneficiary','none',0,0,null,null,null,'st-op','Expires within 30 days. Not in the 31 March 2026 book.',null,null,0,0,true,'2026-06-01'),
  ('bg15','BG/AXIS/2024/150','issued','Delhi Metro Rail Corporation','Ceigall Infra','cp-dmrc','axis','Fort, Mumbai','security','Security deposit BG, original instrument not yet returned','dmrc','Metro',28000000,'INR','2024-06-15','2024-06-15','2026-10-01','2027-01-01',true,null,'waived','with_beneficiary','none',0,0,null,null,null,'st-op','Expired. Claim period still open. Original BG awaited from DMRC.',null,null,0,0,true,'2024-06-15'),
  ('bg16','BG/BOB/2025/008','issued','National Highways Authority','Ceigall Infra','cp-nhai','bob','Alkapuri, Vadodara','performance','Performance BG for a state PSU road maintenance slice','nh48','Highways',46000000,'INR','2025-08-01','2025-08-01','2026-08-31','2027-02-28',true,null,'renewed','with_beneficiary','fd',0,10,null,null,null,'st-fm','Renewed in July 2026. As of 31 March 2026 the expiry was still 31 Aug 2026.',null,null,0,0,true,'2025-08-01'),
  ('bg17','BG/BOB/2025/019','issued','National Highways Authority','Ceigall Infra','cp-nhai','bob','Alkapuri, Vadodara','advance','Advance BG. Margin percent is recorded but no cash or FD is linked.','nh48','Highways',33000000,'INR','2025-10-09','2025-10-09','2027-03-15','2027-06-15',true,null,'not_due','with_beneficiary','none',0,10,null,null,null,'st-op','Collateral setup is incomplete. Bank advice also quotes a different expiry — see reconciliation.',null,null,0,0,true,'2025-10-09'),
  ('bg18','BG/SCB/2025/004','issued','Mundra Seaport Authority','Ceigall Infra','cp-mundra','scb','DLF Cyber City, Gurugram','financial','Financial BG for imported equipment retention','mundra','Ports',101040000,'INR','2025-11-20','2025-11-20','2027-06-30','2027-12-31',true,null,'not_due','with_beneficiary','none',0,0,null,null,null,'st-th','Booked in INR. Commission 1.75% is above policy.',null,null,0,0,true,'2025-11-20'),
  ('bg19','BG/SBI/2022/077','issued','Delhi Metro Rail Corporation','Ceigall Infra','cp-dmrc','sbi','Corporate, New Delhi','performance','Legacy performance BG fully released in June 2026','dmrc','Metro',60000000,'INR','2022-12-01','2022-12-01','2026-05-31','2026-08-31',true,null,'renewed','returned','fd',0,10,null,null,null,'st-th','Outstanding became nil on release. The linked FD lien was never removed.',null,null,0,0,true,'2022-12-01'),
  ('bg20','BG/HDFC/2026/011','issued','Noida Data Parks','Ceigall Infra','cp-noida','hdfc','Treasury, Gurugram','performance','Performance BG for DC-2 electrical package','noida','Data Centres',39000000,'INR','2026-04-20','2026-04-20','2027-11-30','2028-05-31',true,null,'not_due','with_beneficiary','none',0,0,null,null,null,'st-fm','A pending amendment would extend expiry. Current reporting still uses 30 Nov 2027.',null,null,0,0,true,'2026-04-20'),
  ('bg21','BG/ICICI/2026/014','issued','Central Indirect Tax Authority','Ceigall Infra','cp-cbic','icici','Connaught Place, New Delhi','customs','Customs BG under dispute on classification','corp','Corporate Treasury',18000000,'INR','2026-08-12','2026-08-12','2027-07-31','2027-10-31',true,'2026-10-05','not_due','with_bank','none',0,0,null,null,null,'st-th','Disputed from 5 Oct 2026. Still outstanding. Not treated as invoked or closed.',null,null,0,0,true,'2026-08-12'),
  ('bg22','BG/SBI/2025/102','issued','Solar Energy Corporation','Ceigall Infra','cp-seci','sbi','Corporate, New Delhi','other','Retention BG for Bhadla inverter yard','bhadla','Renewables',21500000,'INR','2025-12-02','2025-12-02','2027-02-10','2027-05-10',true,null,'due','with_beneficiary','none',0,0,null,null,null,null,'No owner assigned. Bank advice amount differs by 10 lakh — see reconciliation.',null,null,0,0,true,'2025-12-02'),
  ('bg23','BG/BOB/2024/044','issued','Pune Municipal Works','Ceigall Infra','cp-pune','bob','Alkapuri, Vadodara','bid','Bid bond cancelled before award','pune','Highways',25000000,'INR','2024-11-11','2024-11-11','2026-02-28','2026-05-31',true,null,'waived','returned','none',0,0,null,null,null,'st-op','Cancelled on 1 Feb 2026. Excluded from exposure before and after 31 March 2026.',null,null,0,0,true,'2024-11-11'),
  ('bg24','BG/AXIS/2025/088','issued','Noida Data Parks','Ceigall Infra','cp-noida','axis','Fort, Mumbai','performance','Performance BG with mixed cash and FD collateral','noida','Data Centres',51000000,'INR','2025-06-30','2025-06-30','2028-01-31','2028-07-31',true,null,'not_due','with_beneficiary','mixed',2100000,10,null,null,null,'st-fm','Collateral is 21 lakh cash plus a 30 lakh FD. They are not the same deposit.',null,null,0,0,true,'2025-06-30'),
  ('bg25','BG/SCB/2026/002','issued','Mundra Seaport Authority','Ceigall Infra','cp-mundra','scb','DLF Cyber City, Gurugram','advance','Advance payment guarantee for imported cranes','mundra','Ports',36560000,'INR','2026-07-01','2026-07-01','2027-03-20','2027-09-20',true,null,'due','with_beneficiary','none',0,0,null,null,null,'st-th','Issued after March 2026. Booked in INR.',null,null,0,0,true,'2026-07-01'),
  ('bg26','BG/SBI/2025/140','issued','Mundra Seaport Authority','Ceigall Infra','cp-mundra','sbi','Corporate, New Delhi','performance','Additional performance BG for port equipment erection','mundra','Ports',150000000,'INR','2025-09-12','2025-09-12','2027-08-15','2028-02-15',true,null,'not_due','with_beneficiary','fd',0,10,null,null,null,'st-th','Large single-bank exposure. Counts toward the SBI concentration policy.',null,null,0,0,true,'2025-09-12'),
  ('bg27','BG/SBI/2026/019','issued','National Highways Authority','Ceigall Infra','cp-nhai','sbi','Corporate, New Delhi','bid','New bid bond awaiting checker approval','nh48','Highways',7500000,'INR','2026-12-10','2026-12-10','2027-04-30','2027-07-31',false,null,'not_due','not_lodged','none',0,0,null,null,null,'st-fm','Maker submitted. Not in exposure until a different checker approves.',null,null,0,0,true,'2026-12-10'),
  ('bg28','BG/ICICI/2025/120','issued','Mundra Seaport Authority','Ceigall Infra','cp-mundra','icici','Connaught Place, New Delhi','security','Security deposit expiring 20 December 2026','mundra','Ports',14000000,'INR','2025-12-20','2025-12-20','2026-12-20','2027-03-20',true,null,'in_progress','with_beneficiary','none',0,0,null,null,null,'st-op','Critical expiry inside 7 days of 14 December 2026. Claim period runs to 20 March 2027.',null,null,0,0,true,'2025-12-20'),
  ('bg29','BG/AXIS/2026/016','issued','Pune Municipal Works','Ceigall Infra','cp-pune','axis','Fort, Mumbai','performance','Performance BG that is large relative to a small contract','pune','Highways',24000000,'INR','2026-03-02','2026-03-02','2027-04-30','2027-10-31',true,null,'not_due','with_beneficiary','none',0,0,null,null,null,'st-fm','BG-to-contract ratio is above the 15% policy. Issued before 31 March 2026.',null,null,0,0,true,'2026-03-02'),
  ('bgdup','BG/SBI/2025/044-DUP','issued','National Highways Authority','Ceigall Infra','cp-nhai','sbi','Corporate, New Delhi','financial','Possible duplicate of BG/SBI/2025/044 captured from a scanned advice','nh48','Highways',120000000,'INR','2025-01-15','2025-01-15','2026-12-31','2027-03-31',false,null,'not_due','not_lodged','none',0,0,null,null,null,'st-op','Held out of force. Same bank, beneficiary, amount and expiry as BG/SBI/2025/044.',null,null,0,0,true,'2026-12-01'),
  ('r1','RBG/SBI/2025/501','received','Ceigall Infra','Kaveri Earthworks','cp-kaveri','sbi','Vendor bank — SBI Bhopal','performance','Vendor performance BG for NH-48 earthworks','nh48','Highways',92000000,'INR','2025-05-01','2025-05-01','2027-02-15','2027-08-15',true,null,'due','with_us','none',0,0,null,null,null,'st-op','Received BG. Does not consume Ceigall Infra bank limits. Cover is short of the 10 crore contract requirement.',100000000,420000000,0,0,true,'2025-05-01'),
  ('r2','RBG/HDFC/2025/214','received','Ceigall Infra','Sagar Piling Co','cp-sagar','hdfc','Vendor bank — HDFC Surat','advance','Advance BG from the piling subcontractor','mundra','Ports',35000000,'INR','2025-08-15','2025-08-15','2027-06-30','2027-09-30',true,null,'not_due','with_us','none',0,0,null,null,null,'st-fm','Advance of 5 crore, recovered 3.20 crore. BG matches the required amount.',35000000,180000000,50000000,32000000,true,'2025-08-15'),
  ('r3','RBG/ICICI/2025/088','received','Ceigall Infra','Aravali Electricals','cp-aravali','icici','Vendor bank — ICICI Jaipur','performance','Electrical subcontractor performance BG, below requirement','dmrc','Metro',60000000,'INR','2025-04-02','2025-04-02','2027-01-08','2027-07-08',true,null,'due','with_us','none',0,0,null,null,null,'st-th','Protection expires in January. Required cover is 8 crore against 6 crore received.',80000000,260000000,0,0,true,'2025-04-02'),
  ('r4','RBG/BOB/2025/033','received','Ceigall Infra','Narmada Cement','cp-narmada','bob','Vendor bank — BoB Bharuch','security','Cement supply security deposit','bhadla','Renewables',12500000,'INR','2025-09-20','2025-09-20','2027-09-01','2027-12-01',true,null,'not_due','with_us','none',0,0,null,null,null,'st-op','Coverage matches the subcontract.',12500000,90000000,0,0,true,'2025-09-20'),
  ('r5','RBG/AXIS/2024/310','received','Ceigall Infra','Deccan Steel','cp-deccan','axis','Vendor bank — Axis Pune','financial','Steel supplier financial BG. Expiry passed, claim period open.','nh48','Highways',48000000,'INR','2024-10-01','2024-10-01','2026-11-30','2027-01-30',true,null,'waived','with_us','none',0,0,null,null,null,'st-fm','Do not treat claim-period completion as a return of the instrument. Renewal or claim decision is still open.',48000000,210000000,0,0,true,'2024-10-01'),
  ('r6','RBG/HDFC/2026/044','received','Ceigall Infra','Himalayan HVAC','cp-hvac','hdfc','Vendor bank — HDFC Chandigarh','performance','HVAC performance BG above the required amount','noida','Data Centres',24000000,'INR','2026-05-18','2026-05-18','2027-05-01','2027-11-01',true,null,'not_due','with_us','none',0,0,null,null,null,'st-op','Surplus cover versus a 2 crore requirement.',20000000,70000000,0,0,true,'2026-05-18'),
  ('r7','RBG/SBI/2026/090','received','Ceigall Infra','Godavari Glass','cp-glass','sbi','Vendor bank — SBI Hyderabad','bid','Bid security from a facade vendor','mundra','Ports',4000000,'INR','2026-06-20','2026-06-20','2027-01-25','2027-04-25',true,null,'due','with_us','none',0,0,null,null,null,'st-op','Matched bid security.',4000000,4000000,0,0,true,'2026-06-20'),
  ('r8','RBG/ICICI/2025/144','received','Ceigall Infra','Tapi Interiors','cp-tapi','icici','Vendor bank — ICICI Nashik','performance','Interiors performance BG well below the required cover','dmrc','Metro',9000000,'INR','2025-11-01','2025-11-01','2027-03-01','2027-06-01',true,null,'not_due','with_us','none',0,0,null,null,null,'st-fm','Shortfall against a 1.50 crore requirement.',15000000,48000000,0,0,true,'2025-11-01'),
  ('r9','RBG/BOB/2024/012','received','Ceigall Infra','Krishna Scaffolding','cp-krishna','bob','Vendor bank — BoB Nagpur','performance','Returned to the vendor after final measurement','nh48','Highways',15000000,'INR','2024-02-01','2024-02-01','2026-05-15','2026-08-15',true,null,'renewed','returned','none',0,0,null,null,null,'st-op','Fully returned on 1 June 2026. Still in the 31 March 2026 received book.',15000000,15000000,0,0,true,'2024-02-01'),
  ('r10','RBG/HDFC/2025/188','received','Ceigall Infra','Yamuna Cables','cp-yamuna','hdfc','Vendor bank — HDFC Noida','performance','Cable supply performance BG coming up for renewal','bhadla','Renewables',21000000,'INR','2025-07-07','2025-07-07','2027-08-01','2028-01-31',true,null,'due','with_us','none',0,0,null,null,null,'st-th','Renewal with the vendor should be requested 90 days before August 2027.',21000000,110000000,0,0,true,'2025-07-07')
on conflict (id) do nothing;

insert into bg_allocations (bg_id, project_id, share_pct) values
  ('bg12', 'nh48', 60),
  ('bg12', 'dmrc', 40)
on conflict (bg_id, project_id) do nothing;

insert into amendments (
  id, bg_id, amendment_ref, kind, amendment_date, effective_date, amount_delta, new_expiry, new_claim_end,
  new_beneficiary, new_purpose, new_contract_ref, approval_status, maker_name, checker_name, notes
) values
  ('am3','bg3','AMD-091-1','amount_enhancement','2026-08-10','2026-08-15',20000000,null,null,null,null,'DMRC/DEPOT/VAR-4','approved','Meera Iyer','Vikram Sethi','Enhancement of 2 crore. Ignored when the book is reconstructed as of 31 March 2026.'),
  ('am20','bg20','AMD-011-1','expiry_extension','2026-12-08','2026-12-15',0,'2028-05-31','2028-11-30',null,null,null,'pending','Meera Iyer','','Checker has not approved. Dashboard still uses the original expiry.'),
  ('am16','bg16','REN-008-1','expiry_extension','2026-07-01','2026-07-01',0,'2027-08-31','2028-02-29',null,null,null,'approved','Rohan Das','Ananya Rao','Renewal already reflected in the original seeded expiry. Kept so the history tab shows the renewal.')
on conflict (id) do nothing;

insert into bg_movements (
  id, bg_id, txn_date, kind, amount, approval_status, notes, maker_name, checker_name
) values
  ('mv7','bg7','2026-10-01','partial_release',20000000,'approved','Contractual reduction. Original face remains 9.60 crore.','Meera Iyer','Vikram Sethi'),
  ('mv11','bg11','2026-09-12','partial_invocation',8000000,'approved','Partial invocation by DMRC. Remaining BG stays live.','Vikram Sethi','Ananya Rao'),
  ('mv19','bg19','2026-06-18','full_release',60000000,'approved','Beneficiary discharge and bank release. FD lien was not removed.','Rohan Das','Vikram Sethi'),
  ('mv23','bg23','2026-02-01','cancellation',25000000,'approved','Cancelled before award. Out of exposure from this date.','Meera Iyer','Ananya Rao'),
  ('mv9','r9','2026-06-01','full_release',15000000,'approved','Original received BG returned to Krishna Scaffolding.','Rohan Das','Meera Iyer')
on conflict (id) do nothing;

insert into bank_facilities (
  id, bank_id, facility, sanctioned, adhoc, drawn, currency, valid_from, valid_to, renewal_date,
  margin_pct, commission_rate, commission_frequency, commission_basis, min_commission, superseded_on, notes
) values
  ('sbi-nfb-old','sbi','overall_nfb',2000000000,0,0,'INR','2025-04-01','2027-03-31','2026-03-15',10,0.85,'quarterly','outstanding',0,'2026-04-01','Previous year line. Used when the book is viewed as of 31 March 2026.'),
  ('sbi-nfb','sbi','overall_nfb',2500000000,0,0,'INR','2026-04-01','2027-03-31','2027-02-15',10,0.85,'quarterly','outstanding',0,null,'Current sanctioned non-fund line.'),
  ('sbi-bg','sbi','bg',2000000000,0,0,'INR','2025-04-01','2027-03-31','2027-02-15',10,0.85,'quarterly','outstanding',0,null,''),
  ('sbi-fin','sbi','financial_bg',800000000,0,0,'INR','2025-04-01','2027-03-31','2027-02-15',15,0.90,'quarterly','outstanding',0,null,''),
  ('sbi-perf','sbi','performance_bg',1400000000,0,0,'INR','2025-04-01','2027-03-31','2027-02-15',10,0.80,'quarterly','outstanding',0,null,''),
  ('sbi-lc-old','sbi','lc',0,0,100000000,'INR','2025-04-01','2027-03-31',null,0,0,'quarterly','outstanding',0,'2026-04-01','LC outstanding at previous year end.'),
  ('sbi-lc','sbi','lc',0,0,180000000,'INR','2026-04-01','2027-03-31',null,0,0,'quarterly','outstanding',0,null,'Shared non-fund utilisation. Reduces BG headroom.'),
  ('hdfc-nfb','hdfc','overall_nfb',1800000000,0,0,'INR','2025-04-01','2027-03-31','2027-03-20',10,0.95,'quarterly','outstanding',0,null,''),
  ('hdfc-bg','hdfc','bg',1500000000,0,0,'INR','2025-04-01','2027-03-31','2027-03-20',10,0.95,'quarterly','outstanding',0,null,''),
  ('hdfc-fin','hdfc','financial_bg',600000000,0,0,'INR','2025-04-01','2027-03-31','2027-03-20',10,1.00,'quarterly','outstanding',0,null,''),
  ('hdfc-perf','hdfc','performance_bg',900000000,0,0,'INR','2025-04-01','2027-03-31','2027-03-20',10,0.90,'quarterly','outstanding',0,null,''),
  ('hdfc-lc','hdfc','lc',0,0,120000000,'INR','2025-04-01','2027-03-31',null,0,0,'quarterly','outstanding',0,null,''),
  ('icici-nfb','icici','overall_nfb',200000000,0,0,'INR','2025-04-01','2027-03-31','2027-01-20',5,1.05,'quarterly','outstanding',0,null,'Tight line. Utilisation is above the critical threshold.'),
  ('icici-bg','icici','bg',200000000,0,0,'INR','2025-04-01','2027-03-31','2027-01-20',5,1.05,'quarterly','outstanding',0,null,''),
  ('icici-fin','icici','financial_bg',80000000,0,0,'INR','2025-04-01','2027-03-31','2027-01-20',5,1.10,'quarterly','outstanding',0,null,''),
  ('icici-perf','icici','performance_bg',120000000,0,0,'INR','2025-04-01','2027-03-31','2027-01-20',5,1.00,'quarterly','outstanding',0,null,''),
  ('axis-nfb','axis','overall_nfb',400000000,0,0,'INR','2025-04-01','2027-03-31','2027-03-01',10,1.10,'quarterly','outstanding',0,null,'Warning band once LC drawings are included.'),
  ('axis-bg','axis','bg',320000000,0,0,'INR','2025-04-01','2027-03-31','2027-03-01',10,1.10,'quarterly','outstanding',0,null,''),
  ('axis-fin','axis','financial_bg',150000000,0,0,'INR','2025-04-01','2027-03-31','2027-03-01',10,1.15,'quarterly','outstanding',0,null,''),
  ('axis-perf','axis','performance_bg',120000000,0,0,'INR','2025-04-01','2027-03-31','2027-03-01',10,1.05,'quarterly','outstanding',0,null,'Performance sublimit is intentionally below live performance BGs.'),
  ('axis-lc','axis','lc',0,0,60000000,'INR','2025-04-01','2027-03-31',null,0,0,'quarterly','outstanding',0,null,''),
  ('bob-nfb','bob','overall_nfb',800000000,0,0,'INR','2025-04-01','2027-03-31','2027-06-30',10,0.80,'half-yearly','outstanding',0,null,''),
  ('bob-bg','bob','bg',600000000,0,0,'INR','2025-04-01','2027-03-31','2027-06-30',10,0.80,'half-yearly','outstanding',0,null,''),
  ('bob-perf','bob','performance_bg',400000000,0,0,'INR','2025-04-01','2027-03-31','2027-06-30',10,0.75,'half-yearly','outstanding',0,null,''),
  ('scb-nfb','scb','overall_nfb',500000000,0,0,'INR','2025-04-01','2027-03-31','2027-05-15',0,1.75,'quarterly','outstanding',25000,null,'Premium pricing. Above the 1.50% commission policy.'),
  ('scb-bg','scb','bg',400000000,0,0,'INR','2025-04-01','2027-03-31','2027-05-15',0,1.75,'quarterly','outstanding',25000,null,'')
on conflict (id) do nothing;

insert into fixed_deposits (
  id, fd_number, bank_id, principal, rate, start_date, maturity_date, lien_amount, linked_bg_id, status, release_requested_on, released_on, currency
) values
  ('fd1','FD/SBI/88421','sbi',18500000,6.75,'2025-02-20','2027-02-20',18500000,'bg1','lien_marked',null,null,'INR'),
  ('fd2','FD/HDFC/22018','hdfc',15750000,7.05,'2025-04-18','2027-06-01',15750000,'bg5','lien_marked',null,null,'INR'),
  ('fd3','FD/AXIS/10992','axis',7400000,6.90,'2025-05-20','2027-01-10',7400000,'bg13','lien_marked',null,null,'INR'),
  ('fd4','FD/ICICI/44110','icici',5500000,6.50,'2023-01-15','2026-12-28',5500000,'bg19','lien_marked','2026-06-20',null,'INR'),
  ('fd5','FD/BOB/77301','bob',4600000,7.10,'2025-08-01','2027-04-01',4600000,'bg16','lien_marked',null,null,'INR'),
  ('fd6','FD/AXIS/11840','axis',3000000,6.80,'2025-06-30','2027-05-15',3000000,'bg24','lien_marked',null,null,'INR'),
  ('fd7','FD/SBI/89002','sbi',15000000,6.85,'2025-09-12','2027-03-20',15000000,'bg26','lien_marked',null,null,'INR')
on conflict (id) do nothing;

insert into commission_txns (id, bg_id, bank_id, project_id, txn_date, kind, amount_inr, notes) values
  ('c1','bg1','sbi','nh48','2026-03-28','commission',393125,'Q4 FY26 commission on outstanding, for year-end reconstruction'),
  ('c2','bg1','sbi','nh48','2026-06-28','commission',393125,'Q1 FY27'),
  ('c3','bg1','sbi','nh48','2026-09-28','commission',393125,'Q2 FY27'),
  ('c4','bg1','sbi','nh48','2026-12-05','commission',393125,'Q3 FY27 debit'),
  ('c5','bg5','hdfc','mundra','2026-06-28','commission',374063,'Quarterly commission'),
  ('c6','bg5','hdfc','mundra','2026-09-28','commission',374063,'Quarterly commission'),
  ('c7','bg5','hdfc','mundra','2026-12-05','commission',374063,'Quarterly commission'),
  ('c8','bg12','axis','nh48','2026-06-28','commission',308000,'Quarterly commission, allocated from the BG'),
  ('c9','bg12','axis','nh48','2026-09-28','commission',308000,'Quarterly commission'),
  ('c10','bg12','axis','nh48','2026-12-05','commission',308000,'Quarterly commission'),
  ('c11','bg9','icici','noida','2026-06-28','commission',178500,'Quarterly commission'),
  ('c12','bg9','icici','noida','2026-09-28','commission',178500,'Quarterly commission'),
  ('c13','bg18','scb','mundra','2026-06-28','commission',442050,'USD BG commission converted by the bank'),
  ('c14','bg18','scb','mundra','2026-09-28','commission',442050,'USD BG commission'),
  ('c15','bg18','scb','mundra','2026-12-05','commission',510000,'Bank debited above the card. See reconciliation.'),
  ('c16','bg26','sbi','mundra','2026-06-28','commission',318750,'Quarterly commission'),
  ('c17','bg26','sbi','mundra','2026-09-28','commission',318750,'Quarterly commission'),
  ('c18','bg26','sbi','mundra','2026-12-05','commission',318750,'Quarterly commission'),
  ('c19','bg8','hdfc','corp','2026-05-02','processing',15000,'Issuance processing fee'),
  ('c20','bg3','sbi','dmrc','2026-08-15','amendment',25000,'Amendment charges on AMD-091-1'),
  ('c21','bg16','bob','nh48','2026-07-01','renewal',18000,'Renewal charges'),
  ('c22','bg5','hdfc','mundra','2026-06-28','gst',67331,'GST on Q1 commission'),
  ('c23','bg18','scb','mundra','2026-09-28','gst',79569,'GST on Q2 commission'),
  ('c24','bg1','sbi','nh48','2026-03-28','gst',70763,'GST on year-end quarter')
on conflict (id) do nothing;

insert into release_cases (
  bg_id, status, beneficiary_confirmation, original_return_status, discharge_requested_on, bank_confirmation,
  fd_lien_status, margin_refund_status, actual_release_date, staff_name, remarks
) values
  ('bg4','claim_completed_confirmation','pending','pending','2026-11-20','pending','not_applicable','not_applicable',null,'Rohan Das','Claim period ended 1 Nov 2026. NHAI confirmation is still outstanding. Do not mark closed.'),
  ('bg10','expired_claim_pending','pending','pending',null,'pending','not_applicable','not_applicable',null,'Rohan Das','Expiry 15 Nov 2026. Claim window open until 15 Feb 2027.'),
  ('bg15','original_awaited','received','pending','2026-11-02','pending','not_applicable','not_applicable',null,'Rohan Das','DMRC confirmed discharge by email. Original instrument not received.'),
  ('bg19','fully_released','received','returned','2026-06-01','received','pending','not_applicable','2026-06-18','Vikram Sethi','Bank released the BG. FD/ICICI/44110 is still lien-marked.'),
  ('r9','fully_released','received','returned','2026-05-20','received','not_applicable','not_applicable','2026-06-01','Rohan Das','Returned to the vendor.')
on conflict (bg_id) do nothing;

insert into bg_events (id, bg_id, event_date, kind, amount, title, detail) values
  ('ev1','bg1','2024-11-02','issuance',185000000,'BG issued','SBI advised issuance. Original sent to NHAI.'),
  ('ev2','bg3','2026-08-15','amendment',20000000,'Amount enhanced','Approved enhancement. Historical exposure before this date uses 8.40 crore.'),
  ('ev3','bg7','2026-10-01','partial_release',20000000,'Partial reduction','Outstanding reduced. Original value retained.'),
  ('ev4','bg11','2026-09-12','invocation',8000000,'Partial invocation','DMRC invoked 80 lakh. Remainder continues.'),
  ('ev5','bg19','2026-06-18','closure',60000000,'Fully released','Bank confirmation received. FD lien still open.'),
  ('ev6','bg21','2026-10-05','status',null,'Marked disputed','Classification dispute. Exposure remains.')
on conflict (id) do nothing;

insert into approvals (
  id, entity_type, entity_id, action, status, maker_role, maker_name, checker_role, checker_name,
  before_json, after_json, remarks, created_at, decided_at
) values
  ('ap-bg27','guarantee','bg27','create','pending','finance_manager','Meera Iyer',null,null,'',
   '{"bgRef":"BG/SBI/2026/019","amount":7500000}','New bid bond. Not in exposure until approved.','2026-12-10T09:30:00Z',null),
  ('ap-am20','amendment','am20','expiry_extension','pending','finance_manager','Meera Iyer',null,null,
   '{"expiry":"2027-11-30"}','{"expiry":"2028-05-31"}','Extension is not effective yet.','2026-12-08T11:00:00Z',null),
  ('ap-bg4','release','bg4','closure','pending','operations','Rohan Das',null,null,
   '{"status":"claim_completed_confirmation"}','{"status":"fully_released"}','Closure requested. Checker must confirm the claim period really ended without a claim.','2026-12-12T08:15:00Z',null),
  ('ap-axis','facility','axis-adhoc','adhoc_limit','pending','treasury_head','Vikram Sethi',null,null,
   '{"adhoc":0}','{"adhoc":50000000,"bank":"axis"}','Ad hoc of 5 crore requested because the performance sublimit is already breached. Not added to available limit.','2026-12-11T14:00:00Z',null)
on conflict (id) do nothing;

insert into audit_logs (id, at, actor_role, actor_name, action, entity_type, entity_id, detail) values
  ('au1','2026-08-15T10:00:00Z','treasury_head','Vikram Sethi','approve_amendment','amendment','am3','Approved 2 crore enhancement on BG/SBI/2025/091'),
  ('au2','2026-10-01T10:00:00Z','treasury_head','Vikram Sethi','approve_release','movement','mv7','Partial release of 2 crore on BG/HDFC/2024/188'),
  ('au3','2026-06-18T10:00:00Z','treasury_head','Vikram Sethi','approve_closure','guarantee','bg19','Full release. FD lien left open on purpose in this sample.')
on conflict (id) do nothing;

insert into reconciliations (
  id, bg_id, bank_id, source, external_ref, status, issue, bank_amount, bank_expiry, internal_amount, remarks, resolution
) values
  ('rc1',null,'hdfc','bank_statement','BG/HDFC/2024/999','mismatch','missing_internal',5000000,'2027-02-28',null,'Bank statement lists a guarantee that is not in the internal register.',''),
  ('rc2','bg22','sbi','bg_advice','BG/SBI/2025/102','under_investigation','amount',20500000,'2027-02-10',21500000,'Advice shows 2.05 crore. Register shows 2.15 crore.',''),
  ('rc3','bg17','bob','bg_advice','BG/BOB/2025/019','mismatch','expiry',33000000,'2027-04-15',33000000,'Bank advice expiry is 15 Apr 2027. Register has 15 Mar 2027.',''),
  ('rc4','bg19','icici','fd_statement','FD/ICICI/44110','mismatch','collateral',5500000,null,0,'FD remains lien-marked after the BG was released on 18 Jun 2026.',''),
  ('rc5','bg18','scb','charge_advice','SCB-CHG-DEC','not_reconciled','charges',510000,null,442050,'December commission debit is higher than the card rate on the outstanding USD face.','')
on conflict (id) do nothing;

insert into anticipated_bgs (id, project_id, bank_id, bg_type, amount_inr, needed_by, purpose, status) values
  ('ant1','nh48','sbi','performance',45000000,'2027-01-15','Retention BG likely to be called on NH-48 practical completion','open'),
  ('ant2','mundra','hdfc','advance',60000000,'2027-02-01','Advance BG for the crane variation at Berth 7','open'),
  ('ant3','noida','icici','performance',22000000,'2027-01-31','DC-2 top-up. ICICI has less unused limit than this requirement once the live book is counted.','open')
on conflict (id) do nothing;

insert into bg_documents (id, bg_id, doc_type, title, file_name, notes, content_b64) values
  ('doc1','bg1','original','Original BG scan','BG-SBI-2024-118.pdf','Sample metadata. The file itself is not stored in this demo row.',null),
  ('doc2','bg3','amendment','Amendment AMD-091-1','AMD-091-1.pdf','Bank acknowledgement of the 2 crore enhancement.',null),
  ('doc3','bg5','fd','FD advice FD/HDFC/22018','FD-22018.pdf','Lien marking advice.',null),
  ('doc4','bg19','closure','Bank release letter','SBI-REL-077.pdf','Release letter dated 18 Jun 2026. FD lien letter is missing.',null),
  ('doc5','bg11','invocation','Invocation debit advice','ICICI-INV-099.pdf','Partial invocation of 80 lakh.',null)
on conflict (id) do nothing;
