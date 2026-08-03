import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { getLang } from "@/lib/lang";
import { dict, statusLabel } from "@/lib/i18n";

const COLUMNS = ["Active", "On Hold", "Completed", "Cancelled"] as const;

export default async function ProjectsPage() {
  const lang = getLang();
  const t = dict[lang].projects;

  const supabase = createClient();
  const { data: projects } = await supabase
    .from("projects")
    .select("*, clients(name)")
    .order("created_at", { ascending: false });

  return (
    <div>
      <PageHeader
        title={t.title}
        subtitle={t.subtitle(projects?.length ?? 0)}
        action={
          <Link
            href="/projects/new"
            className="bg-ink text-paper rounded-stamp px-4 py-2 text-sm font-medium hover:bg-ink/90 transition-colors"
          >
            {t.newProject}
          </Link>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {COLUMNS.map((col) => {
          const items = (projects ?? []).filter((p) => p.status === col);
          return (
            <div key={col} className="min-w-0">
              <div className="flex items-start justify-between gap-2 mb-3">
                <span className="text-xs font-mono uppercase tracking-wide text-inkdim break-words">
                  {statusLabel(lang, col)}
                </span>
                <span className="text-xs text-inkdim shrink-0">{items.length}</span>
              </div>
              <div className="space-y-2">
                {items.map((p) => (
                  <div
                    key={p.id}
                    className="block bg-white border border-line rounded-stamp p-3 hover:border-gold transition-colors"
                  >
                    <Link href={`/time?project=${p.id}`} className="block">
                      <p className="text-sm font-medium text-ink mb-1">{p.name}</p>
                      <p className="text-xs text-inkdim mb-2">
                        {(p.clients as any)?.name ?? t.noClient}
                      </p>
                      {p.hourly_rate_eur && (
                        <p className="text-xs tabular-figs text-inkdim">
                          €{p.hourly_rate_eur}{t.perHour}
                        </p>
                      )}
                      {p.fixed_price_eur && (
                        <p className="text-xs tabular-figs text-inkdim">
                          €{p.fixed_price_eur} {t.fixed}
                        </p>
                      )}
                    </Link>
                    <Link
                      href={`/projects/${p.id}/edit`}
                      className="text-xs text-inkdim hover:underline hover:text-ink inline-block mt-2"
                    >
                      {dict[lang].common.edit}
                    </Link>
                  </div>
                ))}
                {items.length === 0 && (
                  <div className="border border-dashed border-line rounded-stamp py-6 text-center">
                    <span className="text-xs text-inkdim">{dict[lang].common.empty}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
