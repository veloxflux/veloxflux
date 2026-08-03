import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { InvoiceActions } from "@/components/ui/invoice-actions";
import { StampBadge } from "@/components/ui/stamp-badge";
import { getLang } from "@/lib/lang";
import { dict } from "@/lib/i18n";

export default async function InvoiceDetailPage({ params }: { params: { id: string } }) {
  const lang = getLang();
  const t = dict[lang].invoices;

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: invoice }, { data: items }] = await Promise.all([
    supabase
      .from("invoices")
      .select("*, clients(name, company, email, edb, phone), projects(name)")
      .eq("id", params.id)
      .single(),
    supabase
      .from("invoice_items")
      .select("*")
      .eq("invoice_id", params.id)
      .order("id"),
  ]);

  if (!invoice) notFound();

  const client = invoice.clients as any;
  const project = invoice.projects as any;
  const lineItems = items ?? [];
  const total = lineItems.reduce((s, li) => s + Number(li.quantity) * Number(li.unit_price_eur), 0);

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6 print:hidden">
        <Link href="/invoices" className="text-sm text-inkdim hover:underline">
          {t.backToInvoices}
        </Link>
        <InvoiceActions
          clientEmail={client?.email ?? null}
          invoiceNumber={invoice.invoice_number}
          amount={lineItems.reduce((s, li) => s + Number(li.quantity) * Number(li.unit_price_eur), 0).toFixed(2)}
          dueDate={invoice.due_date}
          lang={lang}
        />
      </div>

      <div className="bg-white border border-line rounded-stamp p-8 print:border-0 print:p-0">
        <div className="flex items-start justify-between mb-8 pb-6 border-b border-line">
          <div>
            <h1 className="font-display font-bold text-2xl text-ink tracking-tight mb-1">
              {t.docTitle}
            </h1>
            <p className="text-sm tabular-figs text-inkdim">{invoice.invoice_number}</p>
          </div>
          <StampBadge label={invoice.status} lang={lang} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-8">
          <div>
            <p className="text-xs font-mono uppercase tracking-wide text-inkdim mb-2">
              {t.billTo}
            </p>
            <p className="text-sm font-medium text-ink">{client?.name ?? "—"}</p>
            {client?.company && <p className="text-sm text-inkdim">{client.company}</p>}
            {client?.email && <p className="text-sm text-inkdim">{client.email}</p>}
            {client?.edb && <p className="text-sm tabular-figs text-inkdim">EDB {client.edb}</p>}
            {project?.name && <p className="text-sm text-inkdim mt-1">{project.name}</p>}
          </div>
          <div className="text-right">
            <p className="text-xs font-mono uppercase tracking-wide text-inkdim mb-2">
              {t.issuedBy}
            </p>
            <p className="text-sm text-inkdim mb-4">{user?.email}</p>
            <table className="ml-auto text-sm">
              <tbody>
                <tr>
                  <td className="text-xs font-mono uppercase tracking-wide text-inkdim pr-3 py-0.5">
                    {t.issueDate}
                  </td>
                  <td className="tabular-figs text-ink py-0.5">{invoice.issue_date}</td>
                </tr>
                <tr>
                  <td className="text-xs font-mono uppercase tracking-wide text-inkdim pr-3 py-0.5">
                    {t.dueDateLabel}
                  </td>
                  <td className="tabular-figs text-ink py-0.5">{invoice.due_date}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <table className="w-full text-sm mb-6">
          <thead>
            <tr className="border-b border-line text-left text-xs font-mono uppercase tracking-wide text-inkdim">
              <th className="py-2 font-medium">{t.colDescription}</th>
              <th className="py-2 font-medium text-right">{t.colQuantity}</th>
              <th className="py-2 font-medium text-right">{t.colUnitPrice}</th>
              <th className="py-2 font-medium text-right">{t.colLineTotal}</th>
            </tr>
          </thead>
          <tbody>
            {lineItems.map((li) => (
              <tr key={li.id} className="border-b border-line last:border-0">
                <td className="py-2.5 text-ink">{li.description}</td>
                <td className="py-2.5 tabular-figs text-right text-inkdim">{li.quantity}</td>
                <td className="py-2.5 tabular-figs text-right text-inkdim">
                  €{Number(li.unit_price_eur).toFixed(2)}
                </td>
                <td className="py-2.5 tabular-figs text-right text-ink">
                  €{(Number(li.quantity) * Number(li.unit_price_eur)).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end mb-6">
          <div className="w-56 flex items-center justify-between border-t-2 border-ink pt-3">
            <span className="font-display font-bold text-ink">{t.totalLabel}</span>
            <span className="font-display font-bold text-ink tabular-figs text-lg">
              €{total.toFixed(2)}
            </span>
          </div>
        </div>

        {invoice.notes && (
          <div className="pt-4 border-t border-line">
            <p className="text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
              {t.notesLabel}
            </p>
            <p className="text-sm text-inkdim whitespace-pre-wrap">{invoice.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
}
