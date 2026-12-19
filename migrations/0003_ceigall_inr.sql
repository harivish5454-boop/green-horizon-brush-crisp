-- Live books created before the Ceigall Infra rename still say Vantara and may hold USD/EUR faces.
update app_settings set company_name = 'Ceigall Infra' where company_name ilike 'Vantara%';

update guarantees set applicant_name = 'Ceigall Infra' where applicant_name ilike 'Vantara%';
update guarantees set beneficiary_name = 'Ceigall Infra' where beneficiary_name ilike 'Vantara%';
update projects set client_name = 'Ceigall Infra' where client_name ilike 'Vantara%';

update guarantees
set original_amount = round(original_amount * 84.20, 2),
    currency = 'INR',
    purpose = 'Financial BG for imported equipment retention',
    remarks = 'Booked in INR for the Ceigall Infra India book. The earlier US dollar face was converted at the last treasury card (84.20).'
where currency = 'USD';

update guarantees
set original_amount = round(original_amount * 91.40, 2),
    currency = 'INR',
    purpose = 'Advance payment guarantee for imported cranes',
    remarks = 'Booked in INR for the Ceigall Infra India book. The earlier euro face was converted at the last treasury card (91.40).'
where currency = 'EUR';

update guarantees set currency = 'INR' where currency <> 'INR';
