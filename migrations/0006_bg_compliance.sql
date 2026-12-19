-- Instrument form and the enforcement period under the Contract Act.
alter table guarantees add column if not exists instrument text not null default 'paper';
alter table guarantees add column if not exists enforcement_end date;

update guarantees
set enforcement_end = (original_expiry + interval '1 year')::date
where enforcement_end is null;
