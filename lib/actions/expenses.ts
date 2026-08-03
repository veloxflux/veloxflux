"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createExpense(formData: FormData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from("expenses").insert({
    owner_id: user.id,
    project_id: (formData.get("project_id") as string) || null,
    category: formData.get("category") as string,
    vendor: (formData.get("vendor") as string) || null,
    amount_eur: parseFloat(formData.get("amount_eur") as string),
    expense_date: (formData.get("expense_date") as string) || new Date().toISOString().slice(0, 10),
    deductible: formData.get("deductible") === "on",
  });

  if (error) throw new Error(error.message);
  revalidatePath("/expenses");
}

export async function deleteExpense(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from("expenses").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/expenses");
}
