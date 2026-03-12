"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { api } from "@/lib/api";
import type { Resume } from "@/lib/types";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { ResumeCard } from "@/components/dashboard/ResumeCard";

export default function DashboardPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sessionReady, setSessionReady] = useState(false);

  const loadResumes = useCallback(async () => {
    setError(null);
    const supabase = createClient();
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        setResumes([]);
        setLoading(false);
        return;
      }
      const { data } = await api.get<Resume[]>("/api/resumes", {
        headers: { Authorization: `Bearer ${session.access_token}` },
        timeout: 10000,
      });
      setResumes(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      setResumes([]);
      const detail =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { detail?: string }; status?: number } }).response?.data?.detail
          : null;
      const is503 = err && typeof err === "object" && "response" in err
        ? (err as { response?: { status?: number } }).response?.status === 503
        : false;
      setError(
        is503 && detail
          ? detail
          : "We couldn’t load your resumes. Make sure you’re signed in and the app is running."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setSessionReady(true);
  }, []);

  useEffect(() => {
    if (!sessionReady) return;
    setLoading(true);
    loadResumes();
  }, [sessionReady, loadResumes]);

  useEffect(() => {
    const onFocus = () => loadResumes();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [loadResumes]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground-heading)] sm:text-3xl">
            Your resumes
          </h1>
          <p className="mt-1.5 text-sm text-[var(--muted)]">
            Create, edit, and download professional resumes. All in one place—ready for recruiters.
          </p>
        </div>
        <Link
          href="/resume/new"
          className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[var(--primary-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2"
        >
          New resume
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-xl bg-gray-200/70"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-6">
          <p className="font-medium text-amber-800">{error}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              loadResumes();
            }}
            className="mt-4 rounded-lg border border-amber-300 bg-white px-4 py-2 text-sm font-medium text-amber-800 transition hover:bg-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2"
          >
            Try again
          </button>
        </div>
      ) : resumes.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="space-y-4">
          {resumes.map((resume) => (
            <li key={resume.id}>
              <ResumeCard
                resume={resume}
                onDeleted={loadResumes}
                onDuplicated={loadResumes}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
