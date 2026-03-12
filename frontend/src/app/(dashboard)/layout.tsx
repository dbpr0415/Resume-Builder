import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { SignOutButton } from "./SignOutButton";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  let user = null;
  try {
    const { data: { user: u }, error } = await supabase.auth.getUser();
    if (error) {
      redirect("/login?session_expired=1");
    }
    user = u;
  } catch {
    redirect("/login?session_expired=1");
  }

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[var(--background-subtle)]">
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white shadow-[var(--shadow-sm)]">
        <div className="mx-auto flex h-[4.25rem] max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          {/* Left: brand + tagline */}
          <Link
            href="/dashboard"
            className="flex shrink-0 items-center gap-3 focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2 rounded-lg -m-1 p-1"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--primary)] text-white" aria-hidden>
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </span>
            <span className="hidden sm:block">
              <span className="block text-lg font-semibold tracking-tight text-[var(--foreground-heading)]">
                Resume Builder
              </span>
              <span className="block text-xs text-[var(--muted)]">
                Create professional resumes in minutes
              </span>
            </span>
            <span className="sm:hidden text-lg font-semibold tracking-tight text-[var(--foreground-heading)]">
              Resume Builder
            </span>
          </Link>

          {/* Right: user area — pushed to the end */}
          <div className="flex min-w-0 shrink items-center justify-end gap-3 sm:gap-4">
            <span className="hidden max-w-[12rem] truncate text-sm text-[var(--muted)] sm:inline lg:max-w-[16rem]" title={user.email ?? undefined}>
              {user.email}
            </span>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
