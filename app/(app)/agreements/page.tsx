import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { StatusSelect } from "@/components/ui/status-select";
import { updateAgreementStatus, deleteAgreement } from "@/lib/actions/agreements";
import { getLang } from "@/lib/lang";
import { dict } from "@/lib/i18n";

const STATUSES = ["Draft", "Sent", "Signed", "Expired"];

export default async function AgreementsPage() {
  const lang = getLang();
  const t = dict[lang].agreements;
  const c = dict[lang].common;

  const supabase = createClient();
  const { data: agreements } = await supabase
    .from("agreements")
    .select("*, clients(name), projects(name)")
    .order("created_at", { ascending: false });

  return (
    <div>
      <PageHeader
        title={t.title}
        subtitle={t.subtitle(agreements?.length ?? 0)}
        action={
          <Link
            href="/agreements/new"
            className="bg-ink text-paper rounded-stamp px-4 py-2 text-sm font-medium hover:bg-ink/90 transition-colors"
          >
            {t.newAgreement}
          </Link>
        }
      />

      <div className="bg-white border border-line rounded-stamp overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs font-mono uppercase tracking-wide text-inkdim">
              <th className="px-4 py-3 font-medium">{t.colTitle}</th>
              <th className="px-4 py-3 font-medium">{t.colClient}</th>
              <th className="px-4 py-3 font-medium">{t.colProject}</th>
              <th className="px-4 py-3 font-medium">{t.colSignedDate}</th>
              <th className="px-4 py-3 font-medium">{t.colStatus}</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {agreements?.map((a) => (
              <tr key={a.id} className="border-b border-line last:border-0 hover:bg-paperdim/40">
                <td className="px-4 py-3 font-medium text-ink">
                  {a.file_url ? (
                    <a href={a.file_url} target="_blank" rel="noopener" className="hover:underline">
                      {a.title}
                    </a>
                  ) : (
                    a.title
                  )}
                </td>
                <td className="px-4 py-3 text-inkdim">{(a.clients as any)?.name || "—"}</td>
                <td className="px-4 py-3 text-inkdim">{(a.projects as any)?.name || "—"}</td>
                <td className="px-4 py-3 tabular-figs text-inkdim">{a.signed_date || "—"}</td>
                <td className="px-4 py-3">
                  <StatusSelect
                    current={a.status}
                    options={STATUSES}
                    lang={lang}
                    action={async (fd: FormData) => {
                      "use server";
                      await updateAgreementStatus(a.id, fd.get("status") as string);
                    }}
                  />
                </td>
                <td className="px-4 py-3 text-right">
                  <form
                    action={async () => {
                      "use server";
                      await deleteAgreement(a.id);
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
        {!agreements?.length && (
          <p className="text-sm text-inkdim text-center py-10">{t.emptyTitle}</p>
        )}
      </div>
    </div>
  );
}
