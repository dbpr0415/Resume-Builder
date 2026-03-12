"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { Resume, Template } from "@/lib/types";
import { sampleResumeContent } from "@/lib/types";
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
        content={sampleResumeContent}
        open={!!previewTemplate}
        onClose={() => setPreviewTemplate(null)}
        onUseTemplate={handleUseFromModal}
        canUse={previewTemplate ? canUse(previewTemplate) : false}
      />
    </div>
  );
}
