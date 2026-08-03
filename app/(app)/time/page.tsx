import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { SubmitButton } from "@/components/ui/submit-button";
import { createTimeEntry, deleteTimeEntry } from "@/lib/actions/time";
import { getLang } from "@/lib/lang";
import { dict } from "@/lib/i18n";

export default async function TimePage() {
  const lang = getLang();
  const t = dict[lang].time;
  const c = dict[lang].common;

  const supabase = createClient();
  const [{ data: projects }, { data: entries }] = await Promise.all([
    supabase.from("projects").select("id, name").order("name"),
    supabase
      .from("time_entries")
      .select("*, projects(name)")
      .order("entry_date", { ascending: false })
      .limit(50),
  ]);

  const totalHours = (entries ?? []).reduce((sum, e) => sum + Number(e.hours), 0);

  return (
    <div>
      <PageHeader title={t.title} subtitle={t.subtitle(totalHours.toFixed(1))} />

      <form
        action={createTimeEntry}
        className="bg-white border border-line rounded-stamp p-4 mb-6 flex items-end gap-3 flex-wrap"
      >
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
            {t.fieldProject}
          </label>
          <select
            name="project_id"
            required
            className="border border-line rounded-stamp px-3 py-2 text-sm bg-white min-w-[180px]"
          >
            {projects?.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
            {t.fieldDate}
          </label>
          <input
            name="entry_date"
            type="date"
            defaultValue={new Date().toISOString().slice(0, 10)}
            className="border border-line rounded-stamp px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
            {t.fieldHours}
          </label>
          <input
            name="hours"
            type="number"
            step="0.25"
            required
            className="border border-line rounded-stamp px-3 py-2 text-sm w-24"
          />
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
            {t.fieldDescription}
          </label>
          <input
            name="description"
            className="w-full border border-line rounded-stamp px-3 py-2 text-sm"
          />
        </div>
        <SubmitButton>{t.logTime}</SubmitButton>
      </form>

      <div className="bg-white border border-line rounded-stamp overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs font-mono uppercase tracking-wide text-inkdim">
              <th className="px-4 py-3 font-medium">{t.colDate}</th>
              <th className="px-4 py-3 font-medium">{t.colProject}</th>
              <th className="px-4 py-3 font-medium">{t.colDescription}</th>
              <th className="px-4 py-3 font-medium text-right">{t.colHours}</th>
              <th className="px-4 py-3 font-medium">{t.colBilled}</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {entries?.map((e) => (
              <tr key={e.id} className="border-b border-line last:border-0 hover:bg-paperdim/40">
                <td className="px-4 py-3 tabular-figs text-inkdim">{e.entry_date}</td>
                <td className="px-4 py-3 text-ink font-medium">{(e.projects as any)?.name}</td>
                <td className="px-4 py-3 text-inkdim">{e.description || "—"}</td>
                <td className="px-4 py-3 tabular-figs text-right text-ink">{e.hours}</td>
                <td className="px-4 py-3 text-inkdim">{e.billed ? c.yes : c.no}</td>
                <td className="px-4 py-3 text-right">
                  <form
                    action={async () => {
                      "use server";
                      await deleteTimeEntry(e.id);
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
        {!entries?.length && (
          <p className="text-sm text-inkdim text-center py-10">{t.emptyTitle}</p>
        )}
      </div>
    </div>
  );
}
