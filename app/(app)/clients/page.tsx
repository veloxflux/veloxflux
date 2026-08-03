import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { deleteClientRecord } from "@/lib/actions/clients";
import { getLang } from "@/lib/lang";
import { dict, type Lang } from "@/lib/i18n";

export default async function ClientsPage() {
  const lang = getLang();
  const t = dict[lang].clients;

  const supabase = createClient();
  const { data: clients } = await supabase
    .from("clients")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div>
      <PageHeader
        title={t.title}
        subtitle={t.subtitle(clients?.length ?? 0)}
        action={
          <Link
            href="/clients/new"
            className="bg-ink text-paper rounded-stamp px-4 py-2 text-sm font-medium hover:bg-ink/90 transition-colors"
          >
            {t.newClient}
          </Link>
        }
      />

      {!clients?.length ? (
        <EmptyState t={t} />
      ) : (
        <div className="bg-white border border-line rounded-stamp overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs font-mono uppercase tracking-wide text-inkdim">
                <th className="px-4 py-3 font-medium">{t.colName}</th>
                <th className="px-4 py-3 font-medium">{t.colCompany}</th>
                <th className="px-4 py-3 font-medium">{t.colEmail}</th>
                <th className="px-4 py-3 font-medium">{t.colEdb}</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c.id} className="border-b border-line last:border-0 hover:bg-paperdim/40">
                  <td className="px-4 py-3 font-medium text-ink">{c.name}</td>
                  <td className="px-4 py-3 text-inkdim">{c.company || "—"}</td>
                  <td className="px-4 py-3 text-inkdim">{c.email || "—"}</td>
                  <td className="px-4 py-3 tabular-figs text-inkdim">{c.edb || "—"}</td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <Link href={`/clients/${c.id}/edit`} className="text-xs text-inkdim hover:underline mr-3">
                      {dict[lang].common.edit}
                    </Link>
                    <form
                      action={async () => {
                        "use server";
                        await deleteClientRecord(c.id);
                      }}
                      className="inline"
                    >
                      <button className="text-xs text-brick hover:underline">
                        {dict[lang].common.remove}
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}
    </div>
  );
}

function EmptyState({ t }: { t: (typeof dict)[Lang]["clients"] }) {
  return (
    <div className="border border-dashed border-line rounded-stamp py-16 text-center">
      <p className="text-sm text-inkdim">{t.emptyTitle}</p>
      <Link href="/clients/new" className="text-sm text-gold hover:underline mt-1 inline-block">
        {t.emptyCta}
      </Link>
    </div>
  );
}
