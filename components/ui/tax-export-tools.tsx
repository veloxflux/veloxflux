"use client";

import { useState } from "react";
import { dict, type Lang } from "@/lib/i18n";

interface TaxPeriodRow {
  year: number;
  month: number;
  revenue_eur: number;
  expenses_eur: number;
  profit_eur: number;
  contribution_base_eur: number;
  income_tax_eur: number;
  social_contributions_eur: number;
  total_due_eur: number;
  due_date: string;
  paid: boolean;
}

export function TaxExportTools({
  periods,
  monthNames,
  lang,
}: {
  periods: TaxPeriodRow[];
  monthNames: string[];
  lang: Lang;
}) {
  const t = dict[lang].taxes;
  const [copied, setCopied] = useState(false);

  function monthLabel(p: TaxPeriodRow) {
    return `${monthNames[p.month - 1]} ${p.year}`;
  }

  const headers = [
    t.colMonth, t.colRevenue, t.colExpenses, t.colProfit, t.colBase,
    t.colIncomeTax, t.colContributions, t.colTotalDue, t.colDueDate, t.colStatus,
  ];

  function rowsAsArrays() {
    return periods.map((p) => [
      monthLabel(p),
      Number(p.revenue_eur).toFixed(2),
      Number(p.expenses_eur).toFixed(2),
      Number(p.profit_eur).toFixed(2),
      Number(p.contribution_base_eur).toFixed(2),
      Number(p.income_tax_eur).toFixed(2),
      Number(p.social_contributions_eur).toFixed(2),
      Number(p.total_due_eur).toFixed(2),
      p.due_date,
      p.paid ? t.paidLabel : t.statusUnpaid,
    ]);
  }

  async function handleExportExcel() {
    const XLSX = await import("xlsx");
    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rowsAsArrays()]);
    worksheet["!cols"] = headers.map(() => ({ wch: 16 }));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "UJP Tax");
    XLSX.writeFile(workbook, `veloxflux-ujp-tax-${Date.now()}.xlsx`);
  }

  async function handleExportPdf() {
    const { jsPDF } = await import("jspdf");
    const autoTable = (await import("jspdf-autotable")).default;
    const doc = new jsPDF({ orientation: "landscape" });
    doc.setFontSize(14);
    doc.text(t.title, 14, 16);
    autoTable(doc, {
      head: [headers],
      body: rowsAsArrays(),
      startY: 22,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [27, 35, 32] },
    });
    doc.save(`veloxflux-ujp-tax-${Date.now()}.pdf`);
  }

  async function handleCopySummary() {
    const lines = periods.map((p) => {
      const status = p.paid ? t.paidLabel : t.statusUnpaid;
      return `${monthLabel(p)}: ${t.colTotalDue} €${Number(p.total_due_eur).toFixed(2)} — ${t.colDueDate} ${p.due_date} — ${status}`;
    });
    const text = `${t.title}\n${lines.join("\n")}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API can be blocked in some browser contexts (e.g. insecure
      // origins or denied permission) — fail silently rather than throw,
      // since this is a convenience action, not a critical one.
    }
  }

  function handlePrint() {
    window.print();
  }

  const hasPeriods = periods.length > 0;

  return (
    <div className="bg-white border border-line rounded-stamp p-4 mb-6 print:hidden">
      <p className="text-xs font-mono uppercase tracking-wide text-inkdim mb-3">
        {t.toolsHeading}
      </p>
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={handlePrint}
          disabled={!hasPeriods}
          className="border border-line rounded-stamp px-3 py-2 text-xs font-medium text-ink hover:bg-paperdim transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {t.printButton}
        </button>
        <button
          onClick={handleExportExcel}
          disabled={!hasPeriods}
          className="border border-line rounded-stamp px-3 py-2 text-xs font-medium text-ink hover:bg-paperdim transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {t.exportExcelButton}
        </button>
        <button
          onClick={handleExportPdf}
          disabled={!hasPeriods}
          className="border border-line rounded-stamp px-3 py-2 text-xs font-medium text-ink hover:bg-paperdim transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {t.exportPdfButton}
        </button>
        <button
          onClick={handleCopySummary}
          disabled={!hasPeriods}
          className="border border-line rounded-stamp px-3 py-2 text-xs font-medium text-ink hover:bg-paperdim transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {copied ? t.copiedConfirmation : t.copySummaryButton}
        </button>
      </div>
      <div className="border-t border-line pt-3">
        <p className="text-xs font-mono uppercase tracking-wide text-inkdim mb-2">
          {t.payHeading}
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          <a
            href="https://www.ujp.gov.mk/e/plakjanje"
            target="_blank"
            rel="noopener noreferrer"
            className="text-golddark hover:underline"
          >
            {t.payInfoLink} ↗
          </a>
          <a
            href="https://e-ujp.ujp.gov.mk"
            target="_blank"
            rel="noopener noreferrer"
            className="text-golddark hover:underline"
          >
            {t.payPortalLink} ↗
          </a>
        </div>
      </div>
    </div>
  );
}
