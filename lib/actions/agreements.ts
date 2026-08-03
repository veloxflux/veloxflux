"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createAgreement(formData: FormData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from("agreements").insert({
    owner_id: user.id,
    client_id: (formData.get("client_id") as string) || null,
    project_id: (formData.get("project_id") as string) || null,
    title: formData.get("title") as string,
    status: "Draft",
    file_url: (formData.get("file_url") as string) || null,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/agreements");
  redirect("/agreements");
}

export async function updateAgreementStatus(id: string, status: string) {
  const supabase = createClient();
  const signedDate = status === "Signed" ? new Date().toISOString().slice(0, 10) : null;
  const { error } = await supabase
    .from("agreements")
    .update({ status, signed_date: signedDate })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/agreements");
}

export async function deleteAgreement(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from("agreements").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/agreements");
}
