"use client";

import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import type { Resume } from "@/lib/types";
import { api } from "@/lib/api";
import { toast } from "sonner";

interface ResumeCardProps {
  resume: Resume;
  onDeleted: () => void;
  onDuplicated: () => void;
}

export function ResumeCard({ resume, onDeleted, onDuplicated }: ResumeCardProps) {
  const lastEdited = resume.updated_at
    ? formatDistanceToNow(new Date(resume.updated_at), { addSuffix: true })
    : "—";

  async function handleDelete(e: React.MouseEvent) {
    e.preventDefault();
    if (!confirm("Delete this resume? This cannot be undone.")) return;
    try {
      await api.delete(`/api/resumes/${resume.id}`);
      toast.success("Resume deleted");
      onDeleted();
    } catch {
      toast.error("Failed to delete resume");
    }
  }

  async function handleDuplicate(e: React.MouseEvent) {
    e.preventDefault();
    try {
      const { data } = await api.post<Resume>(`/api/resumes/${resume.id}/duplicate`);
      toast.success("Resume duplicated");
      onDuplicated();
    } catch {
      toast.error("Failed to duplicate resume");
    }
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-[var(--shadow-sm)] transition hover:shadow-[var(--shadow)]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <Link
            href={`/resume/${resume.id}/edit`}
            className="font-medium text-[var(--foreground-heading)] hover:text-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2 rounded"
          >
            {resume.title || "Untitled Resume"}
          </Link>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Last edited {lastEdited}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4 sm:border-t-0 sm:pt-0">
          <Link
            href={`/resume/${resume.id}/edit`}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--background-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2"
          >
            Edit
          </Link>
          <button
            type="button"
            onClick={handleDuplicate}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--background-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2"
          >
            Duplicate
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
