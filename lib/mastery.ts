/**
 * Mastery scoring engine.
 *
 * This is deliberately a transparent, explainable heuristic — not a trained
 * model. There's no usage data to train on yet, and a formula you can explain
 * on a whiteboard is more trustworthy to a learner than a black box anyway.
 * Every log's contribution is computed independently, so this is easy to
 * swap for a learned model later without changing the schema.
 *
 * mastery (0-100) = confidence * (
 *     0.40 * accuracy
 *   + 0.30 * difficultyStrength
 *   + 0.30 * recencyStrength
 * )
 *
 * - accuracy: solved attempts / total attempts on this concept
 * - difficultyStrength: how much of the solved work was medium/hard, not just easy
 * - recencyStrength: exponential decay — recent solves count more than stale ones,
 *   which is what makes the revision engine possible later (a concept can decay
 *   even if you never get anything "wrong")
 * - confidence: dampens the score when there isn't much data yet, so 1 lucky
 *   easy solve doesn't show up as "100% mastered"
 */

export type Difficulty = "easy" | "medium" | "hard";
export type Status = "solved" | "attempted" | "failed";

export interface ProblemLog {
  difficulty: Difficulty;
  status: Status;
  solved_at: string; // ISO timestamp
}

export interface MasteryResult {
  score: number; // 0-100, rounded
  confidence: number; // 0-1, how much to trust this score
  attempts: number;
  solved: number;
  label: "Not started" | "Weak" | "Developing" | "Solid" | "Strong";
}

const DIFFICULTY_WEIGHT: Record<Difficulty, number> = {
  easy: 1,
  medium: 1.6,
  hard: 2.2,
};

// Half-life for recency decay, in days. A solve from 14 days ago counts
// for ~half as much as one from today — this is what "mastery erodes if
// you don't revisit it" actually means numerically.
const RECENCY_HALF_LIFE_DAYS = 14;

// Number of logged attempts at which confidence effectively reaches 1.0.
const CONFIDENCE_SATURATION_COUNT = 8;

function daysAgo(isoDate: string): number {
  const ms = Date.now() - new Date(isoDate).getTime();
  return Math.max(0, ms / (1000 * 60 * 60 * 24));
}

function recencyWeight(isoDate: string): number {
  const days = daysAgo(isoDate);
  return Math.pow(0.5, days / RECENCY_HALF_LIFE_DAYS);
}

export function calculateMastery(logs: ProblemLog[]): MasteryResult {
  if (logs.length === 0) {
    return { score: 0, confidence: 0, attempts: 0, solved: 0, label: "Not started" };
  }

  const attempts = logs.length;
  const solvedLogs = logs.filter((l) => l.status === "solved");
  const solved = solvedLogs.length;

  // 1. Accuracy: plain solved / attempted, no weighting.
  const accuracy = solved / attempts;

  // 2. Difficulty strength: weighted average difficulty of *solved* problems,
  // normalized against the hardest possible weight. Concepts solved only at
  // "easy" cap out around 45%, which is intentional — it should not read as
  // mastered until harder problems are solved too.
  const difficultyStrength =
    solved === 0
      ? 0
      : solvedLogs.reduce((sum, l) => sum + DIFFICULTY_WEIGHT[l.difficulty], 0) /
        (solved * DIFFICULTY_WEIGHT.hard);

  // 3. Recency strength: the *average freshness* of the evidence that you've
  // solved this concept — not a ratio, a direct decay. A concept solved
  // perfectly two months ago and never revisited should visibly decay here
  // even though accuracy stays 100%. (Earlier draft used a ratio of
  // recency-weighted solved ÷ recency-weighted total, which cancels out
  // when every log is the same age and never decays — that was a bug,
  // caught by testing against a "stale but perfect" case before shipping.)
  const recencyStrength =
    solved === 0
      ? 0
      : solvedLogs.reduce((sum, l) => sum + recencyWeight(l.solved_at), 0) / solved;

  // 4. Confidence: caps how much we trust the score with few data points.
  const confidence = Math.min(1, attempts / CONFIDENCE_SATURATION_COUNT);

  const rawScore =
    0.4 * accuracy + 0.3 * difficultyStrength + 0.3 * recencyStrength;

  const score = Math.round(rawScore * confidence * 100);

  return {
    score,
    confidence: Math.round(confidence * 100) / 100,
    attempts,
    solved,
    label: labelFor(score, confidence),
  };
}

function labelFor(score: number, confidence: number): MasteryResult["label"] {
  if (confidence < 0.2) return "Not started";
  if (score < 35) return "Weak";
  if (score < 60) return "Developing";
  if (score < 80) return "Solid";
  return "Strong";
}

/** Convenience: compute mastery for every concept from a flat log list. */
export function calculateMasteryByConcept(
  logs: (ProblemLog & { concept_id: string })[]
): Record<string, MasteryResult> {
  const byConcept: Record<string, ProblemLog[]> = {};
  for (const log of logs) {
    (byConcept[log.concept_id] ??= []).push(log);
  }
  const result: Record<string, MasteryResult> = {};
  for (const [conceptId, conceptLogs] of Object.entries(byConcept)) {
    result[conceptId] = calculateMastery(conceptLogs);
  }
  return result;
}
