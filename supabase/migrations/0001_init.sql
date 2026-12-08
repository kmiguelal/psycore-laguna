-- PsyCore Laguna · esquema inicial
create type lead_status as enum ('NEW','CONTACTED','QUALIFIED','DEMO_SCHEDULED','CONVERTED','LOST');

create table platform_admins (user_id uuid primary key references auth.users on delete cascade);

create table plans (
  id text primary key,
  name text not null,
  price_mxn integer not null default 0 check (price_mxn >= 0),
  trial_days integer not null default 0 check (trial_days >= 0),
  is_active boolean not null default true,
  sort integer not null default 0
);

-- limit_value NULL = ilimitado
create table subscription_features (
  plan_id text not null references plans on delete cascade,
  key text not null,
  limit_value integer check (limit_value >= 0),
  primary key (plan_id, key)
);

create table organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 2 and 120),
  owner_id uuid not null unique references auth.users on delete cascade,
  plan_id text not null references plans,
  trial_ends_at timestamptz,
  created_at timestamptz not null default now()
);

-- Alcance: global (ambos NULL), por plan o por organización
create table feature_flags (
  id uuid primary key default gen_random_uuid(),
  key text not null,
  plan_id text references plans on delete cascade,
  organization_id uuid references organizations on delete cascade,
  enabled boolean not null default false,
  check (plan_id is null or organization_id is null),
  unique nulls not distinct (key, plan_id, organization_id)
);

create table patients (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations on delete cascade,
  full_name text not null check (length(trim(full_name)) between 2 and 160),
  created_at timestamptz not null default now()
);
create index on patients (organization_id);

create table leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  source text not null,
  status lead_status not null default 'NEW',
  message text,
  notes text,
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index on leads (lower(email), created_at);

create table testimonials (
  id uuid primary key default gen_random_uuid(),
  author text not null, role text, quote text not null,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create table faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null, answer text not null,
  sort integer not null default 0,
  published boolean not null default false
);
create table posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null, excerpt text not null, body text not null,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- funciones ----------
create function is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from platform_admins where user_id = auth.uid()) $$;

create function owns_org(org uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from organizations where id = org and owner_id = auth.uid()) $$;

-- Un trial vencido cae al plan gratuito
create function effective_plan(org uuid) returns text language sql stable security definer set search_path = public as
$$ select case when trial_ends_at is not null and trial_ends_at < now() then 'free' else plan_id end
   from organizations where id = org $$;

create function my_account() returns json language plpgsql stable security definer set search_path = public as $$
declare o organizations; p text;
begin
  select * into o from organizations where owner_id = auth.uid();
  if not found then return null; end if;
  p := effective_plan(o.id);
  return json_build_object(
    'id', o.id, 'name', o.name, 'plan', p,
    'plan_name', (select name from plans where id = p),
    'trial_ends_at', o.trial_ends_at,
    'patients', (select count(*) from patients where organization_id = o.id),
    'limits', coalesce((select json_object_agg(key, limit_value) from subscription_features where plan_id = p), '{}'),
    'flags', coalesce((select json_object_agg(key, enabled) from (
        select distinct on (key) key, enabled from feature_flags
        where organization_id = o.id or plan_id = p or (plan_id is null and organization_id is null)
        order by key, (organization_id is not null) desc, (plan_id is not null) desc) f), '{}')
  );
end $$;

create function activate_plan(p_plan text, p_org_name text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_plan plans; v_id uuid;
begin
  if not exists (select 1 from auth.users where id = auth.uid() and email_confirmed_at is not null) then
    raise exception 'EMAIL_NOT_VERIFIED';
  end if;
  select * into v_plan from plans where id = p_plan and is_active;
  -- Los planes de pago solo se activan como trial mientras no haya cobro
  if not found or (v_plan.price_mxn > 0 and v_plan.trial_days = 0) then raise exception 'PLAN_UNAVAILABLE'; end if;
  insert into organizations (name, owner_id, plan_id, trial_ends_at)
  values (trim(p_org_name), auth.uid(), v_plan.id,
          case when v_plan.trial_days > 0 then now() + make_interval(days => v_plan.trial_days) end)
  returning id into v_id;  -- owner_id único: un solo trial por cuenta
  return v_id;
end $$;

create function enforce_patient_limit() returns trigger language plpgsql security definer set search_path = public as $$
declare v_plan text; v_limit integer;
begin
  perform 1 from organizations where id = new.organization_id for update;  -- serializa altas simultáneas
  v_plan := effective_plan(new.organization_id);
  select limit_value into v_limit from subscription_features where plan_id = v_plan and key = 'max_patients';
  if not found then raise exception 'PLAN_NOT_CONFIGURED'; end if;
  if v_limit is not null and (select count(*) from patients where organization_id = new.organization_id) >= v_limit then
    raise exception 'PATIENT_LIMIT_REACHED';
  end if;
  return new;
end $$;
create trigger patients_limit before insert on patients for each row execute function enforce_patient_limit();

create function submit_lead(p_name text, p_email text, p_phone text, p_source text, p_message text, p_consent boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_consent is not true then raise exception 'CONSENT_REQUIRED'; end if;
  if length(trim(coalesce(p_name,''))) not between 2 and 120
     or length(coalesce(p_email,'')) > 200 or coalesce(p_email,'') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
     or length(coalesce(p_phone,'')) > 30 or length(coalesce(p_message,'')) > 2000
     or coalesce(p_source,'') not in ('contact','demo') then
    raise exception 'INVALID_INPUT';
  end if;
  if (select count(*) from leads where lower(email) = lower(p_email) and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'RATE_LIMITED';
  end if;
  insert into leads (name, email, phone, source, message)
  values (trim(p_name), lower(p_email), nullif(trim(p_phone),''), p_source, nullif(trim(p_message),''));
end $$;

-- ---------- RLS ----------
do $$ declare t text; begin
  foreach t in array array['platform_admins','plans','subscription_features','organizations','feature_flags',
                           'patients','leads','testimonials','faqs','posts'] loop
    execute format('alter table %I enable row level security', t);
  end loop;
  foreach t in array array['plans','subscription_features','organizations','feature_flags','leads','testimonials','faqs','posts'] loop
    execute format('create policy admin_all on %I for all using (is_admin()) with check (is_admin())', t);
  end loop;
end $$;

create policy public_read on plans for select using (is_active);
create policy public_read on subscription_features for select using (true);
create policy public_read on testimonials for select using (published);
create policy public_read on faqs for select using (published);
create policy public_read on posts for select using (published);
create policy owner_read on organizations for select using (owner_id = auth.uid());
-- Datos de pacientes: solo el dueño; el SuperAdmin no tiene acceso
create policy owner_all on patients for all using (owns_org(organization_id)) with check (owns_org(organization_id));

-- ---------- datos iniciales (editables desde /admin) ----------
insert into plans (id, name, price_mxn, trial_days, sort) values
  ('free','Gratis',0,0,1), ('pro','Profesional',499,14,2);

insert into subscription_features (plan_id, key, limit_value)
select p, k, v from (values
  ('max_patients',50,null::int), ('max_psychologists',1,5), ('max_appointments',100,null),
  ('max_storage_gb',1,20), ('max_questionnaires',3,null), ('max_reports',10,null), ('max_monthly_sessions',40,null)
) as s(k, free_v, pro_v), lateral (values ('free', free_v), ('pro', pro_v)) as x(p, v);

insert into feature_flags (key, enabled)
select unnest(array['stripe','whatsapp','sms','pdf','auto_diagnosis','telepsychology','ai','reports','advanced_dashboard']), false;
