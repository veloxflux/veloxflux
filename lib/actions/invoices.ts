"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createInvoice(formData: FormData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const quantity = parseFloat(formData.get("quantity") as string) || 1;
  const unitPrice = parseFloat(formData.get("unit_price_eur") as string) || 0;
  const grossAmount = quantity * unitPrice;

  const { data: invoice, error } = await supabase
    .from("invoices")
    .insert({
      owner_id: user.id,
      client_id: (formData.get("client_id") as string) || null,
      project_id: (formData.get("project_id") as string) || null,
      invoice_number: formData.get("invoice_number") as string,
      status: "Draft",
      issue_date: (formData.get("issue_date") as string) || new Date().toISOString().slice(0, 10),
      due_date: formData.get("due_date") as string,
      gross_amount: grossAmount,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  await supabase.from("invoice_items").insert({
    invoice_id: invoice.id,
    description: formData.get("description") as string,
    quantity,
    unit_price_eur: unitPrice,
  });

  revalidatePath("/invoices");
  redirect("/invoices");
}

export async function updateInvoiceStatus(id: string, status: string) {
  const supabase = createClient();
  const paidDate = status === "Paid" ? new Date().toISOString().slice(0, 10) : null;
  const { error } = await supabase
    .from("invoices")
    .update({ status, paid_date: paidDate })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/invoices");
}

export async function deleteInvoice(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from("invoices").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/invoices");
}
