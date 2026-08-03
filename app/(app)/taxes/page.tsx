import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { StampBadge } from "@/components/ui/stamp-badge";
import { PaidToggle } from "@/components/ui/paid-toggle";
import { TaxGenerateForm } from "@/components/ui/tax-generate-form";
import { TaxExportTools } from "@/components/ui/tax-export-tools";
import { generateTaxPeriod, markTaxPeriodPaid, deleteTaxPeriod } from "@/lib/actions/taxes";
import {
  taxStatus,
  MIN_MONTHLY_BASE_EUR,
  INCOME_TAX_RATE,
  SOCIAL_CONTRIBUTION_RATE,
} from "@/lib/tax";
import { getLang } from "@/lib/lang";
import { dict, MONTH_NAMES } from "@/lib/i18n";

export default async function TaxesPage() {
  const lang = getLang();
  const t = dict[lang].taxes;
  const monthNames = MONTH_NAMES[lang];

  const supabase = createClient();
  const { data: periods } = await supabase
    .from("tax_periods")
    .select("*")
    .order("year", { ascending: false })
    .order("month", { ascending: false });

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = (now.getMonth() + 1) as
    | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

  const totalDueUnpaid = (periods ?? [])
    .filter((p) => !p.paid)
    .reduce((s, p) => s + Number(p.total_due_eur), 0);

  return (
    <div>
      <PageHeader
        title={t.title}
        subtitle={t.subtitle(totalDueUnpaid.toFixed(2))}
      />

      <TaxExportTools periods={periods ?? []} monthNames={monthNames} lang={lang} />

      <div className="bg-white border border-line rounded-stamp p-4 mb-6 print:hidden">
        <p className="text-xs font-mono uppercase tracking-wide text-inkdim mb-3">
          {t.generateHeading}
        </p>
        <TaxGenerateForm
          action={generateTaxPeriod}
          initialYear={currentYear}
          initialMonth={currentMonth}
          monthNames={monthNames}
          yearLabel={t.fieldYear}
          monthLabel={t.fieldMonth}
          buttonLabel={t.generateButton}
        />
        <p className="text-xs text-inkdim mt-3">
          {t.explainer(
            (INCOME_TAX_RATE * 100).toFixed(0),
            (SOCIAL_CONTRIBUTION_RATE * 100).toFixed(1),
            MIN_MONTHLY_BASE_EUR.toLocaleString()
          )}
        </p>
      </div>

      <div className="bg-white border border-line rounded-stamp overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs font-mono uppercase tracking-wide text-inkdim">
              <th className="px-4 py-3 font-medium">{t.colMonth}</th>
              <th className="px-4 py-3 font-medium text-right">{t.colRevenue}</th>
              <th className="px-4 py-3 font-medium text-right">{t.colExpenses}</th>
              <th className="px-4 py-3 font-medium text-right">{t.colProfit}</th>
              <th className="px-4 py-3 font-medium text-right">{t.colBase}</th>
              <th className="px-4 py-3 font-medium text-right">{t.colIncomeTax}</th>
              <th className="px-4 py-3 font-medium text-right">{t.colContributions}</th>
              <th className="px-4 py-3 font-medium text-right">{t.colTotalDue}</th>
              <th className="px-4 py-3 font-medium">{t.colDueDate}</th>
              <th className="px-4 py-3 font-medium">{t.colStatus}</th>
              <th className="px-4 py-3 print:hidden"></th>
            </tr>
          </thead>
          <tbody>
            {periods?.map((p) => {
              const status = taxStatus(new Date(p.due_date), p.paid, now);
              return (
                <tr key={p.id} className="border-b border-line last:border-0 hover:bg-paperdim/40">
                  <td className="px-4 py-3 font-medium text-ink">
                    {monthNames[p.month - 1]} {p.year}
                  </td>
                  <td className="px-4 py-3 tabular-figs text-right text-inkdim">
                    €{Number(p.revenue_eur).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 tabular-figs text-right text-inkdim">
                    €{Number(p.expenses_eur).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 tabular-figs text-right text-inkdim">
                    €{Number(p.profit_eur).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 tabular-figs text-right text-inkdim">
                    €{Number(p.contribution_base_eur).toFixed(2)}
                    {Number(p.contribution_base_eur) > Number(p.profit_eur) && (
                      <span className="stamp text-amber ml-2 align-middle">
                        {t.floorBadge}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 tabular-figs text-right text-inkdim">
                    €{Number(p.income_tax_eur).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 tabular-figs text-right text-inkdim">
                    €{Number(p.social_contributions_eur).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 tabular-figs text-right text-ink font-medium">
                    €{Number(p.total_due_eur).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 tabular-figs text-inkdim">{p.due_date}</td>
                  <td className="px-4 py-3">
                    <StampBadge label={status} lang={lang} />
                  </td>
                  <td className="px-4 py-3">
                    <PaidToggle id={p.id} paid={p.paid} action={markTaxPeriodPaid} label={t.paidLabel} />
                  </td>
                  <td className="px-4 py-3 text-right print:hidden">
                    <form
                      action={async () => {
                        "use server";
                        await deleteTaxPeriod(p.id);
                      }}
                    >
                      <button className="text-xs text-brick hover:underline">
                        {dict[lang].common.remove}
                      </button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
        {!periods?.length && (
          <p className="text-sm text-inkdim text-center py-10">
            {t.emptyTitle}
          </p>
        )}
      </div>

      {periods?.some((p) => Number(p.contribution_base_eur) > Number(p.profit_eur)) && (
        <p className="text-xs text-inkdim mt-3">
          <span className="stamp text-amber mr-1.5 align-middle">{t.floorBadge}</span>
          {t.floorLegend(MIN_MONTHLY_BASE_EUR.toLocaleString())}
        </p>
      )}
    </div>
  );
}
