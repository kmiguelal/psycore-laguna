\set ON_ERROR_STOP on
create function expect_error(q text, msg text) returns void language plpgsql as $$
begin
  begin execute q; exception when others then
    if sqlerrm like '%'||msg||'%' then raise notice 'OK  %', msg; return; end if;
    raise exception 'error inesperado: %', sqlerrm;
  end;
  raise exception 'se esperaba %', msg;
end $$;
create function check_that(c boolean, label text) returns void language plpgsql as $$
begin if c is not true then raise exception 'FALLO %', label; end if; raise notice 'OK  %', label; end $$;

insert into auth.users values ('00000000-0000-0000-0000-00000000000a', now()),
 ('00000000-0000-0000-0000-00000000000b', now()), ('00000000-0000-0000-0000-00000000000c', null),
 ('00000000-0000-0000-0000-0000000000ad', now());
insert into platform_admins values ('00000000-0000-0000-0000-0000000000ad');

set role authenticated;
set app.uid = '00000000-0000-0000-0000-00000000000c';
select check_that(has_table_privilege(current_user, 'public.plans', 'select'), 'la API puede leer planes');
select check_that((select count(*) from plans where is_active) = 2, 'los planes activos son visibles');
select expect_error($$select activate_plan('free','Consultorio C')$$, 'EMAIL_NOT_VERIFIED');

set app.uid = '00000000-0000-0000-0000-00000000000a';
select activate_plan('free','Consultorio A');
select expect_error($$select activate_plan('pro','Otro')$$, 'duplicate key');
insert into patients (organization_id, full_name) select (my_account()->>'id')::uuid, 'Paciente '||g from generate_series(1,50) g;
select expect_error($$insert into patients (organization_id, full_name) values ((my_account()->>'id')::uuid,'El 51')$$, 'PATIENT_LIMIT_REACHED');
update organizations set plan_id = 'pro';
select check_that(my_account()->>'plan' = 'free', 'el usuario no puede cambiar su plan');
update subscription_features set limit_value = 999 where plan_id='free';
select check_that((my_account()->'limits'->>'max_patients')::int = 50, 'el usuario no puede cambiar limites');
select expect_error($$insert into platform_admins values (auth.uid())$$, 'row-level security');

set app.uid = '00000000-0000-0000-0000-00000000000b';
select activate_plan('pro','Consultorio B');
select check_that((select count(*) from patients) = 0, 'aislamiento de pacientes entre organizaciones');
select check_that((select count(*) from organizations) = 1, 'solo ve su organizacion');

set app.uid = '00000000-0000-0000-0000-0000000000ad';
select check_that((select count(*) from patients) = 0, 'el admin no lee pacientes');
update subscription_features set limit_value = 51 where plan_id='free' and key='max_patients';
insert into feature_flags (key, plan_id, enabled) values ('pdf','free',true);
insert into feature_flags (key, organization_id, enabled) select 'pdf', id, false from organizations where name='Consultorio A';

set app.uid = '00000000-0000-0000-0000-00000000000a';
insert into patients (organization_id, full_name) values ((my_account()->>'id')::uuid,'El 51');
select check_that(true, 'limite ampliado sin desplegar');
select check_that(my_account()->'flags'->>'pdf' = 'false', 'flag de organizacion gana a flag de plan');

reset role;
update organizations set trial_ends_at = now() - interval '1 day' where name='Consultorio B';
set role authenticated; set app.uid = '00000000-0000-0000-0000-00000000000b';
select check_that(my_account()->>'plan' = 'free', 'trial vencido cae a gratis');

set role anon; set app.uid = '';
select check_that(has_table_privilege(current_user, 'public.plans', 'select'), 'el sitio público puede leer planes');
select check_that((select count(*) from plans where is_active) = 2, 'anon puede listar planes disponibles');
select submit_lead('Ana','ana@example.com','','demo','hola',true) from generate_series(1,3);
select expect_error($$select submit_lead('Ana','ana@example.com','','demo','',true)$$, 'RATE_LIMITED');
select expect_error($$select submit_lead('Ana','x@example.com','','demo','',false)$$, 'CONSENT_REQUIRED');
select expect_error($$select submit_lead(null,null,null,null,null,true)$$, 'INVALID_INPUT');
select check_that((select count(*) from leads) = 0, 'anonimo no puede leer leads');
