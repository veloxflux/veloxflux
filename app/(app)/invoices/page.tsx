import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { StatusSelect } from "@/components/ui/status-select";
import { updateInvoiceStatus, deleteInvoice } from "@/lib/actions/invoices";
import { getLang } from "@/lib/lang";
import { dict } from "@/lib/i18n";

const STATUSES = ["Draft", "Sent", "Paid", "Overdue", "Void"];

export default async function InvoicesPage() {
  const lang = getLang();
  const t = dict[lang].invoices;
  const c = dict[lang].common;

  const supabase = createClient();
  const { data: invoices } = await supabase
    .from("invoices")
    .select("*, clients(name)")
    .order("issue_date", { ascending: false });

  const outstanding = (invoices ?? [])
    .filter((i) => i.status === "Sent" || i.status === "Overdue")
    .reduce((s, i) => s + Number(i.gross_amount), 0);

  return (
    <div>
      <PageHeader
        title={t.title}
        subtitle={t.subtitle(outstanding.toFixed(2))}
        action={
          <Link
            href="/invoices/new"
            className="bg-ink text-paper rounded-stamp px-4 py-2 text-sm font-medium hover:bg-ink/90 transition-colors"
          >
            {t.newInvoice}
          </Link>
        }
      />

      <div className="bg-white border border-line rounded-stamp overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs font-mono uppercase tracking-wide text-inkdim">
              <th className="px-4 py-3 font-medium">{t.colNumber}</th>
              <th className="px-4 py-3 font-medium">{t.colClient}</th>
              <th className="px-4 py-3 font-medium">{t.colDue}</th>
              <th className="px-4 py-3 font-medium text-right">{t.colAmount}</th>
              <th className="px-4 py-3 font-medium">{t.colStatus}</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {invoices?.map((inv) => (
              <tr key={inv.id} className="border-b border-line last:border-0 hover:bg-paperdim/40">
                <td className="px-4 py-3 tabular-figs text-ink font-medium">
                  <Link href={`/invoices/${inv.id}`} className="hover:underline">
                    {inv.invoice_number}
                  </Link>
                </td>
                <td className="px-4 py-3 text-inkdim">{(inv.clients as any)?.name || "—"}</td>
                <td className="px-4 py-3 tabular-figs text-inkdim">{inv.due_date}</td>
                <td className="px-4 py-3 tabular-figs text-right text-ink">€{Number(inv.gross_amount).toFixed(2)}</td>
                <td className="px-4 py-3">
                  <StatusSelect
                    current={inv.status}
                    options={STATUSES}
                    lang={lang}
                    action={async (fd: FormData) => {
                      "use server";
                      await updateInvoiceStatus(inv.id, fd.get("status") as string);
                    }}
                  />
                </td>
                <td className="px-4 py-3 text-right">
                  <form
                    action={async () => {
                      "use server";
                      await deleteInvoice(inv.id);
                    }}
                  >
                    <button className="text-xs text-brick hover:underline">{c.remove}</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        {!invoices?.length && (
          <p className="text-sm text-inkdim text-center py-10">{t.emptyTitle}</p>
        )}
      </div>
    </div>
  );
}
