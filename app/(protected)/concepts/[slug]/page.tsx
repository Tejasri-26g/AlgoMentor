import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { calculateMastery } from "@/lib/mastery";
import { ProblemList } from "../ProblemList";

export const dynamic = "force-dynamic";

interface Problem {
  id: string;
  name: string;
  difficulty: string;
  source: string;
  external_url: string;
  sort_order: number;
  subtopic: string | null;
}

function groupBySubtopic(problems: Problem[]) {
  const groups: { subtopic: string | null; items: Problem[] }[] = [];
  const indexBySubtopic = new Map<string | null, number>();
  for (const p of problems) {
    const key = p.subtopic ?? null;
    if (!indexBySubtopic.has(key)) {
      indexBySubtopic.set(key, groups.length);
      groups.push({ subtopic: key, items: [] });
    }
    groups[indexBySubtopic.get(key)!].items.push(p);
  }
  return groups;
}

export default async function ConceptDetailPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { error?: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: concept } = await supabase
    .from("concepts")
    .select("id, slug, name, intro_text, resource_url, codeforces_url, codechef_url")
    .eq("slug", params.slug)
    .single();

  if (!concept) notFound();

  const [{ data: problems }, { data: logs }] = await Promise.all([
    supabase
      .from("problems")
      .select("id, name, difficulty, source, external_url, sort_order, subtopic")
      .eq("concept_id", concept.id)
      .order("sort_order"),
    supabase
      .from("problems_logged")
      .select("id, problem_id, status, difficulty, solved_at")
      .eq("user_id", user!.id)
      .eq("concept_id", concept.id),
  ]);

  const mastery = calculateMastery(
    (logs ?? []).map((l) => ({
      difficulty: l.difficulty as "easy" | "medium" | "hard",
      status: l.status as "solved" | "attempted" | "failed",
      solved_at: l.solved_at,
    }))
  );

  const latestStatusByProblem: Record<string, string> = {};
  for (const log of logs ?? []) {
    if (log.problem_id && !(log.problem_id in latestStatusByProblem)) {
      latestStatusByProblem[log.problem_id] = log.status;
    }
  }

  const showIntro = mastery.attempts === 0 || mastery.score < 35;
  const groups = groupBySubtopic((problems ?? []) as Problem[]);

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <h1 className="font-display text-3xl font-semibold text-ink">{concept.name}</h1>
        <span className="rounded-full bg-white px-3 py-1 font-mono text-sm text-ink shadow-sm">
          {mastery.attempts > 0 ? `${mastery.score}% mastery` : "Not started"}
        </span>
      </div>

      {searchParams.error && (
        <p className="mt-4 rounded-lg border border-rust/30 bg-rust/5 px-4 py-3 text-sm text-rust">
          {searchParams.error}
        </p>
      )}

      {showIntro && (concept.intro_text || concept.resource_url) && (
        <div className="mt-6 rounded-xl border border-moss/25 bg-moss/5 px-5 py-4">
          <p className="font-mono text-xs font-semibold uppercase tracking-wide text-moss">
            New here? Start with this
          </p>
          {concept.intro_text && (
            <p className="mt-2 text-sm text-ink/85">{concept.intro_text}</p>
          )}
          {concept.resource_url && (
            <a
              href={concept.resource_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-moss underline underline-offset-2"
            >
              Watch an intro video →
            </a>
          )}
        </div>
      )}

      {(concept.codeforces_url || concept.codechef_url) && (
        <div className="mt-4 flex gap-2">
          {concept.codeforces_url && (
            <a
              href={concept.codeforces_url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-line bg-white px-3 py-1 font-mono text-xs text-ink/70 shadow-sm transition hover:border-ink/30 hover:text-ink"
            >
              More on Codeforces →
            </a>
          )}
          {concept.codechef_url && (
            <a
              href={concept.codechef_url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-line bg-white px-3 py-1 font-mono text-xs text-ink/70 shadow-sm transition hover:border-ink/30 hover:text-ink"
            >
              More on CodeChef →
            </a>
          )}
        </div>
      )}

      <h2 className="mt-8 font-display text-lg font-semibold text-ink">Practice problems</h2>
      <p className="mt-1 text-xs text-fog">Click a problem to focus on it and get hints.</p>

      <ProblemList
        groups={groups}
        conceptId={concept.id}
        conceptSlug={concept.slug}
        conceptName={concept.name}
        latestStatusByProblem={latestStatusByProblem}
      />
    </div>
  );
}
