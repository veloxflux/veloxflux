import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { SubmitButton } from "@/components/ui/submit-button";
import { updateClientRecord } from "@/lib/actions/clients";
import { getLang } from "@/lib/lang";
import { dict } from "@/lib/i18n";

export default async function EditClientPage({ params }: { params: { id: string } }) {
  const lang = getLang();
  const t = dict[lang].clients;

  const supabase = createClient();
  const { data: client } = await supabase
    .from("clients")
    .select("*")
    .eq("id", params.id)
    .single();

  if (!client) notFound();

  const updateWithId = updateClientRecord.bind(null, client.id);

  return (
    <div className="max-w-lg">
      <PageHeader title={t.editTitle} />
      <form action={updateWithId} className="bg-white border border-line rounded-stamp p-6 space-y-4">
        <Field label={t.fieldName} name="name" required defaultValue={client.name} />
        <Field label={t.fieldCompany} name="company" defaultValue={client.company} />
        <Field label={t.fieldEmail} name="email" type="email" defaultValue={client.email} />
        <Field label={t.fieldPhone} name="phone" defaultValue={client.phone} />
        <Field label={t.fieldEdb} name="edb" defaultValue={client.edb} />
        <Field label={t.fieldEmbs} name="embs" defaultValue={client.embs} />
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
            {t.fieldNotes}
          </label>
          <textarea
            name="notes"
            rows={3}
            defaultValue={client.notes ?? ""}
            className="w-full border border-line rounded-stamp px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
          />
        </div>
        <SubmitButton>{t.saveClient}</SubmitButton>
      </form>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  required = false,
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string | null;
}) {
  return (
    <div>
      <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
        {label}
      </label>
      <input
        type={type}
        name={name}
        required={required}
        defaultValue={defaultValue ?? ""}
        className="w-full border border-line rounded-stamp px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
      />
    </div>
  );
}
