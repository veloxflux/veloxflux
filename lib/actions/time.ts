"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createTimeEntry(formData: FormData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from("time_entries").insert({
    owner_id: user.id,
    project_id: formData.get("project_id") as string,
    entry_date: (formData.get("entry_date") as string) || new Date().toISOString().slice(0, 10),
    hours: parseFloat(formData.get("hours") as string),
    description: (formData.get("description") as string) || null,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/time");
}

export async function deleteTimeEntry(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from("time_entries").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/time");
}
