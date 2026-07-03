"use client";

// Runs in the browser specifically so "today" matches the viewer's actual
// local timezone. The previous server-side version used .toISOString(),
// which always returns the UTC date -- on a server running in UTC, a user
// in IST (UTC+5:30) could solve something "today" locally while the server
// still thought it was "yesterday" for several hours each day, silently
// breaking the streak. getFullYear/getMonth/getDate below are local-time
// accessors, so this is correct regardless of where the viewer is.
function localDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function computeStreak(solvedDates: string[]): number {
  if (solvedDates.length === 0) return 0;
  const daySet = new Set(solvedDates.map((iso) => localDateKey(new Date(iso))));
  let streak = 0;
  const cursor = new Date();
  for (;;) {
    if (daySet.has(localDateKey(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function StreakValue({ solvedDates }: { solvedDates: string[] }) {
  return <>{computeStreak(solvedDates)}</>;
}