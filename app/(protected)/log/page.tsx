import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { calculateMasteryByConcept, type MasteryResult } from "@/lib/mastery";
import { logProblem } from "./actions";

export const dynamic = "force-dynamic";

const LABEL_COLOR: Record<MasteryResult["label"], string> = {
  "Not started": "bg-line text-fog",
  Weak: "bg-rust/15 text-rust",
  Developing: "bg-gold/20 text-ink",
  Solid: "bg-moss/15 text-moss",
  Strong: "bg-moss text-paper",
};

const inputClass =
  "rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-ink";

export default async function LogPage({
  searchParams,
}: {
  searchParams: { error?: string; success?: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: concepts }, { data: logs }] = await Promise.all([
    supabase.from("concepts").select("id, slug, name, sort_order").order("sort_order"),
    supabase
      .from("problems_logged")
      .select("id, concept_id, problem_name, difficulty, status, solved_at, source_url")
      .eq("user_id", user!.id)
      .order("solved_at", { ascending: false }),
  ]);

  const masteryByConcept = calculateMasteryByConcept(
    (logs ?? []).map((l) => ({
      concept_id: l.concept_id,
      difficulty: l.difficulty as "easy" | "medium" | "hard",
      status: l.status as "solved" | "attempted" | "failed",
      solved_at: l.solved_at,
    }))
  );

  const conceptNameById = new Map((concepts ?? []).map((c) => [c.id, c.name]));
  const recentLogs = (logs ?? []).slice(0, 8);

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink">Log a problem manually</h1>
      <Link
        href="/concepts"
        className="mt-1.5 inline-block text-sm text-moss underline underline-offset-2"
      >
        ← Browse curated problems by concept instead
      </Link>

      {searchParams.error && (
        <p className="mt-6 rounded-lg border border-rust/30 bg-rust/5 px-4 py-3 text-sm text-rust">
          {searchParams.error}
        </p>
      )}
      {searchParams.success && (
        <p className="mt-6 rounded-lg border border-moss/30 bg-moss/5 px-4 py-3 text-sm text-moss">
          Logged. Mastery snapshot below is updated.
        </p>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr,1fr]">
        <form
          action={logProblem}
          className="flex flex-col gap-4 rounded-xl border border-line bg-white p-5 shadow-sm"
        >
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink/80">Concept</span>
            <select name="concept_id" required className={inputClass}>
              <option value="">Select a concept</option>
              {(concepts ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink/80">Problem name</span>
            <input
              name="problem_name"
              required
              placeholder="e.g. Search in Rotated Sorted Array"
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink/80">
              Source link <span className="text-fog">(optional)</span>
            </span>
            <input
              name="source_url"
              type="url"
              placeholder="https://leetcode.com/problems/..."
              className={inputClass}
            />
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-ink/80">Difficulty</span>
              <select name="difficulty" required className={inputClass}>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-ink/80">Result</span>
              <select name="status" required className={inputClass}>
                <option value="solved">Solved</option>
                <option value="attempted">Attempted</option>
                <option value="failed">Failed</option>
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink/80">
              Time taken (minutes) <span className="text-fog">(optional)</span>
            </span>
            <input name="time_taken_minutes" type="number" min={0} placeholder="25" className={inputClass} />
          </label>

          <button
            type="submit"
            className="mt-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-paper transition hover:bg-moss"
          >
            Log problem
          </button>
        </form>

        <div className="flex flex-col gap-8">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">Mastery snapshot</h2>
            <div className="mt-3 overflow-hidden rounded-xl border border-line bg-white shadow-sm">
              {(concepts ?? []).map((c, i) => {
                const m = masteryByConcept[c.id] ?? {
                  score: 0,
                  confidence: 0,
                  attempts: 0,
                  solved: 0,
                  label: "Not started" as const,
                };
                return (
                  <div
                    key={c.id}
                    className={`flex items-center justify-between px-4 py-2.5 ${
                      i > 0 ? "border-t border-line" : ""
                    }`}
                  >
                    <span className="text-sm text-ink">{c.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-fog">
                        {m.attempts > 0 ? `${m.solved}/${m.attempts}` : "—"}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-xs font-medium ${LABEL_COLOR[m.label]}`}
                      >
                        {m.attempts > 0 ? `${m.score}%` : m.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="font-display text-lg font-semibold text-ink">Recent logs</h2>
            {recentLogs.length === 0 ? (
              <p className="mt-3 text-sm text-fog">
                Nothing logged yet — your first entry will show up here.
              </p>
            ) : (
              <ul className="mt-3 flex flex-col gap-2">
                {recentLogs.map((l) => (
                  <li
                    key={l.id}
                    className="flex items-center justify-between rounded-lg border border-line bg-white px-4 py-2.5 text-sm shadow-sm"
                  >
                    <div>
                      <p className="text-ink">{l.problem_name}</p>
                      <p className="font-mono text-xs text-fog">
                        {conceptNameById.get(l.concept_id)} · {l.difficulty}
                      </p>
                    </div>
                    <span
                      className={`font-mono text-xs ${
                        l.status === "solved"
                          ? "text-moss"
                          : l.status === "failed"
                          ? "text-rust"
                          : "text-gold"
                      }`}
                    >
                      {l.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
