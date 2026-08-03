/**
 * Macedonian УЈП (Public Revenue Office) tax rules for freelancers
 * providing professional/intellectual services (доход од самостојна дејност,
 * категорија: професионална и друга интелектуална дејност).
 *
 * Verified against current law and 2026 published figures as of July 2026:
 *  - Личен данок на доход (Personal Income Tax): flat 10% on profit
 *    (revenue minus deductible expenses). Confirmed current via Ministry
 *    of Finance (finance.gov.mk) and УЈП guidance — no progressive bracket
 *    is currently in force for this income type.
 *  - Social contributions total 28.0%, not 27.5% — four components:
 *      ПИО (pension & disability):            18.8%
 *      Здравствено осигурување (health):        7.5%
 *      Дополнителен придонес (work injury):      0.5%
 *      Осигурување за невработеност (unemployment): 1.2%
 *  - Contributions are charged on the GREATER of actual monthly profit or
 *    a minimum monthly base. For "professional and other intellectual
 *    activity" freelancers (the VeloxFlux target audience — developers,
 *    designers, consultants, translators, etc.), that minimum base equals
 *    the average monthly gross salary in North Macedonia, republished
 *    annually by the State Statistical Office / УЈП. For 2026 this is
 *    69,141 MKD/month (≈ €1,124), NOT the ~40,000 MKD figure used in an
 *    earlier version of this file — that lower figure applies to a
 *    different category (занаетчии / craft & economic activity), not to
 *    professional/intellectual freelancers.
 *  - CADENCE CORRECTION: this is a MONTHLY obligation (месечна аконтација),
 *    not quarterly. УЈП's own guidance repeatedly refers to "месечни
 *    аконтации" for самостојна дејност income, due by the 15th of the
 *    FOLLOWING month, reconciled via an annual tax return (due ~30 April,
 *    confirmable until 31 May, final payment by 30 June of the next year).
 *    An earlier version of this app modeled this as quarterly — that was
 *    incorrect and has been corrected here.
 *
 * IMPORTANT — pending legislative change (as of July 2026): a proposal to
 * amend the Law on Contributions from Mandatory Social Insurance is
 * currently in parliamentary procedure, reportedly changing some
 * contribution rates. It had NOT been enacted as of this writing, so the
 * rates below reflect the law currently in force. Re-verify before your
 * next filing period if this becomes law.
 *
 * None of this is tax advice — figures should be confirmed with a
 * licensed accountant or УЈП directly, especially the minimum-base figure,
 * which is republished every January.
 */

export const INCOME_TAX_RATE = 0.10;

export const CONTRIBUTION_RATES = {
  pio: 0.188,           // ПИО — pension & disability insurance
  health: 0.075,        // Здравствено осигурување — health insurance
  healthInjury: 0.005,  // Дополнителен придонес — work injury / occupational illness
  unemployment: 0.012,  // Осигурување за невработеност — unemployment insurance
} as const;

export const SOCIAL_CONTRIBUTION_RATE =
  CONTRIBUTION_RATES.pio +
  CONTRIBUTION_RATES.health +
  CONTRIBUTION_RATES.healthInjury +
  CONTRIBUTION_RATES.unemployment; // 0.28 (28.0%)

/** MKD/EUR fixed peg used for display conversion (denar central parity). */
export const MKD_PER_EUR = 61.5;

/**
 * Minimum monthly contribution base for "professional and other
 * intellectual activity" freelancers, in MKD. This is the average monthly
 * gross salary in North Macedonia and is republished every January by
 * УЈП based on State Statistical Office data. UPDATE THIS EVERY JANUARY.
 * Current value: 69,141 MKD/month, published for use in 2026.
 */
export const MIN_MONTHLY_BASE_MKD = 69_141;
export const MIN_MONTHLY_BASE_EUR = round2(MIN_MONTHLY_BASE_MKD / MKD_PER_EUR);

export type TaxStatus = "Overdue" | "Due Soon" | "Upcoming" | "Paid";

export interface MonthlyTaxCalc {
  profitEur: number;
  contributionBaseEur: number;
  incomeTaxEur: number;
  socialContributionsEur: number;
  totalDueEur: number;
}

/**
 * @param revenueEur   Total invoiced (paid) income for the month.
 * @param expensesEur  Total deductible expenses for the month. The tax base
 *                     for самостојна дејност income is legally revenue MINUS
 *                     expenses (profit), not gross revenue — this was also
 *                     a gap in the previous version, which used gross
 *                     invoice totals directly.
 */
export function calculateMonthlyTax(revenueEur: number, expensesEur: number = 0): MonthlyTaxCalc {
  const profitEur = Math.max(0, revenueEur - expensesEur);
  const contributionBaseEur = Math.max(profitEur, MIN_MONTHLY_BASE_EUR);
  const incomeTaxEur = round2(profitEur * INCOME_TAX_RATE);
  const socialContributionsEur = round2(contributionBaseEur * SOCIAL_CONTRIBUTION_RATE);
  return {
    profitEur: round2(profitEur),
    contributionBaseEur: round2(contributionBaseEur),
    incomeTaxEur,
    socialContributionsEur,
    totalDueEur: round2(incomeTaxEur + socialContributionsEur),
  };
}

/**
 * Monthly advance payment deadline: the 15th of the month FOLLOWING the
 * income month (e.g., July income is due by August 15th). Confirmed via
 * УЈП guidance ("најдоцна до 15-ти во тековниот за претходниот месец").
 */
export function monthDueDate(year: number, month: 1|2|3|4|5|6|7|8|9|10|11|12): Date {
  const dueYear = month === 12 ? year + 1 : year;
  const dueMonth = month === 12 ? 1 : month + 1; // 1-indexed
  return new Date(dueYear, dueMonth - 1, 15);
}

export function taxStatus(dueDate: Date, paid: boolean, now: Date = new Date()): TaxStatus {
  if (paid) return "Paid";
  const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / 86_400_000);
  if (daysUntilDue < 0) return "Overdue";
  if (daysUntilDue <= 7) return "Due Soon"; // shorter window than the old quarterly 14-day one, since the cycle itself is shorter
  return "Upcoming";
}

export const statusStyles: Record<TaxStatus, { text: string; classes: string }> = {
  Overdue: { text: "Overdue", classes: "text-brick" },
  "Due Soon": { text: "Due Soon", classes: "text-amber" },
  Upcoming: { text: "Upcoming", classes: "text-inkdim" },
  Paid: { text: "Paid", classes: "text-teal" },
};

/**
 * Lump-sum (паушално оданочување) eligibility threshold: 2x the average
 * ANNUAL gross salary in North Macedonia, republished each year. Only
 * available to sole tradespeople (СВД) working entirely on their own
 * with no employees — NOT the same category as professional/intellectual
 * freelancers above, but included here since VeloxFlux surfaces both
 * regimes as options.
 */
export const LUMP_SUM_ANNUAL_AVG_SALARY_MKD = 67_951; // 2025 full-year average, applied for 2026 filings
export const LUMP_SUM_THRESHOLD_MKD = LUMP_SUM_ANNUAL_AVG_SALARY_MKD * 12 * 2;
export const LUMP_SUM_THRESHOLD_EUR = round2(LUMP_SUM_THRESHOLD_MKD / MKD_PER_EUR);

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
