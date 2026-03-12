import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function HomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 py-16">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-medium uppercase tracking-wider text-[var(--primary)]">
          Professional resume builder
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[var(--foreground-heading)] sm:text-5xl">
          Build a resume that gets noticed
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-[var(--muted)]">
          Create job-ready resumes in minutes with professional templates and AI-powered suggestions. No design skills needed—just fill in your details and download.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/login"
            className="w-full rounded-lg bg-[var(--primary)] px-6 py-3 text-center text-sm font-medium text-white shadow-sm transition hover:bg-[var(--primary-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2 sm:w-auto"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="w-full rounded-lg border border-gray-300 bg-white px-6 py-3 text-center text-sm font-medium text-gray-700 transition hover:bg-[var(--background-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2 sm:w-auto"
          >
            Create free account
          </Link>
        </div>
        <p className="mt-8 text-sm text-[var(--muted)]">
          No credit card required. Your data stays private and secure.
        </p>
      </div>
    </div>
  );
}
