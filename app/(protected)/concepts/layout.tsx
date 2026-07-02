import { createClient } from "@/lib/supabase/server";
import { calculateMasteryByConcept } from "@/lib/mastery";
import { ConceptSidebar } from "./ConceptSidebar";

export const dynamic = "force-dynamic";

export default async function ConceptsLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: concepts }, { data: logs }] = await Promise.all([
    supabase.from("concepts").select("id, slug, name, sort_order").order("sort_order"),
    supabase
      .from("problems_logged")
      .select("concept_id, difficulty, status, solved_at")
      .eq("user_id", user!.id),
  ]);

  const masteryByConcept = calculateMasteryByConcept(
    (logs ?? []).map((l) => ({
      concept_id: l.concept_id,
      difficulty: l.difficulty as "easy" | "medium" | "hard",
      status: l.status as "solved" | "attempted" | "failed",
      solved_at: l.solved_at,
    }))
  );

  const sidebarConcepts = (concepts ?? []).map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    score: masteryByConcept[c.id]?.score ?? 0,
    attempts: masteryByConcept[c.id]?.attempts ?? 0,
  }));

  return (
    <div className="flex flex-col gap-8 sm:flex-row sm:gap-10">
      <aside className="shrink-0 sm:w-64">
        <ConceptSidebar concepts={sidebarConcepts} />
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
