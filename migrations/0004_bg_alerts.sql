-- Alerts belong to one guarantee, not the whole book.
alter table guarantees add column if not exists alert_expiry_days integer not null default 30;
alter table guarantees add column if not exists alert_claim_days integer not null default 30;
alter table guarantees add column if not exists alert_commission_pct numeric;

update guarantees set alert_commission_pct = 1.50 where alert_commission_pct is null;
