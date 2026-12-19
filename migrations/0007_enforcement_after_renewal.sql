-- A renewal moves contractual expiry. The one-year enforcement floor follows that date.
update guarantees g
set enforcement_end = (
  greatest(
    g.original_expiry,
    coalesce((
      select max(a.new_expiry)
      from amendments a
      where a.bg_id = g.id
        and a.approval_status = 'approved'
        and a.new_expiry is not null
    ), g.original_expiry)
  ) + interval '1 year'
)::date;
