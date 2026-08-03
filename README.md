# VeloxFlux

Business OS for Macedonian freelancers — clients, projects, time tracking,
invoicing, expenses, and УЈП quarterly tax compliance in one app.

Built with **Next.js 14 (App Router)**, **Supabase** (Postgres + Auth), and
**Tailwind CSS**.

## Modules

- **Clients** — contact info, ЕДБ (tax ID) for company clients
- **Projects** — kanban-style board by status, hourly or fixed pricing
- **Time** — quick time logging per project
- **Invoices** — line items, status tracking (Draft → Sent → Paid)
- **Expenses** — categorized, deductible flag
- **Agreements** — contract status tracking (Draft → Sent → Signed → Expired), linked to client and project
- **УЈП Tax Schedule** — auto-calculates each month from paid invoices minus
  deductible expenses (profit): 10% income tax + 28.0% social contributions
  (ПИО 18.8% + health 7.5% + work-injury supplement 0.5% + unemployment
  1.2%) on a base no lower than the current average monthly gross salary
  in North Macedonia (€1,124 / 69,141 MKD for 2026, republished every
  January). Payment is due by the 15th of the following month — this is a
  **monthly** obligation, not quarterly (corrected in this version; see
  `lib/tax.ts` for full sourcing and a note on a pending 2026 legislative
  proposal that may change contribution rates).

## Migrating from an earlier version of this app

If you already deployed a version of this app with a **quarterly** tax
schedule (a `quarter` column on `tax_periods`), that model has been
corrected to **monthly**, matching how УЈП actually assesses this tax. To
migrate an existing Supabase project:

```sql
alter table tax_periods rename column quarter to month;
alter table tax_periods drop constraint if exists tax_periods_quarter_check;
alter table tax_periods add constraint tax_periods_month_check check (month between 1 and 12);
alter table tax_periods rename column net_income_eur to revenue_eur;
alter table tax_periods add column if not exists expenses_eur numeric(12,2) not null default 0;
alter table tax_periods add column if not exists profit_eur numeric(12,2) not null default 0;
alter table tax_periods drop constraint if exists tax_periods_owner_id_year_quarter_key;
alter table tax_periods add constraint tax_periods_owner_id_year_month_key unique (owner_id, year, month);
```

Existing quarterly records won't map cleanly to months (a quarter isn't a
month), so for a clean start you may prefer to just clear old tax_periods
rows and regenerate from your invoice/expense history using the app's
"Generate / Refresh a Month" button instead.

If you already deployed a version of this app **before the `embs` field
was added** to Clients (company registration number, ЕМБС — optional,
alongside ЕДБ), run this once in the Supabase SQL editor to add it without
losing any existing client data:

```sql
alter table clients add column if not exists embs text;
```

## 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL editor, run the contents of `supabase/schema.sql`. This creates
   all seven tables and row-level security policies scoped to `auth.uid()`,
   so each freelancer's data is fully isolated — this is what makes the app
   multi-tenant and safe to sell to multiple customers.
3. In **Authentication → URL Configuration**, add your local and production
   URLs (e.g. `http://localhost:3000/api/auth/callback`) as redirect URLs.
4. Copy your Project URL and anon public key from **Settings → API**.

## 2. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

## 3. Run locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`. Sign in with an email — Supabase sends a
magic link (no password needed).

## 4. Deploy

The fastest path is [Vercel](https://vercel.com):

```bash
npm i -g vercel
vercel
```

Add the same two environment variables in the Vercel project settings, then
add your production domain to Supabase's redirect URL allow-list.

## Auth model

Every table has an `owner_id` column and a row-level security policy that
only allows a user to see and edit their own rows. This means the same
deployment safely serves every customer — no per-tenant infrastructure needed.
Multiple people can sign up and each gets their own isolated workspace.

## Notes for turning this into a paid product

- **Billing**: not included. The fastest add-on is Stripe Checkout +
  Stripe Customer Portal, gated by a `subscriptions` table (or Supabase's
  Stripe sync). This is the main piece to add before charging customers.
- **PDF invoices**: invoice records exist, but PDF generation/emailing isn't
  wired up yet — a good next module, using something like `@react-pdf/renderer`.
- **Onboarding**: currently a bare magic-link login. A short onboarding flow
  (business name, ЕДБ, currency) would help first-run UX.
- **Landing page / marketing site**: not included — this repo is the product
  app only, ready to sit behind a marketing page at your domain root or a
  subdomain like `app.veloxflux.mk`.
