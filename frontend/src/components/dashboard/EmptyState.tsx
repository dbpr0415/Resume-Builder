import Link from "next/link";

export function EmptyState() {
  return (
    <div className="rounded-xl border-2 border-dashed border-gray-300 bg-white p-12 text-center shadow-[var(--shadow-sm)]">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--primary-light)] text-[var(--primary)]">
        <svg
          className="h-8 w-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      </div>
      <h2 className="mt-5 text-xl font-semibold text-[var(--foreground-heading)]">
        No resumes yet
      </h2>
      <p className="mt-2 max-w-sm mx-auto text-sm leading-relaxed text-[var(--muted)]">
        Create your first resume in minutes. Pick a template, add your experience, and download a recruiter-ready PDF.
      </p>
      <Link
        href="/resume/new"
        className="mt-6 inline-flex items-center rounded-lg bg-[var(--primary)] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[var(--primary-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2"
      >
        Create your first resume
      </Link>
    </div>
  );
}
