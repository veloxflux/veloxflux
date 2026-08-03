-- VeloxFlux schema
-- Run this in the Supabase SQL editor (or via `supabase db push`).
-- Multi-tenant: every row is scoped to auth.uid() via owner_id + RLS.

create extension if not exists "pgcrypto";

-- ---------- CLIENTS ----------
create table clients (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  company text,
  email text,
  phone text,
  edb text,          -- Macedonian tax ID (ЕДБ), if the client is a company
  embs text,         -- Macedonian company registration number (ЕМБС), optional
  notes text,
  created_at timestamptz not null default now()
);

-- ---------- PROJECTS ----------
create table projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid references clients(id) on delete set null,
  name text not null,
  status text not null default 'Active' check (status in ('Active','On Hold','Completed','Cancelled')),
  hourly_rate_eur numeric(10,2),
  fixed_price_eur numeric(10,2),
  start_date date,
  due_date date,
  notes text,
  created_at timestamptz not null default now()
);

-- ---------- TIME ENTRIES ----------
create table time_entries (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  entry_date date not null default current_date,
  hours numeric(6,2) not null check (hours > 0),
  description text,
  billed boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- AGREEMENTS ----------
create table agreements (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid references clients(id) on delete set null,
  project_id uuid references projects(id) on delete set null,
  title text not null,
  status text not null default 'Draft' check (status in ('Draft','Sent','Signed','Expired')),
  file_url text,
  signed_date date,
  created_at timestamptz not null default now()
);

-- ---------- INVOICES ----------
create table invoices (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid references clients(id) on delete set null,
  project_id uuid references projects(id) on delete set null,
  invoice_number text not null,
  status text not null default 'Draft' check (status in ('Draft','Sent','Paid','Overdue','Void')),
  issue_date date not null default current_date,
  due_date date not null,
  currency text not null default 'EUR',
  gross_amount numeric(12,2) not null default 0,
  paid_date date,
  notes text,
  created_at timestamptz not null default now(),
  unique (owner_id, invoice_number)
);

create table invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references invoices(id) on delete cascade,
  description text not null,
  quantity numeric(10,2) not null default 1,
  unit_price_eur numeric(10,2) not null default 0
);

-- ---------- EXPENSES ----------
create table expenses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  category text not null default 'Other',
  vendor text,
  amount_eur numeric(10,2) not null,
  expense_date date not null default current_date,
  deductible boolean not null default true,
  receipt_url text,
  notes text,
  created_at timestamptz not null default now()
);

-- ---------- УЈП TAX SCHEDULE (MONTHLY) ----------
-- CORRECTED: this is a monthly obligation (месечна аконтација), not
-- quarterly. See lib/tax.ts for full sourcing notes. If you deployed an
-- earlier version of this schema with a `quarter` column, see the
-- migration note in README.md before applying this version.
create table tax_periods (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  year int not null,
  month int not null check (month between 1 and 12),
  revenue_eur numeric(12,2) not null default 0,
  expenses_eur numeric(12,2) not null default 0,
  profit_eur numeric(12,2) not null default 0,
  contribution_base_eur numeric(12,2) not null default 0,
  income_tax_eur numeric(12,2) not null default 0,
  social_contributions_eur numeric(12,2) not null default 0,
  total_due_eur numeric(12,2) not null default 0,
  due_date date not null,
  paid boolean not null default false,
  paid_date date,
  created_at timestamptz not null default now(),
  unique (owner_id, year, month)
);

-- ================= INDEXES =================
create index on projects (owner_id);
create index on time_entries (owner_id, project_id);
create index on invoices (owner_id, client_id);
create index on invoice_items (invoice_id);
create index on expenses (owner_id, project_id);
create index on tax_periods (owner_id, year, month);

-- ================= ROW LEVEL SECURITY =================
alter table clients enable row level security;
alter table projects enable row level security;
alter table time_entries enable row level security;
alter table agreements enable row level security;
alter table invoices enable row level security;
alter table invoice_items enable row level security;
alter table expenses enable row level security;
alter table tax_periods enable row level security;

-- Owner-scoped policies (same pattern per table)
create policy "clients_owner_all" on clients for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "projects_owner_all" on projects for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "time_entries_owner_all" on time_entries for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "agreements_owner_all" on agreements for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "invoices_owner_all" on invoices for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "expenses_owner_all" on expenses for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "tax_periods_owner_all" on tax_periods for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- invoice_items has no owner_id directly; scope through the parent invoice
create policy "invoice_items_owner_all" on invoice_items for all
  using (exists (select 1 from invoices i where i.id = invoice_id and i.owner_id = auth.uid()))
  with check (exists (select 1 from invoices i where i.id = invoice_id and i.owner_id = auth.uid()));
