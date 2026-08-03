"use client";

import { statusLabel, type Lang } from "@/lib/i18n";

export function StatusSelect({
  action,
  current,
  options,
  lang = "en",
}: {
  action: (formData: FormData) => void;
  current: string;
  options: string[];
  lang?: Lang;
}) {
  return (
    <form action={action}>
      <select
        name="status"
        defaultValue={current}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className="stamp bg-transparent border-0 cursor-pointer"
      >
        {options.map((s) => (
          <option key={s} value={s}>
            {statusLabel(lang, s)}
          </option>
        ))}
      </select>
    </form>
  );
}
