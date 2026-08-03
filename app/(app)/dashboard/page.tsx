import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { StampBadge } from "@/components/ui/stamp-badge";
import { taxStatus } from "@/lib/tax";
import { getLang } from "@/lib/lang";
import { dict, MONTH_NAMES } from "@/lib/i18n";

export default async function DashboardPage() {
  const lang = getLang();
  const t = dict[lang].dashboard;
  const monthNames = MONTH_NAMES[lang];

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [
    { count: clientCount },
    { count: activeProjectCount },
    { data: outstandingInvoices },
    { data: nextTaxPeriod },
  ] = await Promise.all([
    supabase.from("clients").select("id", { count: "exact", head: true }),
    supabase
      .from("projects")
      .select("id", { count: "exact", head: true })
      .eq("status", "Active"),
    supabase.from("invoices").select("gross_amount, status").in("status", ["Sent", "Overdue"]),
    supabase
      .from("tax_periods")
      .select("*")
      .eq("paid", false)
      .order("due_date", { ascending: true })
      .limit(1),
  ]);

  const outstanding = (outstandingInvoices ?? []).reduce(
    (s, i) => s + Number(i.gross_amount),
    0
  );
  const upcomingTax = nextTaxPeriod?.[0];

  return (
    <div>
      <PageHeader
        title={t.title}
        subtitle={user?.email ? t.signedInAs(user.email) : undefined}
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <StatCard label={t.clients} value={String(clientCount ?? 0)} />
        <StatCard label={t.activeProjects} value={String(activeProjectCount ?? 0)} />
        <StatCard label={t.outstanding} value={`€${outstanding.toFixed(2)}`} />
        <StatCard
          label={t.nextTaxDue}
          value={upcomingTax ? `€${Number(upcomingTax.total_due_eur).toFixed(2)}` : "—"}
          sub={upcomingTax ? `${monthNames[upcomingTax.month - 1]} ${upcomingTax.year} · ${upcomingTax.due_date}` : t.noPeriodsYet}
        />
      </div>

      {upcomingTax && (
        <div className="bg-white border border-line rounded-stamp p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-mono uppercase tracking-wide text-inkdim mb-1">
              {t.nextFiling}
            </p>
            <p className="text-sm text-ink">
              {monthNames[upcomingTax.month - 1]} {upcomingTax.year} — {t.due} {upcomingTax.due_date}
            </p>
          </div>
          <StampBadge label={taxStatus(new Date(upcomingTax.due_date), upcomingTax.paid)} lang={lang} />
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="bg-white border border-line rounded-stamp p-4 min-w-0">
      <p className="text-xs font-mono uppercase tracking-wide text-inkdim mb-2 break-words">{label}</p>
      <p className="font-display font-bold text-2xl text-ink tabular-figs truncate" title={value}>{value}</p>
      {sub && <p className="text-xs text-inkdim mt-1 break-words">{sub}</p>}
    </div>
  );
}
