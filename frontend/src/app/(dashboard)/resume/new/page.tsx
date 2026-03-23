"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { Resume, Template } from "@/lib/types";
import { getSampleResumeContentForSlug } from "@/lib/types";
import { TemplateCard } from "@/components/templates/TemplateCard";
import { TemplatePreviewModal } from "@/components/templates/TemplatePreviewModal";
import { toast } from "sonner";

const PRO_UNLOCK_KEY = "resume-builder-pro-unlocked";

export default function NewResumePage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [proUnlocked, setProUnlocked] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);

  useEffect(() => {
    try {
      if (typeof window !== "undefined" && localStorage.getItem(PRO_UNLOCK_KEY) === "true") {
        setProUnlocked(true);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get<Template[]>("/api/templates");
        setTemplates(data);
      } catch {
        setTemplates([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function handleUpgrade() {
    setProUnlocked(true);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(PRO_UNLOCK_KEY, "true");
      } catch {}
    }
    toast.success("Pro template unlocked (demo)");
  }

  async function handleSelectTemplate(template: Template) {
    const isLocked = template.type === "paid" && !proUnlocked;
    if (isLocked) return;
    try {
      const { data } = await api.post<Resume>("/api/resumes", {
        template_id: template.id,
        title: `Resume (${template.name})`,
      });
      toast.success("Resume created");
      router.push(`/resume/${String(data.id)}/edit`);
    } catch (e: unknown) {
      const detail =
        e && typeof e === "object" && "response" in e
          ? (e as { response?: { data?: { detail?: string }; status?: number } }).response?.data?.detail
          : null;
      toast.error(detail || "Failed to create resume");
    }
  }

  function handleUseFromModal() {
    if (previewTemplate) {
      handleSelectTemplate(previewTemplate);
    }
  }

  const canUse = (t: Template) => t.type === "free" || (t.type === "paid" && proUnlocked);

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex text-sm font-medium text-[var(--muted)] hover:text-[var(--foreground-heading)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2 rounded"
      >
        ← Back to dashboard
      </Link>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground-heading)] sm:text-3xl">
          Choose a template
        </h1>
        <p className="mt-2 text-[var(--muted)]">
          Start with a professional layout. You can edit all content and switch sections anytime—your resume, your way.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-xl bg-gray-200/70" />
          ))}
        </div>
      ) : templates.length === 0 ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-6 py-8 text-center text-sm text-amber-950">
          <p className="font-medium">Templates could not be loaded.</p>
          <p className="mt-2 text-amber-900/90">
            Check that the API is running at{" "}
            <code className="rounded bg-white/80 px-1.5 py-0.5 text-xs">
              {process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}
            </code>{" "}
            and try again.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              isLocked={template.type === "paid" && !proUnlocked}
              onPreview={() => setPreviewTemplate(template)}
              onSelect={() => handleSelectTemplate(template)}
              onUpgrade={template.type === "paid" ? handleUpgrade : undefined}
            />
          ))}
        </div>
      )}

      <TemplatePreviewModal
        template={previewTemplate}
        content={
          previewTemplate ? getSampleResumeContentForSlug(previewTemplate.slug) : undefined
        }
        open={!!previewTemplate}
        onClose={() => setPreviewTemplate(null)}
        onUseTemplate={handleUseFromModal}
        canUse={previewTemplate ? canUse(previewTemplate) : false}
      />
    </div>
  );
}
