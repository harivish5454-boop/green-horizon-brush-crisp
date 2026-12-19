-- The book keeps three guarantee types: performance, bid and advance.
-- Retention, security, customs and any other code sit with performance.
update guarantees
set bg_type = 'performance'
where bg_type not in ('performance', 'bid', 'advance');

update anticipated_bgs
set bg_type = 'performance'
where bg_type not in ('performance', 'bid', 'advance');
