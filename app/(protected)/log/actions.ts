"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function logProblem(formData: FormData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/log");
  }

  const concept_id = String(formData.get("concept_id") ?? "");
  const problem_name = String(formData.get("problem_name") ?? "").trim();
  const source_url = String(formData.get("source_url") ?? "").trim();
  const difficulty = String(formData.get("difficulty") ?? "");
  const status = String(formData.get("status") ?? "");
  const timeTakenRaw = String(formData.get("time_taken_minutes") ?? "");

  if (!concept_id || !problem_name || !difficulty || !status) {
    redirect("/log?error=Fill in concept, problem name, difficulty, and status");
  }
  if (!["easy", "medium", "hard"].includes(difficulty)) {
    redirect("/log?error=Invalid difficulty");
  }
  if (!["solved", "attempted", "failed"].includes(status)) {
    redirect("/log?error=Invalid status");
  }

  const time_taken_minutes = timeTakenRaw ? Number(timeTakenRaw) : null;

  const { error } = await supabase.from("problems_logged").insert({
    user_id: user.id,
    concept_id,
    problem_name,
    source_url: source_url || null,
    difficulty,
    status,
    time_taken_minutes,
  });

  if (error) {
    redirect(`/log?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/log");
  redirect("/log?success=Logged");
}
