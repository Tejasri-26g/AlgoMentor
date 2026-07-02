import Link from "next/link";
import { signUp } from "./actions";

export default function SignupPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-6 py-24">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-fog">
        AlgoMentor
      </p>
      <h1 className="mt-3 font-display text-3xl font-semibold text-ink">
        Create your account
      </h1>

      {searchParams.error && (
        <p className="mt-4 border border-rust/30 bg-rust/5 px-4 py-3 text-sm text-rust">
          {searchParams.error}
        </p>
      )}

      <form action={signUp} className="mt-8 flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink/80">Email</span>
          <input
            type="email"
            name="email"
            required
            className="border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-ink"
            placeholder="you@example.com"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink/80">Password</span>
          <input
            type="password"
            name="password"
            required
            minLength={6}
            className="border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-ink"
            placeholder="At least 6 characters"
          />
        </label>
        <button
          type="submit"
          className="mt-2 border border-ink bg-ink px-4 py-2.5 text-sm font-medium text-paper transition hover:bg-moss hover:border-moss"
        >
          Create account
        </button>
      </form>

      <p className="mt-6 text-sm text-ink/60">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-ink underline underline-offset-2">
          Log in
        </Link>
      </p>
    </main>
  );
}
