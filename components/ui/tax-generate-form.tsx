"use client";

import { useState } from "react";
import { SubmitButton } from "@/components/ui/submit-button";

/**
 * Fixes a real bug: the previous version used <select defaultValue={currentMonth}>
 * where currentMonth was recomputed from `new Date()` on every server re-render.
 * Since this form lives inside a Server Component, each revalidation after a
 * submission (e.g. from generateTaxPeriod's revalidatePath) re-renders the page
 * with a freshly computed "current month" — and because defaultValue only
 * applies on mount, in practice the select's visible/submitted value kept
 * getting out of sync with what the user had actually picked, so choosing a
 * month other than the one first generated silently had no effect.
 *
 * The fix: make year/month fully controlled with local state that's seeded
 * once on mount and only changes in response to the user's own input —
 * never recalculated by a parent re-render.
 */
export function TaxGenerateForm({
  action,
  initialYear,
  initialMonth,
  monthNames,
  yearLabel,
  monthLabel,
  buttonLabel,
}: {
  action: (formData: FormData) => void;
  initialYear: number;
  initialMonth: number;
  monthNames: string[];
  yearLabel: string;
  monthLabel: string;
  buttonLabel: string;
}) {
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);

  return (
    <form action={action} className="flex items-end gap-3 flex-wrap">
      <div>
        <label className="block text-xs text-inkdim mb-1.5">{yearLabel}</label>
        <input
          name="year"
          type="number"
          value={year}
          onChange={(e) => setYear(parseInt(e.target.value, 10) || initialYear)}
          className="border border-line rounded-stamp px-3 py-2 text-sm w-24 tabular-figs"
        />
      </div>
      <div>
        <label className="block text-xs text-inkdim mb-1.5">{monthLabel}</label>
        <select
          name="month"
          value={month}
          onChange={(e) => setMonth(parseInt(e.target.value, 10))}
          className="border border-line rounded-stamp px-3 py-2 text-sm bg-white"
        >
          {monthNames.map((name, i) => (
            <option key={i + 1} value={i + 1}>
              {name}
            </option>
          ))}
        </select>
      </div>
      <SubmitButton pendingLabel="…">{buttonLabel}</SubmitButton>
    </form>
  );
}
