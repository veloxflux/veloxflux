"use client";

import { useFormStatus } from "react-dom";

/**
 * A submit button that automatically disables itself while its parent form
 * action is in flight. Fixes a real issue found during testing: a fast
 * double-click on "Save Client" (and the same pattern on every other
 * "create" form) could fire the server action twice before the first
 * request finished, creating a duplicate row. Using react-dom's
 * useFormStatus is the standard, framework-native way to guard against
 * this — the button becomes unclickable the instant the form starts
 * submitting, and re-enables automatically if the action throws.
 */
export function SubmitButton({
  children,
  pendingLabel = "…",
  className,
}: {
  children: React.ReactNode;
  pendingLabel?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={
        className ??
        "bg-ink text-paper rounded-stamp px-4 py-2 text-sm font-medium hover:bg-ink/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      }
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
