import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { SubmitButton } from "@/components/ui/submit-button";
import { createInvoice } from "@/lib/actions/invoices";
import { getLang } from "@/lib/lang";
import { dict } from "@/lib/i18n";

export default async function NewInvoicePage() {
  const lang = getLang();
  const t = dict[lang].invoices;
  const c = dict[lang].common;

  const supabase = createClient();
  const [{ data: clients }, { data: projects }, { count }] = await Promise.all([
    supabase.from("clients").select("id, name").order("name"),
    supabase.from("projects").select("id, name").order("name"),
    supabase.from("invoices").select("id", { count: "exact", head: true }),
  ]);

  const nextNumber = `INV-${String((count ?? 0) + 1).padStart(4, "0")}`;

  return (
    <div className="max-w-lg">
      <PageHeader title={t.newTitle} />
      <form action={createInvoice} className="bg-white border border-line rounded-stamp p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
              {t.fieldInvoiceNumber}
            </label>
            <input
              name="invoice_number"
              defaultValue={nextNumber}
              required
              className="w-full border border-line rounded-stamp px-3 py-2 text-sm tabular-figs focus:outline-none focus:ring-2 focus:ring-gold"
            />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
              {t.fieldDueDate}
            </label>
            <input
              name="due_date"
              type="date"
              required
              className="w-full border border-line rounded-stamp px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
            {t.fieldClient}
          </label>
          <select name="client_id" className="w-full border border-line rounded-stamp px-3 py-2 text-sm bg-white">
            <option value="">{c.none}</option>
            {clients?.map((cl) => (
              <option key={cl.id} value={cl.id}>
                {cl.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
            {t.fieldProject}
          </label>
          <select name="project_id" className="w-full border border-line rounded-stamp px-3 py-2 text-sm bg-white">
            <option value="">{c.none}</option>
            {projects?.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="ledger-rule pt-4">
          <p className="text-xs font-mono uppercase tracking-wide text-inkdim mb-3">{t.lineItem}</p>
          <div>
            <label className="block text-xs text-inkdim mb-1.5">{t.fieldDescription}</label>
            <input
              name="description"
              required
              className="w-full border border-line rounded-stamp px-3 py-2 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-gold"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-inkdim mb-1.5">{t.fieldQuantity}</label>
              <input
                name="quantity"
                type="number"
                step="0.01"
                defaultValue={1}
                className="w-full border border-line rounded-stamp px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
              />
            </div>
            <div>
              <label className="block text-xs text-inkdim mb-1.5">{t.fieldUnitPrice}</label>
              <input
                name="unit_price_eur"
                type="number"
                step="0.01"
                required
                className="w-full border border-line rounded-stamp px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
              />
            </div>
          </div>
        </div>

        <SubmitButton>{t.createInvoice}</SubmitButton>
      </form>
    </div>
  );
}
