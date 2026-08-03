"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { calculateMonthlyTax, monthDueDate } from "@/lib/tax";

/**
 * Generates (or refreshes) a monthly tax period from actual invoice income
 * minus deductible expenses for that month. Corrected from the previous
 * quarterly model — see lib/tax.ts for full sourcing notes.
 */
export async function generateTaxPeriod(formData: FormData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const year = parseInt(formData.get("year") as string);
  const month = parseInt(formData.get("month") as string) as
    | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    throw new Error("Please enter a valid year.");
  }
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new Error("Please select a valid month.");
  }

  const start = new Date(year, month - 1, 1).toISOString().slice(0, 10);
  const end = new Date(year, month, 0).toISOString().slice(0, 10);

  const [{ data: invoices }, { data: expenses }] = await Promise.all([
    supabase
      .from("invoices")
      .select("gross_amount")
      .eq("owner_id", user.id)
      .eq("status", "Paid")
      .gte("issue_date", start)
      .lte("issue_date", end),
    supabase
      .from("expenses")
      .select("amount_eur")
      .eq("owner_id", user.id)
      .eq("deductible", true)
      .gte("expense_date", start)
      .lte("expense_date", end),
  ]);

  const revenue = (invoices ?? []).reduce((s, i) => s + Number(i.gross_amount), 0);
  const expenseTotal = (expenses ?? []).reduce((s, e) => s + Number(e.amount_eur), 0);
  const calc = calculateMonthlyTax(revenue, expenseTotal);
  const dueDate = monthDueDate(year, month).toISOString().slice(0, 10);

  const { error } = await supabase.from("tax_periods").upsert(
    {
      owner_id: user.id,
      year,
      month,
      revenue_eur: Math.round(revenue * 100) / 100,
      expenses_eur: Math.round(expenseTotal * 100) / 100,
      profit_eur: calc.profitEur,
      contribution_base_eur: calc.contributionBaseEur,
      income_tax_eur: calc.incomeTaxEur,
      social_contributions_eur: calc.socialContributionsEur,
      total_due_eur: calc.totalDueEur,
      due_date: dueDate,
    },
    { onConflict: "owner_id,year,month" }
  );

  if (error) throw new Error(error.message);
  revalidatePath("/taxes");
}

export async function markTaxPeriodPaid(id: string, paid: boolean) {
  const supabase = createClient();
  const { error } = await supabase
    .from("tax_periods")
    .update({ paid, paid_date: paid ? new Date().toISOString().slice(0, 10) : null })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/taxes");
}

export async function deleteTaxPeriod(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from("tax_periods").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/taxes");
}
