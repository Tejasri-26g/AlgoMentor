# AlgoMentor

AI-powered DSA learning platform that scores **concept-level mastery** instead
of raw solve count, and guides you through a curated problem list per topic
with an AI hint button when you're stuck.

## What's here

- Supabase auth (signup/login/logout) + protected routes
- DB schema: `concepts`, `problems` (curated, ~10 per topic), `problems_logged`
- **`/concepts`** — pick a topic, see an intro + resource link if you're new
  to it, then a curated list of real LeetCode/GFG problems
- Click **Solved** / **Failed** on any problem to log it — no free typing
- **"Stuck? Explain"** button — calls a free open-source LLM (Llama 3.3 70B
  via Groq) for a hint, not a full solution
- Mastery calculation engine (`lib/mastery.ts`), live on both `/concepts` and
  `/concepts/[slug]`
- `/log` still exists as a manual fallback for problems outside the curated list

Dashboard charts and the spaced-repetition revision engine come next.

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → New project (free tier is fine).
2. **Project Settings → API** → copy the Project URL and the `anon` `public` key.
   (Supabase has moved these around in the dashboard before — if you don't see
   them under a tab called "API", look for "API Keys" or "Data API" in the
   left sidebar. The Project URL is also just `https://<your-project-id>.supabase.co`.)

## 2. Set up the database

Run these in **SQL Editor → New query**, in order:

1. Paste and run `supabase/schema.sql` — creates `concepts` (seeded) and
   `problems_logged`, with row-level security.
2. Paste and run `supabase/schema_v2.sql` — adds concept intros/resource
   links, the curated `problems` table (seeded), and links logs to problems.

The GFG links in the seed data were spot-checked but not all individually
verified — if one 404s, just update that row in the `problems` table.

For fast local testing, turn off **Authentication → Providers → Email →
Confirm email**. Turn it back on before real users show up.

## 3. Get a free Groq API key (for the AI explain button)

1. Go to [console.groq.com](https://console.groq.com), sign up (no credit
   card needed).
2. **API Keys** in the sidebar → create a key.
3. This powers Llama 3.3 70B (open-source, free tier) for the "Stuck? Explain"
   button on each problem.

## 4. Configure environment variables

```bash
cp .env.local.example .env.local
```

Fill in all three: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`GROQ_API_KEY`.

## 5. Install and run

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` → sign up → land on `/concepts` → pick a topic
→ solve a problem on LeetCode/GFG → come back and click **Solved**.

## How mastery is calculated

`lib/mastery.ts` is intentionally a transparent formula, not a trained model
(there's no usage data yet to train one). Per concept:

```
mastery = confidence × (0.40 × accuracy + 0.30 × difficultyStrength + 0.30 × recencyStrength)
```

- **accuracy** — solved ÷ total attempts logged for that concept
- **difficultyStrength** — rewards solving medium/hard problems, not just easy
- **recencyStrength** — average freshness (exponential decay, 14-day
  half-life) of your *solved* logs specifically — so mastery erodes if you
  don't revisit a concept, even with perfect accuracy. (First draft of this
  measured a ratio instead of a direct decay and silently never decayed —
  caught by testing a "solved everything two months ago" case before shipping.)
- **confidence** — dampens the score until you've logged enough attempts
  (~8) that the number is trustworthy

Swappable for a learned model later without touching the schema — every log
is an independent, timestamped data point.

## Next steps

- `/dashboard`: charts (Recharts) showing mastery per concept over time,
  weakest/strongest topic callouts
- Revision scheduling: surface concepts whose recency-decayed score has
  dropped below a threshold
- Deploy to Vercel, connect the GitHub repo, add all three env vars in the
  Vercel dashboard

