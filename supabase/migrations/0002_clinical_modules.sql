create table appointments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations on delete cascade,
  patient_id uuid not null references patients on delete cascade,
  starts_at timestamptz not null,
  duration_minutes integer not null default 50 check (duration_minutes between 15 and 480),
  status text not null default 'scheduled' check (status in ('scheduled','completed','cancelled','no_show')),
  meeting_url text,
  created_at timestamptz not null default now()
);
create index on appointments (organization_id, starts_at);

create table clinical_notes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations on delete cascade,
  patient_id uuid not null references patients on delete cascade,
  title text not null check (length(trim(title)) between 2 and 160),
  body text not null check (length(trim(body)) between 2 and 10000),
  created_at timestamptz not null default now()
);
create index on clinical_notes (organization_id, patient_id);

create table questionnaire_responses (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations on delete cascade,
  patient_id uuid not null references patients on delete cascade,
  name text not null check (length(trim(name)) between 2 and 160),
  answers jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index on questionnaire_responses (organization_id, patient_id);

create table clinical_reports (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations on delete cascade,
  patient_id uuid not null references patients on delete cascade,
  title text not null check (length(trim(title)) between 2 and 160),
  findings text not null check (length(trim(findings)) between 2 and 10000),
  created_at timestamptz not null default now()
);
create index on clinical_reports (organization_id, patient_id);

create table diagnoses (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations on delete cascade,
  patient_id uuid not null references patients on delete cascade,
  code text not null check (length(trim(code)) between 1 and 30),
  description text not null check (length(trim(description)) between 2 and 1000),
  created_at timestamptz not null default now()
);
create index on diagnoses (organization_id, patient_id);

create table payments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations on delete cascade,
  patient_id uuid not null references patients on delete cascade,
  amount_mxn numeric(12,2) not null check (amount_mxn >= 0),
  method text not null check (method in ('cash','transfer','card','other')),
  status text not null default 'pending' check (status in ('pending','paid','refunded')),
  created_at timestamptz not null default now()
);
create index on payments (organization_id, created_at);

create table consents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations on delete cascade,
  patient_id uuid not null references patients on delete cascade,
  document_name text not null check (length(trim(document_name)) between 2 and 160),
  signer_name text not null check (length(trim(signer_name)) between 2 and 160),
  signature_text text not null check (length(trim(signature_text)) between 2 and 160),
  signed_by uuid not null references auth.users on delete restrict,
  signed_at timestamptz not null default now()
);
create index on consents (organization_id, patient_id);

create function enforce_clinical_patient() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (
    select 1 from patients
    where id = new.patient_id and organization_id = new.organization_id
  ) then
    raise exception 'PATIENT_ORGANIZATION_MISMATCH';
  end if;
  return new;
end $$;

do $$ declare t text; begin
  foreach t in array array[
    'appointments','clinical_notes','questionnaire_responses',
    'clinical_reports','diagnoses','payments','consents'
  ] loop
    execute format('create trigger check_patient_org before insert or update of patient_id, organization_id on %I for each row execute function enforce_clinical_patient()', t);
  end loop;
end $$;

create function enforce_appointment_limit() returns trigger language plpgsql security definer set search_path = public as $$
declare v_plan text; v_limit integer;
begin
  v_plan := effective_plan(new.organization_id);
  select limit_value into v_limit from subscription_features where plan_id = v_plan and key = 'max_appointments';
  if v_limit is not null and (
    select count(*) from appointments
    where organization_id = new.organization_id
      and starts_at >= date_trunc('month', now())
      and starts_at < date_trunc('month', now()) + interval '1 month'
  ) >= v_limit then raise exception 'APPOINTMENT_LIMIT_REACHED'; end if;
  return new;
end $$;
create trigger appointments_limit before insert on appointments for each row execute function enforce_appointment_limit();

create function enforce_content_limit() returns trigger language plpgsql security definer set search_path = public as $$
declare v_plan text; v_limit integer; v_key text;
begin
  v_plan := effective_plan(new.organization_id);
  v_key := case tg_table_name
    when 'questionnaire_responses' then 'max_questionnaires'
    when 'clinical_reports' then 'max_reports'
  end;
  select limit_value into v_limit from subscription_features where plan_id = v_plan and key = v_key;
  if v_limit is not null then
    if tg_table_name = 'questionnaire_responses' and (
      select count(*) from questionnaire_responses where organization_id = new.organization_id
    ) >= v_limit then raise exception 'QUESTIONNAIRE_LIMIT_REACHED'; end if;
    if tg_table_name = 'clinical_reports' and (
      select count(*) from clinical_reports where organization_id = new.organization_id
    ) >= v_limit then raise exception 'REPORT_LIMIT_REACHED'; end if;
  end if;
  return new;
end $$;

create trigger questionnaires_limit before insert on questionnaire_responses for each row execute function enforce_content_limit();
create trigger reports_limit before insert on clinical_reports for each row execute function enforce_content_limit();

do $$ declare t text; begin
  foreach t in array array[
    'appointments','clinical_notes','questionnaire_responses',
    'clinical_reports','diagnoses','payments','consents'
  ] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy owner_all on %I for all using (owns_org(organization_id)) with check (owns_org(organization_id))', t);
  end loop;
end $$;
