import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { SubmitButton } from "@/components/ui/submit-button";
import { updateProjectRecord } from "@/lib/actions/projects";
import { getLang } from "@/lib/lang";
import { dict, statusLabel } from "@/lib/i18n";

export default async function EditProjectPage({ params }: { params: { id: string } }) {
  const lang = getLang();
  const t = dict[lang].projects;
  const c = dict[lang].common;

  const supabase = createClient();
  const [{ data: project }, { data: clients }] = await Promise.all([
    supabase.from("projects").select("*").eq("id", params.id).single(),
    supabase.from("clients").select("id, name").order("name"),
  ]);

  if (!project) notFound();

  const updateWithId = updateProjectRecord.bind(null, project.id);

  return (
    <div className="max-w-lg">
      <PageHeader title={t.editTitle} />
      <form action={updateWithId} className="bg-white border border-line rounded-stamp p-6 space-y-4">
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
            {t.fieldName}
          </label>
          <input
            name="name"
            required
            defaultValue={project.name}
            className="w-full border border-line rounded-stamp px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
          />
        </div>

        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
            {t.fieldClient}
          </label>
          <select
            name="client_id"
            defaultValue={project.client_id ?? ""}
            className="w-full border border-line rounded-stamp px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold bg-white"
          >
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
            {t.fieldStatus}
          </label>
          <select
            name="status"
            defaultValue={project.status}
            className="w-full border border-line rounded-stamp px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold bg-white"
          >
            {["Active", "On Hold", "Completed", "Cancelled"].map((s) => (
              <option key={s} value={s}>{statusLabel(lang, s)}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
              {t.fieldHourlyRate}
            </label>
            <input
              name="hourly_rate_eur"
              type="number"
              step="0.01"
              defaultValue={project.hourly_rate_eur ?? ""}
              className="w-full border border-line rounded-stamp px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
            />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
              {t.fieldFixedPrice}
            </label>
            <input
              name="fixed_price_eur"
              type="number"
              step="0.01"
              defaultValue={project.fixed_price_eur ?? ""}
              className="w-full border border-line rounded-stamp px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
              {t.fieldStartDate}
            </label>
            <input
              name="start_date"
              type="date"
              defaultValue={project.start_date ?? ""}
              className="w-full border border-line rounded-stamp px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
            />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
              {t.fieldDueDate}
            </label>
            <input
              name="due_date"
              type="date"
              defaultValue={project.due_date ?? ""}
              className="w-full border border-line rounded-stamp px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
            />
          </div>
        </div>

        <SubmitButton>{t.saveProject}</SubmitButton>
      </form>
    </div>
  );
}
