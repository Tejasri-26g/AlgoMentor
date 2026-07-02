"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function markProblemStatus(formData: FormData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/concepts");
  }

  const problem_id = String(formData.get("problem_id") ?? "");
  const concept_id = String(formData.get("concept_id") ?? "");
  const concept_slug = String(formData.get("concept_slug") ?? "");
  const problem_name = String(formData.get("problem_name") ?? "");
  const difficulty = String(formData.get("difficulty") ?? "");
  const status = String(formData.get("status") ?? "");

  if (!problem_id || !concept_id || !problem_name || !difficulty || !status) {
    redirect(`/concepts/${concept_slug}?error=Missing data, try again`);
  }
  if (!["easy", "medium", "hard"].includes(difficulty)) {
    redirect(`/concepts/${concept_slug}?error=Invalid difficulty`);
  }
  if (!["solved", "attempted", "failed"].includes(status)) {
    redirect(`/concepts/${concept_slug}?error=Invalid status`);
  }

  const { error } = await supabase.from("problems_logged").insert({
    user_id: user.id,
    concept_id,
    problem_id,
    problem_name,
    difficulty,
    status,
  });

  if (error) {
    redirect(`/concepts/${concept_slug}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(`/concepts/${concept_slug}`);
  revalidatePath("/concepts");
}
