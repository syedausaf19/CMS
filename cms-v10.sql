-- ============================================================================
-- CMS (Customer Management System) — HiFive Matrix, Product 3 of 6
-- cms-v10.sql — idempotent (v2+v3+v4+v5+v9 kept; v12 adds NO new SQL, this file is unchanged in schema): safe to run again and again in Supabase SQL Editor. If already run, skip.
-- Run AFTER the Branleash base tables exist (businesses, team_members, contacts,
-- messages, settings). Creates ONLY new cms_* tables + RLS, nothing else.
-- No secrets in this file. Prices are never hard-coded here (owner-adjustable
-- via the settings table, as in Branleash).
-- ============================================================================

-- 0) Helper: the caller's own business ids (same pattern as Branleash).
--    Security definer so RLS policies never recurse through businesses/team_members.
create or replace function public.my_business_ids()
returns setof uuid
language sql
security definer
stable
set search_path = public
as $$
  select id from public.businesses where auth_user_id = auth.uid()
  union
  select business_id from public.team_members where auth_user_id = auth.uid()
$$;

-- 0b) Shared updated_at trigger helper
create or replace function public.cms_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- 1) cms_customers — ONE record per person/company the business serves.
--    Branleash contacts can be imported into this table (one click in the app);
--    contacts stay the marketing list, customers are the CRM record.
-- ============================================================================
create table if not exists public.cms_customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  company_id uuid,
  name text not null default '',
  phone text,
  whatsapp text,
  sms text,
  email text,
  city text,
  country text not null default 'Pakistan',
  segment text,
  source text,
  tags text[] not null default '{}',
  owner_name text,
  assigned_to uuid,
  lifetime_value numeric not null default 0,
  currency text not null default 'PKR',
  opt_in boolean not null default false,
  lead_score integer not null default 0,
  score_reason text,
  notes text,
  custom_fields jsonb not null default '{}'::jsonb,
  merged_into uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists cms_customers_business_phone_idx
  on public.cms_customers (business_id, phone) where phone is not null and phone <> '';
create index if not exists cms_customers_business_idx on public.cms_customers (business_id, created_at desc);
create index if not exists cms_customers_business_name_idx on public.cms_customers (business_id, name);
create index if not exists cms_customers_business_score_idx on public.cms_customers (business_id, lead_score desc);

-- ============================================================================
-- 2) cms_companies — companies a customer belongs to (clinic, shop, agency...)
-- ============================================================================
create table if not exists public.cms_companies (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null default '',
  sector text,
  city text,
  country text not null default 'Pakistan',
  website text,
  phone text,
  email text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists cms_companies_business_idx on public.cms_companies (business_id, created_at desc);
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'cms_customers_company_fk') then
    alter table public.cms_customers
      add constraint cms_customers_company_fk
      foreign key (company_id) references public.cms_companies(id) on delete set null;
  end if;
end $$;

-- ============================================================================
-- 3) cms_pipeline_stages — owner-editable stages, per business + sector.
--    Defaults: New, Contacted, Qualified, Quoted, Negotiation, Won, Lost.
-- ============================================================================
create table if not exists public.cms_pipeline_stages (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  sector text not null default 'general',
  name text not null,
  sort_order integer not null default 0,
  color text not null default '#0a7d4f',
  is_won boolean not null default false,
  is_lost boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index if not exists cms_pipeline_stages_unique_idx
  on public.cms_pipeline_stages (business_id, sector, name);

-- ============================================================================
-- 4) cms_deals — one deal per sale opportunity, sitting on a pipeline stage.
-- ============================================================================
create table if not exists public.cms_deals (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_id uuid references public.cms_customers(id) on delete set null,
  company_id uuid references public.cms_companies(id) on delete set null,
  title text not null default '',
  value numeric not null default 0,
  currency text not null default 'PKR',
  stage_id uuid references public.cms_pipeline_stages(id) on delete set null,
  expected_close date,
  assigned_to uuid,
  status text not null default 'open',
  close_reason text,
  source text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  closed_at timestamptz
);
create index if not exists cms_deals_business_idx on public.cms_deals (business_id, created_at desc);
create index if not exists cms_deals_stage_idx on public.cms_deals (business_id, stage_id);
create index if not exists cms_deals_customer_idx on public.cms_deals (business_id, customer_id);

-- ============================================================================
-- 5) cms_tasks — follow-ups: call / WhatsApp / email / meeting. Auto-created
--    by stage changes and automation rules; overdue list + daily "call these".
-- ============================================================================
create table if not exists public.cms_tasks (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_id uuid references public.cms_customers(id) on delete set null,
  deal_id uuid references public.cms_deals(id) on delete set null,
  title text not null default '',
  task_type text not null default 'follow_up',
  due_at timestamptz,
  assigned_to uuid,
  status text not null default 'open',
  priority text not null default 'medium',
  notes text,
  created_from_rule uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);
create index if not exists cms_tasks_business_due_idx on public.cms_tasks (business_id, due_at);
create index if not exists cms_tasks_business_status_idx on public.cms_tasks (business_id, status);

-- ============================================================================
-- 6) cms_activities — the customer timeline. Every message, call note, deal
--    move, invoice (BMS), order (E-commerce), appointment (LocMedic),
--    enquiry (SCCMS) and ticket lands here, newest first.
-- ============================================================================
create table if not exists public.cms_activities (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_id uuid references public.cms_customers(id) on delete set null,
  deal_id uuid references public.cms_deals(id) on delete set null,
  kind text not null default 'note',
  channel text,
  summary text not null default '',
  body text,
  direction text,
  created_by uuid,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists cms_activities_business_idx on public.cms_activities (business_id, created_at desc);
create index if not exists cms_activities_customer_idx on public.cms_activities (business_id, customer_id, created_at desc);

-- ============================================================================
-- 7) cms_tickets — support tickets from any conversation (Phase 2).
--    SLA timer = sla_due_at; satisfaction 1-5 after resolution.
-- ============================================================================
create table if not exists public.cms_tickets (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_id uuid references public.cms_customers(id) on delete set null,
  subject text not null default '',
  priority text not null default 'medium',
  status text not null default 'open',
  sla_due_at timestamptz,
  assigned_to uuid,
  satisfaction integer,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists cms_tickets_business_idx on public.cms_tickets (business_id, created_at desc);

-- ============================================================================
-- 8) cms_automation_rules — Phase 2. Trigger -> action, e.g.
--    new_lead -> create follow-up task + assign; stage_change(Quoted) ->
--    follow-up in 2 days; deal_won -> BMS invoice activity + review request.
-- ============================================================================
create table if not exists public.cms_automation_rules (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null default '',
  trigger_event text not null default 'new_lead',
  trigger_stage_id uuid references public.cms_pipeline_stages(id) on delete set null,
  action text not null default 'create_task',
  action_delay_days integer not null default 0,
  task_title text,
  template_name text,
  assign_to uuid,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists cms_automation_rules_business_idx on public.cms_automation_rules (business_id, trigger_event);

-- ============================================================================
-- 9) cms_sector_templates — sector starter packs (clinic, real estate,
--    agency, e-commerce, services). business_id NULL = built-in pack shipped
--    with the product; a business copy has its business_id set.
--    kind: 'pipeline_stage' (stage name in "name", order in sort_order) or
--    'message' (template text in "body").
-- ============================================================================
create table if not exists public.cms_sector_templates (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references public.businesses(id) on delete cascade,
  sector text not null,
  kind text not null default 'message',
  name text not null default '',
  body text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists cms_sector_templates_sector_idx on public.cms_sector_templates (sector, kind, sort_order);

-- ============================================================================
-- 10) cms_internal_notes + cms_inbox_assignments — shared inbox teamwork:
--     who owns this conversation, and notes only the team can see.
-- ============================================================================
create table if not exists public.cms_internal_notes (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_id uuid references public.cms_customers(id) on delete set null,
  conversation_key text,
  author uuid,
  body text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists cms_internal_notes_business_idx on public.cms_internal_notes (business_id, created_at desc);

create table if not exists public.cms_inbox_assignments (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  contact_id uuid,
  customer_id uuid references public.cms_customers(id) on delete set null,
  conversation_key text not null default '',
  assigned_to uuid,
  assigned_name text,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists cms_inbox_assignments_unique_idx
  on public.cms_inbox_assignments (business_id, conversation_key);

-- ============================================================================
-- 11) cms_api_keys + cms_webhooks — Phase 2 API. Only the hash is stored;
--     the full key is shown once at creation and never again.
-- ============================================================================
create table if not exists public.cms_api_keys (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null default '',
  key_prefix text not null default '',
  key_hash text not null default '',
  scopes text[] not null default '{}',
  last_used_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists cms_api_keys_business_idx on public.cms_api_keys (business_id, created_at desc);

create table if not exists public.cms_webhooks (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  url text not null default '',
  events text[] not null default '{}',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists cms_webhooks_business_idx on public.cms_webhooks (business_id, created_at desc);

-- ============================================================================
-- 12) updated_at triggers (idempotent)
-- ============================================================================
do $$
declare t text;
begin
  for t in select unnest(array[
    'cms_customers','cms_companies','cms_deals','cms_tasks','cms_tickets','cms_inbox_assignments'
  ]) loop
    execute format('drop trigger if exists cms_touch_%I on public.%I', t, t);
    execute format('create trigger cms_touch_%I before update on public.%I for each row execute function public.cms_touch_updated_at()', t, t);
  end loop;
end $$;

-- ============================================================================
-- 13) RLS — per-business isolation, same my_business_ids() pattern as Branleash.
--     Built-in sector templates (business_id IS NULL) are readable by everyone.
-- ============================================================================
alter table public.cms_customers enable row level security;
alter table public.cms_companies enable row level security;
alter table public.cms_pipeline_stages enable row level security;
alter table public.cms_deals enable row level security;
alter table public.cms_tasks enable row level security;
alter table public.cms_activities enable row level security;
alter table public.cms_tickets enable row level security;
alter table public.cms_automation_rules enable row level security;
alter table public.cms_sector_templates enable row level security;
alter table public.cms_internal_notes enable row level security;
alter table public.cms_inbox_assignments enable row level security;
alter table public.cms_api_keys enable row level security;
alter table public.cms_webhooks enable row level security;

do $$
declare t text;
begin
  for t in select unnest(array[
    'cms_customers','cms_companies','cms_pipeline_stages','cms_deals','cms_tasks',
    'cms_activities','cms_tickets','cms_automation_rules','cms_internal_notes',
    'cms_inbox_assignments','cms_api_keys','cms_webhooks'
  ]) loop
    execute format('drop policy if exists "own business rows" on public.%I', t);
    execute format(
      'create policy "own business rows" on public.%I for all using (business_id in (select public.my_business_ids())) with check (business_id in (select public.my_business_ids()))',
      t);
  end loop;
end $$;

-- Sector templates: read built-ins + own rows; write own rows only.
drop policy if exists "sector templates read" on public.cms_sector_templates;
create policy "sector templates read" on public.cms_sector_templates for select
  using (business_id is null or business_id in (select public.my_business_ids()));
drop policy if exists "sector templates write" on public.cms_sector_templates;
create policy "sector templates write" on public.cms_sector_templates for insert
  with check (business_id in (select public.my_business_ids()));
drop policy if exists "sector templates update" on public.cms_sector_templates;
create policy "sector templates update" on public.cms_sector_templates for update
  using (business_id in (select public.my_business_ids()))
  with check (business_id in (select public.my_business_ids()));
drop policy if exists "sector templates delete" on public.cms_sector_templates;
create policy "sector templates delete" on public.cms_sector_templates for delete
  using (business_id in (select public.my_business_ids()));

-- ============================================================================
-- 14) Seed built-in sector packs (idempotent: only inserts missing rows).
--     Pipeline stages per sector + starter message templates.
-- ============================================================================
insert into public.cms_sector_templates (business_id, sector, kind, name, body, sort_order)
select null, s.sector, 'pipeline_stage', s.name, null, s.ord
from (values
  ('general','New',1),('general','Contacted',2),('general','Qualified',3),
  ('general','Quoted',4),('general','Negotiation',5),('general','Won',6),('general','Lost',7),
  ('clinic','New enquiry',1),('clinic','Contacted',2),('clinic','Appointment booked',3),
  ('clinic','Visited',4),('clinic','Treatment plan sent',5),('clinic','Won',6),('clinic','Lost',7),
  ('real_estate','New lead',1),('real_estate','Contacted',2),('real_estate','Site visit booked',3),
  ('real_estate','Site visited',4),('real_estate','Offer / Negotiation',5),('real_estate','Won',6),('real_estate','Lost',7),
  ('agency','New lead',1),('agency','Contacted',2),('agency','Discovery call',3),
  ('agency','Proposal sent',4),('agency','Negotiation',5),('agency','Won',6),('agency','Lost',7),
  ('ecommerce','New buyer',1),('ecommerce','Contacted',2),('ecommerce','Order placed',3),
  ('ecommerce','Repeat buyer',4),('ecommerce','Won',5),('ecommerce','Lost',6),
  ('services','New enquiry',1),('services','Contacted',2),('services','Quote sent',3),
  ('services','Job booked',4),('services','Job done',5),('services','Won',6),('services','Lost',7)
) as s(sector, name, ord)
where not exists (
  select 1 from public.cms_sector_templates t
  where t.business_id is null and t.sector = s.sector and t.kind = 'pipeline_stage' and t.name = s.name
);

insert into public.cms_sector_templates (business_id, sector, kind, name, body, sort_order)
select null, s.sector, 'message', s.name, s.body, s.ord
from (values
  ('general','Welcome','Hi {name}, thanks for reaching out to {business}. How can we help you today?',1),
  ('general','Follow-up','Hi {name}, just checking in — did you get a chance to look at the quote we sent?',2),
  ('general','Missed you','Hi {name}, we missed you. Reply when you are free and we will pick up right where we left off.',3),
  ('clinic','Appointment reminder','Hi {name}, a reminder of your appointment at {business} on {date}. Reply YES to confirm.',1),
  ('clinic','After visit','Hi {name}, thank you for visiting {business}. Your next follow-up is due soon — shall we book it?',2),
  ('real_estate','Site visit invite','Hi {name}, the property you asked about is available for a visit this week. Which day suits you?',1),
  ('real_estate','After visit','Hi {name}, thank you for visiting. Would you like the payment plan details for this property?',2),
  ('agency','Proposal follow-up','Hi {name}, have you had a chance to review our proposal? Happy to walk through it on a quick call.',1),
  ('agency','Welcome','Hi {name}, welcome aboard! Your project manager will message you here with the first update.',2),
  ('ecommerce','Order thanks','Hi {name}, thank you for your order with {business}! Your order is confirmed and we will update you here.',1),
  ('ecommerce','Repeat offer','Hi {name}, you bought from us before — here is a small thank-you offer on your next order.',2),
  ('services','Quote follow-up','Hi {name}, your quote from {business} is ready. Shall we book the job for this week?',1),
  ('services','Job done','Hi {name}, your job is complete. If everything looks good, a short review would mean a lot to us.',2)
) as s(sector, name, body, ord)
where not exists (
  select 1 from public.cms_sector_templates t
  where t.business_id is null and t.sector = s.sector and t.kind = 'message' and t.name = s.name
);

-- ============================================================================
-- 15) Seed helper — apply a sector pack to one business (stages + starter
--     automation rules). Called from the app (Templates page / KYC sector).
--     Safe to call again: only inserts when the business has no stages yet.
-- ============================================================================
create or replace function public.cms_seed_business(p_business uuid, p_sector text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sector text := coalesce(nullif(p_sector, ''), 'general');
begin
  if not (p_business in (select public.my_business_ids())) then
    raise exception 'not your business';
  end if;

  -- Pipeline stages for this sector (only if the business has none yet)
  if not exists (select 1 from public.cms_pipeline_stages where business_id = p_business) then
    insert into public.cms_pipeline_stages (business_id, sector, name, sort_order, color, is_won, is_lost)
    select p_business, v_sector, t.name, t.sort_order,
      case when t.name in ('Won') then '#0a7d4f' when t.name in ('Lost') then '#c62828' else '#0a7d4f' end,
      (t.name = 'Won'), (t.name = 'Lost')
    from public.cms_sector_templates t
    where t.business_id is null and t.sector = v_sector and t.kind = 'pipeline_stage'
    order by t.sort_order;
  end if;

  -- Starter automation rules (only if the business has none yet)
  if not exists (select 1 from public.cms_automation_rules where business_id = p_business) then
    insert into public.cms_automation_rules (business_id, name, trigger_event, action, action_delay_days, task_title, active)
    values
      (p_business, 'New lead: follow up same day', 'new_lead', 'create_task', 0, 'Follow up with new lead', true),
      (p_business, 'Quote sent: follow up in 2 days', 'quote_sent', 'create_task', 2, 'Follow up on sent quote', true),
      (p_business, 'Deal won: request a review', 'deal_won', 'create_task', 1, 'Ask customer for a review', true);
  end if;
end;
$$;

-- ============================================================================
-- Done. Verify with:
--   select table_name from information_schema.tables
--   where table_schema='public' and table_name like 'cms\_%';
-- ============================================================================

-- ============================================================================
-- CMS v3 ADDITIONS (kept) (12 Dec 2026) — segments, separated contact sources,
-- customer folder, lead forms, automation runs, AI command audit.
-- Idempotent like the rest of this file. Run in the SAME Supabase project as
-- Branleash (marketing-outreach), after the Branleash base tables exist.
-- Honest status: schema-ready is not engine-live. The automation server
-- runner, extractor, phone/Gmail contact import, public form links and
-- encrypted file upload stay Coming Soon in the UI until connected.
-- Policy: opt-in only, approval before any send/spend, no bulk DM,
-- extractor = public business data only, sources never mixed,
-- customer-folder AI only on command (no background scan/delete).
-- No prices hard-coded: owner-adjustable in settings/Owner Panel.
-- ============================================================================

-- Source separation on the customer record (3 sources, never mixed).
alter table public.cms_customers add column if not exists source_kind text;
alter table public.cms_customers add column if not exists opt_in_at timestamptz;
alter table public.cms_customers add column if not exists opt_in_channel text;
alter table public.cms_customers add column if not exists dnd boolean not null default false;
create index if not exists cms_customers_source_kind_idx
  on public.cms_customers (business_id, source_kind);

-- Import batches: every uploaded sheet / consented import is approved first.
create table if not exists public.cms_import_batches (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  source_kind text not null default 'uploaded', -- consented | extractor | uploaded
  row_count integer not null default 0,
  status text not null default 'approved',      -- approved | rejected
  created_by uuid,
  created_at timestamptz not null default now()
);
create index if not exists cms_import_batches_business_idx
  on public.cms_import_batches (business_id, created_at desc);

-- Segments: saved customer groupings (sending still needs opt-in + approval).
create table if not exists public.cms_segments (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null default '',
  rule_field text not null default 'tag', -- tag | city | source_kind | score | opt_in
  rule_value text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists cms_segments_business_idx
  on public.cms_segments (business_id, created_at desc);

-- Customer folder: notes/files per customer. AI acts only on command;
-- every AI action is audited in cms_ai_commands below.
create table if not exists public.cms_folder_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_id uuid references public.cms_customers(id) on delete set null,
  customer_name text,
  kind text not null default 'note', -- note | file (file = Coming Soon upload)
  note text,
  file_path text,
  created_by uuid,
  created_at timestamptz not null default now()
);
create index if not exists cms_folder_items_business_idx
  on public.cms_folder_items (business_id, created_at desc);

-- Lead forms + submissions (public link/embed = Coming Soon until connected).
create table if not exists public.cms_forms (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null default '',
  fields text not null default 'Name, Phone, Message',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.cms_form_submissions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  form_id uuid references public.cms_forms(id) on delete set null,
  customer_id uuid references public.cms_customers(id) on delete set null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists cms_forms_business_idx
  on public.cms_forms (business_id, created_at desc);
create index if not exists cms_form_submissions_business_idx
  on public.cms_form_submissions (business_id, created_at desc);

-- Automation runs: server-written record. Status includes 'not_connected'
-- so the UI never fakes a running rule. Wallet/send stays server-enforced.
create table if not exists public.cms_automation_runs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  rule_id uuid references public.cms_automation_rules(id) on delete set null,
  customer_id uuid references public.cms_customers(id) on delete set null,
  status text not null default 'not_connected', -- not_connected | queued | done | failed | needs_approval
  detail text,
  created_at timestamptz not null default now()
);
create index if not exists cms_automation_runs_business_idx
  on public.cms_automation_runs (business_id, created_at desc);

-- AI command audit: every AI action on customer data is on-command and
-- approval-gated; this table is the record (who, what, approved or not).
create table if not exists public.cms_ai_commands (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_id uuid references public.cms_customers(id) on delete set null,
  command text not null default '',
  action text,
  approved boolean not null default false,
  created_by uuid,
  created_at timestamptz not null default now()
);
create index if not exists cms_ai_commands_business_idx
  on public.cms_ai_commands (business_id, created_at desc);

-- Tickets: channel + first-response tracking for SLA honesty.
alter table public.cms_tickets add column if not exists channel text;
alter table public.cms_tickets add column if not exists first_response_at timestamptz;

-- RLS for v3 tables: same own-business pattern as v2.
do $$
declare t text;
begin
  for t in select unnest(array['cms_import_batches','cms_segments','cms_folder_items',
                               'cms_forms','cms_form_submissions','cms_automation_runs',
                               'cms_ai_commands'])
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "own business rows" on public.%I', t);
    execute format(
      'create policy "own business rows" on public.%I for all using (business_id in (select public.my_business_ids())) with check (business_id in (select public.my_business_ids()))', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

-- Done. Verify with:
--   select table_name from information_schema.tables
--   where table_schema='public' and table_name like 'cms\_%' order by 1;
-- Expected: 20 cms_* tables (13 from v2 + 7 new in v3).

-- ============================================================================
-- CMS v4 ADDITIONS (14 Dec 2026) — message templates, send approvals
-- (calculation + approval record), grants/triggers for every cms_* table.
-- Idempotent. Honest status: schema-ready is not engine-live. Live channel
-- sending, wallet deduction, public form links, extractor and the 24/7
-- server automation runner stay Coming Soon in the UI until connected.
-- Policy: opt-in only, full calculation + approval before any send/spend,
-- no bulk DM, sources never mixed, prices owner-adjustable (never here).
-- ============================================================================

-- Message templates (customer's own; sector starter packs stay in
-- cms_sector_templates).
create table if not exists public.cms_message_templates (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null default '',
  body text not null default '',
  channel text not null default 'whatsapp',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists cms_message_templates_business_idx
  on public.cms_message_templates (business_id, created_at desc);

-- Send approvals: the calculation shown to the owner BEFORE any send/spend.
-- status: waiting | approved | rejected | sent | failed.
-- 'approved' never means sent; only the connected channel engine may set
-- 'sent', after wallet deduction on the server.
create table if not exists public.cms_approvals (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  title text not null default '',
  segment_id uuid references public.cms_segments(id) on delete set null,
  template_id uuid references public.cms_message_templates(id) on delete set null,
  channel text not null default 'whatsapp',
  opt_in_count integer not null default 0,
  excluded_no_opt_in integer not null default 0,
  rate numeric not null default 0,
  total numeric not null default 0,
  currency text not null default 'PKR',
  status text not null default 'waiting',
  decided_by uuid,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists cms_approvals_business_idx
  on public.cms_approvals (business_id, status, created_at desc);

-- updated_at triggers for tables that lacked them (idempotent).
do $$
declare t text;
begin
  for t in select unnest(array['cms_segments','cms_forms','cms_message_templates','cms_approvals']) loop
    if to_regclass('public.' || t) is not null then
      execute format('alter table public.%I add column if not exists updated_at timestamptz not null default now()', t);
      execute format('drop trigger if exists cms_touch_%I on public.%I', t, t);
      execute format('create trigger cms_touch_%I before update on public.%I for each row execute function public.cms_touch_updated_at()', t, t);
    end if;
  end loop;
end $$;

-- RLS + grants for the v4 tables, and grants for every earlier cms_* table
-- (RLS policies above still decide which rows each business can touch).
do $$
declare t text;
begin
  for t in select unnest(array['cms_message_templates','cms_approvals']) loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "own business rows" on public.%I', t);
    execute format(
      'create policy "own business rows" on public.%I for all using (business_id in (select public.my_business_ids())) with check (business_id in (select public.my_business_ids()))', t);
  end loop;
  for t in
    select table_name from information_schema.tables
    where table_schema = 'public' and table_name like 'cms\_%'
  loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

-- Done. Verify with:
--   select table_name from information_schema.tables
--   where table_schema='public' and table_name like 'cms\_%' order by 1;
-- Expected at that stage: 22 cms_* tables; v9 adds cms_merge_log = 23 total.

-- ============================================================================
-- CMS v5 HARDENING (14 Dec 2026) — micro-audit fixes. Idempotent, safe to
-- re-run. No new tables, no prices, no secrets.
-- 1) Value guards so bad rows can never enter (score range, non-negative
--    money/counts, known status words the app actually writes).
-- 2) anon gets nothing on cms_* (RLS already blocks rows; this removes the
--    table privilege too). authenticated keeps CRUD under RLS.
-- 3) Helper functions: search_path pinned, execute revoked from public/anon.
-- 4) FK lookup indexes the app filters by (customer/deal/stage/company).
-- Honest status unchanged: schema-ready is not engine-live.
-- ============================================================================

-- 1) Value guards (added only if missing; existing valid rows are untouched)
do $$
declare c record;
begin
  for c in select * from (values
    ('cms_customers','cms_customers_score_range','lead_score between 0 and 100'),
    ('cms_customers','cms_customers_ltv_nonneg','lifetime_value >= 0'),
    ('cms_deals','cms_deals_value_nonneg','value >= 0'),
    ('cms_deals','cms_deals_status_known','status in (''open'',''won'',''lost'')'),
    ('cms_tasks','cms_tasks_status_known','status in (''open'',''done'',''missed'')'),
    ('cms_tickets','cms_tickets_status_known','status in (''open'',''resolved'')'),
    ('cms_tickets','cms_tickets_satisfaction_range','satisfaction is null or satisfaction between 1 and 5'),
    ('cms_automation_rules','cms_rules_delay_nonneg','action_delay_days >= 0'),
    ('cms_import_batches','cms_import_rows_nonneg','row_count >= 0'),
    ('cms_approvals','cms_approvals_counts_nonneg','opt_in_count >= 0 and excluded_no_opt_in >= 0 and rate >= 0 and total >= 0'),
    ('cms_approvals','cms_approvals_status_known','status in (''waiting'',''approved'',''rejected'',''sent'',''failed'')')
  ) as v(tbl, con, expr) loop
    if to_regclass('public.' || c.tbl) is not null
       and not exists (select 1 from pg_constraint where conname = c.con) then
      execute format('alter table public.%I add constraint %I check (%s)', c.tbl, c.con, c.expr);
    end if;
  end loop;
end $$;

-- 2) anon: no privileges on any cms_* table (public form links stay Coming
--    Soon; when they connect they will go through a server function, never
--    direct anon inserts into customer data).
do $$
declare t text;
begin
  for t in
    select table_name from information_schema.tables
    where table_schema = 'public' and table_name like 'cms\_%'
  loop
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

-- 3) Helper functions locked down
alter function public.cms_touch_updated_at() set search_path = public;
revoke execute on function public.my_business_ids() from public, anon;
grant execute on function public.my_business_ids() to authenticated, service_role;
revoke execute on function public.cms_seed_business(uuid, text) from public, anon;
grant execute on function public.cms_seed_business(uuid, text) to authenticated, service_role;

-- 4) FK / filter indexes (idempotent)
create index if not exists cms_deals_customer_idx on public.cms_deals (customer_id);
create index if not exists cms_deals_stage_idx on public.cms_deals (stage_id);
create index if not exists cms_deals_company_idx on public.cms_deals (company_id);
create index if not exists cms_tasks_customer_idx on public.cms_tasks (customer_id);
create index if not exists cms_tasks_deal_idx on public.cms_tasks (deal_id);
create index if not exists cms_tasks_due_idx on public.cms_tasks (business_id, status, due_at);
create index if not exists cms_activities_customer_idx on public.cms_activities (customer_id, created_at desc);
create index if not exists cms_tickets_customer_idx on public.cms_tickets (customer_id);
create index if not exists cms_customers_company_idx on public.cms_customers (company_id);
create index if not exists cms_notes_customer_idx on public.cms_internal_notes (customer_id, created_at desc);
create index if not exists cms_form_submissions_form_idx on public.cms_form_submissions (form_id, created_at desc);

-- Done. Verify with:
--   select count(*) from information_schema.tables
--   where table_schema='public' and table_name like 'cms\_%';  -- expect 22 before v9 section, 23 after
--   select conname from pg_constraint where conname like 'cms\_%' order by 1;

-- ============================================================================
-- CMS v9 ADDITIONS (14 Dec 2026) — protocol finalisation. Idempotent, additive
-- only: no table/column is dropped or renamed, existing rows are untouched.
-- Supports the v9 browser features when cloud sync connects:
--   explainable lead scoring, duplicate merge audit, weighted forecast
--   (stage probability + deal probability override), task reminders/snooze,
--   import-wizard preview counts.
-- Run once in Supabase SQL Editor AFTER the Branleash base tables exist
-- (businesses, team_members). Safe to re-run. No prices, no secrets.
-- Honest status: schema-ready is not engine-live. Live WhatsApp/Email sending,
-- server automation runner and payments stay Coming Soon / connection-phase.
-- ============================================================================

-- 1) Forecast probability: per-stage default + optional per-deal override.
alter table public.cms_pipeline_stages
  add column if not exists probability integer not null default 10;
alter table public.cms_deals
  add column if not exists probability integer;
-- Sensible defaults matching the app (New 10, Contacted 25, Qualified 40,
-- Quoted 60, Negotiation 75, Won 100, Lost 0). Only fills untouched defaults
-- for the standard stage names; owner-edited values are left alone on re-run
-- because probability is set only where it still equals the column default
-- for a stage whose name implies a different standard value.
update public.cms_pipeline_stages set probability = 25 where lower(name) = 'contacted' and probability = 10;
update public.cms_pipeline_stages set probability = 40 where lower(name) = 'qualified' and probability = 10;
update public.cms_pipeline_stages set probability = 60 where lower(name) = 'quoted' and probability = 10;
update public.cms_pipeline_stages set probability = 75 where lower(name) = 'negotiation' and probability = 10;
update public.cms_pipeline_stages set probability = 100 where (lower(name) = 'won' or is_won) and probability = 10;
update public.cms_pipeline_stages set probability = 0 where (lower(name) = 'lost' or is_lost) and probability = 10;

-- 2) Lead-score explainability + last activity (score_reason already exists).
alter table public.cms_customers
  add column if not exists score_reasons jsonb not null default '[]'::jsonb;
alter table public.cms_customers
  add column if not exists last_activity_at timestamptz;
alter table public.cms_customers
  add column if not exists phone_digits text;
update public.cms_customers
   set phone_digits = regexp_replace(coalesce(phone, ''), '\D', '', 'g')
 where phone_digits is null and coalesce(phone, '') <> '';
create index if not exists cms_customers_business_phone_digits_idx
  on public.cms_customers (business_id, phone_digits)
  where phone_digits is not null and phone_digits <> '';
create index if not exists cms_customers_business_last_activity_idx
  on public.cms_customers (business_id, last_activity_at desc);

-- 3) Task reminders + snooze.
alter table public.cms_tasks
  add column if not exists remind_at timestamptz;
alter table public.cms_tasks
  add column if not exists snooze_count integer not null default 0;
create index if not exists cms_tasks_business_remind_idx
  on public.cms_tasks (business_id, remind_at)
  where status = 'open';

-- 4) Import-wizard preview counts on the existing batch record.
alter table public.cms_import_batches
  add column if not exists duplicate_count integer not null default 0;
alter table public.cms_import_batches
  add column if not exists invalid_count integer not null default 0;

-- 5) Duplicate-merge audit log (who merged what into whom, and when).
create table if not exists public.cms_merge_log (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  kept_customer_id uuid references public.cms_customers(id) on delete set null,
  merged_customer_id uuid,
  merged_customer_name text,
  merged_customer_phone text,
  reason text not null default 'same_phone', -- same_phone | same_name_city
  created_by uuid,
  created_at timestamptz not null default now()
);
create index if not exists cms_merge_log_business_idx
  on public.cms_merge_log (business_id, created_at desc);
alter table public.cms_merge_log enable row level security;
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'cms_merge_log'
      and policyname = 'own business rows'
  ) then
    create policy "own business rows" on public.cms_merge_log
      for all
      using (business_id in (select public.my_business_ids()))
      with check (business_id in (select public.my_business_ids()));
  end if;
end $$;

-- 6) Value guards for the new columns (added only if missing).
do $$
declare c record;
begin
  for c in select * from (values
    ('cms_pipeline_stages','cms_stages_probability_range','probability between 0 and 100'),
    ('cms_deals','cms_deals_probability_range','probability is null or probability between 0 and 100'),
    ('cms_tasks','cms_tasks_snooze_nonneg','snooze_count >= 0'),
    ('cms_import_batches','cms_import_counts_nonneg','duplicate_count >= 0 and invalid_count >= 0'),
    ('cms_merge_log','cms_merge_reason_known','reason in (''same_phone'',''same_name_city'')')
  ) as v(tbl, con, expr) loop
    if to_regclass('public.' || c.tbl) is not null
       and not exists (select 1 from pg_constraint where conname = c.con) then
      execute format('alter table public.%I add constraint %I check (%s)', c.tbl, c.con, c.expr);
    end if;
  end loop;
end $$;

-- 7) Forecast lookup index (open deals by expected close, per business).
create index if not exists cms_deals_business_close_idx
  on public.cms_deals (business_id, expected_close)
  where status = 'open';

-- 8) Grants: authenticated CRUD under RLS, service_role full, anon nothing.
--    Applies to every cms_* table including cms_merge_log (23 tables total).
do $$
declare t text;
begin
  for t in
    select table_name from information_schema.tables
    where table_schema = 'public' and table_name like 'cms\_%'
  loop
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

-- Done. Verify with:
--   select count(*) from information_schema.tables
--   where table_schema = 'public' and table_name like 'cms\_%';  -- expect 23
--   select column_name from information_schema.columns
--   where table_schema = 'public' and table_name = 'cms_deals'
--     and column_name in ('probability','expected_close');       -- expect 2 rows
