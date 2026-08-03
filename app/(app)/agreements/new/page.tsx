import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { SubmitButton } from "@/components/ui/submit-button";
import { createAgreement } from "@/lib/actions/agreements";
import { getLang } from "@/lib/lang";
import { dict } from "@/lib/i18n";

export default async function NewAgreementPage() {
  const lang = getLang();
  const t = dict[lang].agreements;
  const c = dict[lang].common;

  const supabase = createClient();
  const [{ data: clients }, { data: projects }] = await Promise.all([
    supabase.from("clients").select("id, name").order("name"),
    supabase.from("projects").select("id, name").order("name"),
  ]);

  return (
    <div className="max-w-lg">
      <PageHeader title={t.newTitle} />
      <form action={createAgreement} className="bg-white border border-line rounded-stamp p-6 space-y-4">
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
            {t.fieldTitle}
          </label>
          <input
            name="title"
            required
            placeholder={t.fieldTitlePlaceholder}
            className="w-full border border-line rounded-stamp px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
          />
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

        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
            {t.fieldFileUrl}
          </label>
          <input
            name="file_url"
            type="url"
            placeholder="https://..."
            className="w-full border border-line rounded-stamp px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
          />
          <p className="text-xs text-inkdim mt-1.5">
            {t.fileUrlNote}
          </p>
        </div>

        <SubmitButton>{t.saveAgreement}</SubmitButton>
      </form>
    </div>
  );
}
