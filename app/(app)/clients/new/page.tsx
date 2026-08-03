import { PageHeader } from "@/components/ui/page-header";
import { SubmitButton } from "@/components/ui/submit-button";
import { createClientRecord } from "@/lib/actions/clients";
import { getLang } from "@/lib/lang";
import { dict } from "@/lib/i18n";

export default function NewClientPage() {
  const lang = getLang();
  const t = dict[lang].clients;

  return (
    <div className="max-w-lg">
      <PageHeader title={t.newTitle} />
      <form action={createClientRecord} className="bg-white border border-line rounded-stamp p-6 space-y-4">
        <Field label={t.fieldName} name="name" required />
        <Field label={t.fieldCompany} name="company" />
        <Field label={t.fieldEmail} name="email" type="email" />
        <Field label={t.fieldPhone} name="phone" />
        <Field label={t.fieldEdb} name="edb" />
        <Field label={t.fieldEmbs} name="embs" />
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
            {t.fieldNotes}
          </label>
          <textarea
            name="notes"
            rows={3}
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
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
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
        className="w-full border border-line rounded-stamp px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
      />
    </div>
  );
}
