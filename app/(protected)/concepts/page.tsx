import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { calculateMasteryByConcept } from "@/lib/mastery";
import {
  Hash,
  LayoutGrid,
  Type,
  Search,
  RefreshCw,
  MoveHorizontal,
  GitBranch,
  Share2,
  Layers,
  Circle,
  type LucideIcon,
} from "lucide-react";

export const dynamic = "force-dynamic";

const ICON_BY_SLUG: Record<string, LucideIcon> = {
  patterns: Hash,
  arrays: LayoutGrid,
  strings: Type,
  "binary-search": Search,
  recursion: RefreshCw,
  "sliding-window": MoveHorizontal,
  trees: GitBranch,
  graphs: Share2,
  "dynamic-programming": Layers,
};

export default async function ConceptsOverviewPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: concepts }, { data: logs }] = await Promise.all([
    supabase.from("concepts").select("id, slug, name").order("sort_order"),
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

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink">Choose a concept</h1>
      <p className="mt-1.5 text-sm text-ink/60">
        Pick a topic — you&apos;ll see an intro if you&apos;re new to it, or your curated
        problem list if you&apos;re not.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {(concepts ?? []).map((c) => {
          const m = masteryByConcept[c.id];
          const started = (m?.attempts ?? 0) > 0;
          const Icon = ICON_BY_SLUG[c.slug] ?? Circle;
          return (
            <Link
              key={c.id}
              href={`/concepts/${c.slug}`}
              className="group flex items-center gap-4 rounded-xl border border-line bg-white px-5 py-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-moss/10 text-moss transition group-hover:bg-moss group-hover:text-paper">
                <Icon size={20} strokeWidth={2.25} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-base font-semibold text-ink">{c.name}</p>
                <p className="mt-0.5 font-mono text-xs text-fog">
                  {started ? `${m!.score}% mastery` : "Not started"}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
