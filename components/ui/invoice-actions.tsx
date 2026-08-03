"use client";

import { dict, type Lang } from "@/lib/i18n";

export function InvoiceActions({
  clientEmail,
  invoiceNumber,
  amount,
  dueDate,
  lang,
}: {
  clientEmail: string | null;
  invoiceNumber: string;
  amount: string;
  dueDate: string;
  lang: Lang;
}) {
  const t = dict[lang].invoices;

  function handlePrint() {
    window.print();
  }

  const mailtoHref = clientEmail
    ? `mailto:${encodeURIComponent(clientEmail)}?subject=${encodeURIComponent(
        t.emailSubject(invoiceNumber)
      )}&body=${encodeURIComponent(t.emailBody(invoiceNumber, amount, dueDate))}`
    : undefined;

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <button
        onClick={handlePrint}
        className="border border-line rounded-stamp px-3 py-2 text-xs font-medium text-ink hover:bg-paperdim transition-colors"
      >
        {t.printButton}
      </button>
      {mailtoHref ? (
        <a
          href={mailtoHref}
          className="border border-line rounded-stamp px-3 py-2 text-xs font-medium text-ink hover:bg-paperdim transition-colors"
        >
          {t.emailButton}
        </a>
      ) : (
        <span
          title={t.noClientEmail}
          className="border border-line rounded-stamp px-3 py-2 text-xs font-medium text-inkdim opacity-50 cursor-not-allowed"
        >
          {t.emailButton}
        </span>
      )}
    </div>
  );
}
