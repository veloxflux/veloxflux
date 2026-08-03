import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { SubmitButton } from "@/components/ui/submit-button";
import { createExpense, deleteExpense } from "@/lib/actions/expenses";
import { getLang } from "@/lib/lang";
import { dict } from "@/lib/i18n";

const CATEGORY_VALUES = ["Software", "Hardware", "Travel", "Office", "Marketing", "Other"];

export default async function ExpensesPage() {
  const lang = getLang();
  const t = dict[lang].expenses;
  const c = dict[lang].common;

  const supabase = createClient();
  const [{ data: projects }, { data: expenses }] = await Promise.all([
    supabase.from("projects").select("id, name").order("name"),
    supabase
      .from("expenses")
      .select("*, projects(name)")
      .order("expense_date", { ascending: false })
      .limit(50),
  ]);

  const total = (expenses ?? []).reduce((s, e) => s + Number(e.amount_eur), 0);
  const deductible = (expenses ?? [])
    .filter((e) => e.deductible)
    .reduce((s, e) => s + Number(e.amount_eur), 0);

  return (
    <div>
      <PageHeader
        title={t.title}
        subtitle={t.subtitle(total.toFixed(2), deductible.toFixed(2))}
      />

      <form
        action={createExpense}
        className="bg-white border border-line rounded-stamp p-4 mb-6 flex items-end gap-3 flex-wrap"
      >
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
            {t.fieldCategory}
          </label>
          <select name="category" className="border border-line rounded-stamp px-3 py-2 text-sm bg-white">
            {CATEGORY_VALUES.map((value, i) => (
              <option key={value} value={value}>{t.categories[i]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
            {t.fieldProject}
          </label>
          <select name="project_id" className="border border-line rounded-stamp px-3 py-2 text-sm bg-white min-w-[160px]">
            <option value="">{c.none}</option>
            {projects?.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
            {t.fieldVendor}
          </label>
          <input name="vendor" className="border border-line rounded-stamp px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
            {t.fieldAmount}
          </label>
          <input
            name="amount_eur"
            type="number"
            step="0.01"
            required
            className="border border-line rounded-stamp px-3 py-2 text-sm w-28"
          />
        </div>
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
            {t.fieldDate}
          </label>
          <input
            name="expense_date"
            type="date"
            defaultValue={new Date().toISOString().slice(0, 10)}
            className="border border-line rounded-stamp px-3 py-2 text-sm"
          />
        </div>
        <label className="flex items-center gap-1.5 text-xs text-inkdim pb-2.5">
          <input type="checkbox" name="deductible" defaultChecked /> {t.fieldDeductible}
        </label>
        <SubmitButton>{t.addExpense}</SubmitButton>
      </form>

      <div className="bg-white border border-line rounded-stamp overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs font-mono uppercase tracking-wide text-inkdim">
              <th className="px-4 py-3 font-medium">{t.colDate}</th>
              <th className="px-4 py-3 font-medium">{t.colCategory}</th>
              <th className="px-4 py-3 font-medium">{t.colVendor}</th>
              <th className="px-4 py-3 font-medium">{t.colProject}</th>
              <th className="px-4 py-3 font-medium text-right">{t.colAmount}</th>
              <th className="px-4 py-3 font-medium">{t.colDeductible}</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {expenses?.map((e) => {
              const catIndex = CATEGORY_VALUES.indexOf(e.category);
              const catLabel = catIndex >= 0 ? t.categories[catIndex] : e.category;
              return (
                <tr key={e.id} className="border-b border-line last:border-0 hover:bg-paperdim/40">
                  <td className="px-4 py-3 tabular-figs text-inkdim">{e.expense_date}</td>
                  <td className="px-4 py-3 text-ink">{catLabel}</td>
                  <td className="px-4 py-3 text-inkdim">{e.vendor || "—"}</td>
                  <td className="px-4 py-3 text-inkdim">{(e.projects as any)?.name || "—"}</td>
                  <td className="px-4 py-3 tabular-figs text-right text-ink">€{Number(e.amount_eur).toFixed(2)}</td>
                  <td className="px-4 py-3 text-inkdim">{e.deductible ? c.yes : c.no}</td>
                  <td className="px-4 py-3 text-right">
                    <form
                      action={async () => {
                        "use server";
                        await deleteExpense(e.id);
                      }}
                    >
                      <button className="text-xs text-brick hover:underline">{c.remove}</button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
        {!expenses?.length && (
          <p className="text-sm text-inkdim text-center py-10">{t.emptyTitle}</p>
        )}
      </div>
    </div>
  );
}
