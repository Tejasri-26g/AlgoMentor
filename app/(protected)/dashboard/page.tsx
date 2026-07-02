import Link from "next/link";
import { Target, ListChecks, Flame, Trophy, ArrowUpRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { calculateMasteryByConcept } from "@/lib/mastery";
import { MasteryChart } from "./MasteryChart";

export const dynamic = "force-dynamic";

function computeStreak(solvedDates: string[]): number {
  if (solvedDates.length === 0) return 0;
  const daySet = new Set(solvedDates.map((iso) => new Date(iso).toISOString().slice(0, 10)));
  let streak = 0;
  const cursor = new Date();
  for (;;) {
    const key = cursor.toISOString().slice(0, 10);
    if (daySet.has(key)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export default async function DashboardPage() {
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

  const totalConcepts = (concepts ?? []).length;
  const started = Object.values(masteryByConcept).filter((m) => m.attempts > 0);
  const avgMastery =
    started.length > 0
      ? Math.round(started.reduce((sum, m) => sum + m.score, 0) / started.length)
      : 0;

  const conceptNameById = new Map((concepts ?? []).map((c) => [c.id, c.name]));
  const ranked = Object.entries(masteryByConcept)
    .filter(([, m]) => m.attempts > 0)
    .map(([id, m]) => ({ name: conceptNameById.get(id) ?? "Unknown", score: m.score }))
    .sort((a, b) => b.score - a.score);

  const strongest = ranked[0];
  const weakest = ranked.length > 1 ? ranked[ranked.length - 1] : null;

  const solvedDates = (logs ?? []).filter((l) => l.status === "solved").map((l) => l.solved_at);
  const streak = computeStreak(solvedDates);

  const headline =
    started.length === 0
      ? "Pick a topic to get started"
      : avgMastery >= 70
      ? "You're building real depth here"
      : avgMastery >= 35
      ? "Solid progress — keep the momentum going"
      : "Off to a start — every concept begins at 0%";

  const chartData = (concepts ?? []).map((c) => ({
    name: c.name.replace(" (Star/Number)", ""),
    score: masteryByConcept[c.id]?.score ?? 0,
  }));

  const stats = [
    { label: "Overall mastery", value: `${avgMastery}%`, icon: Target, accent: "bg-moss" },
    {
      label: "Concepts started",
      value: `${started.length}/${totalConcepts}`,
      icon: ListChecks,
      accent: "bg-gold",
    },
    { label: "Day streak", value: `${streak}`, icon: Flame, accent: "bg-rust" },
    {
      label: "Concepts strong",
      value: `${ranked.filter((r) => r.score >= 70).length}`,
      icon: Trophy,
      accent: "bg-ink",
    },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink">{headline}</h1>
          <p className="mt-2 max-w-xl text-sm text-ink/60">
            Mastery reflects how well you actually know a concept — not just how many
            problems you&apos;ve clicked through.
          </p>
        </div>
        <Link
          href="/concepts"
          className="flex shrink-0 items-center gap-1.5 rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-paper transition hover:bg-moss"
        >
          Practice now
          <ArrowUpRight size={15} />
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, accent }) => (
          <div
            key={label}
            className="overflow-hidden rounded-xl border border-line bg-white shadow-sm"
          >
            <div className={`h-1 ${accent}`} />
            <div className="flex items-center justify-between px-4 py-4">
              <div>
                <p className="font-display text-2xl font-semibold text-ink">{value}</p>
                <p className="mt-0.5 text-xs text-fog">{label}</p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-paper text-ink/50">
                <Icon size={17} strokeWidth={2.25} />
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-xl border border-line bg-white p-5 shadow-sm">
        <h2 className="font-display text-lg font-semibold text-ink">Mastery by concept</h2>
        <div className="mt-3">
          <MasteryChart data={chartData} />
        </div>
      </div>

      {(strongest || weakest) && (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {strongest && (
            <div className="rounded-xl border border-moss/25 bg-moss/5 px-5 py-4">
              <p className="font-mono text-[11px] uppercase tracking-wide text-moss">
                Strongest so far
              </p>
              <p className="mt-1 font-display text-lg font-semibold text-ink">
                {strongest.name}
              </p>
              <p className="mt-0.5 text-sm text-ink/60">{strongest.score}% mastery</p>
            </div>
          )}
          {weakest && (
            <div className="rounded-xl border border-rust/25 bg-rust/5 px-5 py-4">
              <p className="font-mono text-[11px] uppercase tracking-wide text-rust">
                Needs the most attention
              </p>
              <p className="mt-1 font-display text-lg font-semibold text-ink">{weakest.name}</p>
              <p className="mt-0.5 text-sm text-ink/60">{weakest.score}% mastery</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
