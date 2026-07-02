import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-24">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-fog">
        Concept-level DSA mastery
      </p>
      <h1 className="mt-4 font-display text-5xl font-semibold leading-[1.05] text-ink sm:text-6xl">
        Quality over quantity
        <br />
        Master each concept
        <br />
        <span className="text-rust">and you're interview-ready.</span>
      </h1>
      <p className="mt-6 max-w-xl text-lg text-ink/70">
        AlgoMentor tracks what you&apos;ve actually mastered, concept by concept —
        not just how many questions you&apos;ve clicked &ldquo;submit&rdquo; on. Log what
        you solve, and it tells you exactly what&apos;s weak and what to study next.
      </p>
      <div className="mt-10 flex gap-4">
        <Link
          href="/signup"
          className="border border-ink bg-ink px-6 py-3 font-body text-sm font-medium text-paper transition hover:bg-moss hover:border-moss"
        >
          Start tracking mastery
        </Link>
        <Link
          href="/login"
          className="border border-line px-6 py-3 font-body text-sm font-medium text-ink transition hover:border-ink"
        >
          Log in
        </Link>
      </div>
    </main>
  );
}
