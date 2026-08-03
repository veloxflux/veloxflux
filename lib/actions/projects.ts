"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createProjectRecord(formData: FormData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const rate = formData.get("hourly_rate_eur") as string;
  const fixed = formData.get("fixed_price_eur") as string;

  const { error } = await supabase.from("projects").insert({
    owner_id: user.id,
    client_id: (formData.get("client_id") as string) || null,
    name: formData.get("name") as string,
    status: formData.get("status") as string,
    hourly_rate_eur: rate ? parseFloat(rate) : null,
    fixed_price_eur: fixed ? parseFloat(fixed) : null,
    start_date: (formData.get("start_date") as string) || null,
    due_date: (formData.get("due_date") as string) || null,
    notes: (formData.get("notes") as string) || null,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/projects");
  redirect("/projects");
}

export async function updateProjectRecord(id: string, formData: FormData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const rate = formData.get("hourly_rate_eur") as string;
  const fixed = formData.get("fixed_price_eur") as string;

  const { error } = await supabase
    .from("projects")
    .update({
      client_id: (formData.get("client_id") as string) || null,
      name: formData.get("name") as string,
      status: formData.get("status") as string,
      hourly_rate_eur: rate ? parseFloat(rate) : null,
      fixed_price_eur: fixed ? parseFloat(fixed) : null,
      start_date: (formData.get("start_date") as string) || null,
      due_date: (formData.get("due_date") as string) || null,
      notes: (formData.get("notes") as string) || null,
    })
    .eq("id", id);

  if (error) throw new Error(error.message);
  revalidatePath("/projects");
  redirect("/projects");
}

export async function updateProjectStatus(id: string, status: string) {
  const supabase = createClient();
  const { error } = await supabase.from("projects").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/projects");
}

export async function deleteProjectRecord(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/projects");
}
