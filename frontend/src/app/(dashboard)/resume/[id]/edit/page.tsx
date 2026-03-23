"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api, aiSummary, aiImprove, aiSuggestSkills } from "@/lib/api";
import { getResumeContentValidationErrors } from "@/lib/schemas/resumeSchema";
import type { Resume, ResumeContent, Template } from "@/lib/types";
import { defaultResumeContent } from "@/lib/types";
import { ResumeForm } from "@/components/resume/ResumeForm";
import { PagedTemplatePreview } from "@/components/resume/PagedTemplatePreview";
import { PDFDownloadButton } from "@/components/resume/PDFDownloadButton";
import { toast } from "sonner";

const DEFAULT_SECTION_ORDER = [
  "personal_info",
  "summary",
  "work_experience",
  "education",
  "skills",
  "projects",
  "certifications",
];

export default function EditResumePage() {
  const params = useParams();
  const id = params?.id as string;
  const [resume, setResume] = useState<Resume | null>(null);
  const [template, setTemplate] = useState<Template | null>(null);
  const [content, setContent] = useState(defaultResumeContent);
  const [title, setTitle] = useState("Untitled Resume");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [aiLoadingSummary, setAiLoadingSummary] = useState(false);
  const [aiLoadingImprove, setAiLoadingImprove] = useState(false);
  const [aiLoadingSkills, setAiLoadingSkills] = useState(false);
  const [aiLoadingImproveExperienceIndex, setAiLoadingImproveExperienceIndex] = useState<number | null>(null);
  const [aiCooldownRemaining, setAiCooldownRemaining] = useState(0);
  const aiCooldownInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  /** Prevents double-firing: only one Gemini request at a time (guards against Strict Mode / double-click). */
  const aiRequestInFlightRef = useRef(false);

  const loadResume = useCallback(async () => {
    if (!id) return;
    try {
      const { data: resumeData } = await api.get<Resume>(`/api/resumes/${id}`);
      setResume(resumeData);
      setContent(
        (resumeData.content as ResumeContent) ?? defaultResumeContent
      );
      setTitle(resumeData.title || "Untitled Resume");
      const templateId = resumeData.template_id;
      try {
        const { data: templateData } = await api.get<Template>(
          `/api/templates/${templateId}`
        );
        setTemplate(templateData);
      } catch {
        setTemplate(null);
      }
    } catch {
      toast.error("Failed to load resume");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadResume();
  }, [loadResume]);

  const sectionOrder =
    template && Array.isArray(template.section_order) && template.section_order.length > 0
      ? template.section_order
      : DEFAULT_SECTION_ORDER;

  const save = useCallback(async () => {
    if (!id) return;
    const validationErrors = getResumeContentValidationErrors(content);
    if (validationErrors.length > 0) {
      toast.error(`Validation: ${validationErrors.join("; ")}`);
      return;
    }
    setSaving(true);
    try {
      await api.put(`/api/resumes/${id}`, { title, content });
      setLastSaved(new Date());
      toast.success("Resume saved");
    } catch (e: unknown) {
      const status = e && typeof e === "object" && "response" in e ? (e as { response?: { status?: number } }).response?.status : 0;
      if (status === 404) {
        toast.error("Resume not found. It may have been deleted. Returning to dashboard.");
        window.location.href = "/dashboard";
        return;
      }
      toast.error("Failed to save resume");
    } finally {
      setSaving(false);
    }
  }, [id, title, content]);

  useEffect(() => {
    if (!id || loading) return;
    const t = setInterval(save, 30000);
    return () => clearInterval(t);
  }, [id, loading, save]);

  const startQuotaCooldown = useCallback(() => {
    setAiCooldownRemaining(90);
    if (aiCooldownInterval.current) return;
    aiCooldownInterval.current = setInterval(() => {
      setAiCooldownRemaining((s) => {
        if (s <= 1) {
          if (aiCooldownInterval.current) clearInterval(aiCooldownInterval.current);
          aiCooldownInterval.current = null;
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  }, []);

  useEffect(() => {
    return () => {
      if (aiCooldownInterval.current) clearInterval(aiCooldownInterval.current);
    };
  }, []);

  const handleGenerateSummary = useCallback(async () => {
    if (aiLoadingSummary || aiLoadingImprove || aiLoadingSkills || aiCooldownRemaining > 0) return;
    if (aiRequestInFlightRef.current) return;
    aiRequestInFlightRef.current = true;
    setAiLoadingSummary(true);
    try {
      const role =
        content.work_experience?.[0]?.role ||
        content.personal_info?.full_name ||
        "Professional";
      const experience_bullets = (content.work_experience || [])
        .map((e) => e.description)
        .filter(Boolean);
      const { summary } = await aiSummary({ role, experience_bullets });
      setContent((c) => ({ ...c, summary }));
      toast.success("Summary generated");
    } catch (e: unknown) {
      const status = e && typeof e === "object" && "response" in e
        ? (e as { response?: { status?: number } }).response?.status
        : 0;
      const msg = e && typeof e === "object" && "response" in e
        ? (e as { response?: { data?: { detail?: string } } }).response?.data?.detail
        : "AI unavailable";
      if (status === 429) startQuotaCooldown();
      toast.error(msg || "Failed to generate summary");
    } finally {
      aiRequestInFlightRef.current = false;
      setAiLoadingSummary(false);
    }
  }, [content.work_experience, content.personal_info?.full_name, aiLoadingSummary, aiLoadingImprove, aiLoadingSkills, aiCooldownRemaining, startQuotaCooldown]);

  const handleImproveSummary = useCallback(async () => {
    if (!content.summary?.trim()) return;
    if (aiLoadingSummary || aiLoadingImprove || aiLoadingSkills || aiCooldownRemaining > 0) return;
    if (aiRequestInFlightRef.current) return;
    aiRequestInFlightRef.current = true;
    setAiLoadingImprove(true);
    try {
      const { improved_text } = await aiImprove({
        text: content.summary,
        context: "Resume professional summary",
      });
      setContent((c) => ({ ...c, summary: improved_text }));
      toast.success("Summary improved");
    } catch (e: unknown) {
      const status = e && typeof e === "object" && "response" in e
        ? (e as { response?: { status?: number } }).response?.status
        : 0;
      const msg = e && typeof e === "object" && "response" in e
        ? (e as { response?: { data?: { detail?: string } } }).response?.data?.detail
        : "AI unavailable";
      if (status === 429) startQuotaCooldown();
      toast.error(msg || "Failed to improve summary");
    } finally {
      aiRequestInFlightRef.current = false;
      setAiLoadingImprove(false);
    }
  }, [content.summary, aiLoadingSummary, aiLoadingImprove, aiLoadingSkills, aiCooldownRemaining, startQuotaCooldown]);

  const handleSuggestSkills = useCallback(async () => {
    if (aiLoadingSummary || aiLoadingImprove || aiLoadingSkills || aiCooldownRemaining > 0) return;
    if (aiRequestInFlightRef.current) return;
    aiRequestInFlightRef.current = true;
    setAiLoadingSkills(true);
    try {
      const role =
        content.work_experience?.[0]?.role ||
        "Professional";
      const { skills: suggested } = await aiSuggestSkills({
        role,
        current_skills: content.skills || [],
      });
      const combined = [...(content.skills || [])];
      for (const s of suggested) {
        if (s && !combined.some((x) => x.toLowerCase() === s.toLowerCase())) {
          combined.push(s);
        }
      }
      setContent((c) => ({ ...c, skills: combined }));
      toast.success("Skills suggested");
    } catch (e: unknown) {
      const status = e && typeof e === "object" && "response" in e
        ? (e as { response?: { status?: number } }).response?.status
        : 0;
      const msg = e && typeof e === "object" && "response" in e
        ? (e as { response?: { data?: { detail?: string } } }).response?.data?.detail
        : "AI unavailable";
      if (status === 429) startQuotaCooldown();
      toast.error(msg || "Failed to suggest skills");
    } finally {
      aiRequestInFlightRef.current = false;
      setAiLoadingSkills(false);
    }
  }, [content.work_experience, content.skills, aiLoadingSummary, aiLoadingImprove, aiLoadingSkills, aiCooldownRemaining, startQuotaCooldown]);

  const handleImproveExperience = useCallback(async (index: number) => {
    const text = content.work_experience?.[index]?.description?.trim();
    if (!text) return;
    if (aiLoadingSummary || aiLoadingImprove || aiLoadingSkills || aiCooldownRemaining > 0 || aiLoadingImproveExperienceIndex !== null) return;
    if (aiRequestInFlightRef.current) return;
    aiRequestInFlightRef.current = true;
    setAiLoadingImproveExperienceIndex(index);
    try {
      const { improved_text } = await aiImprove({
        text,
        context: "Resume work experience description",
      });
      setContent((c) => {
        const next = [...(c.work_experience || [])];
        if (next[index]) next[index] = { ...next[index], description: improved_text };
        return { ...c, work_experience: next };
      });
      toast.success("Experience description improved");
    } catch (e: unknown) {
      const status = e && typeof e === "object" && "response" in e ? (e as { response?: { status?: number } }).response?.status : 0;
      const msg = e && typeof e === "object" && "response" in e ? (e as { response?: { data?: { detail?: string } } }).response?.data?.detail : "AI unavailable";
      if (status === 429) startQuotaCooldown();
      toast.error(msg || "Failed to improve description");
    } finally {
      aiRequestInFlightRef.current = false;
      setAiLoadingImproveExperienceIndex(null);
    }
  }, [content.work_experience, aiLoadingSummary, aiLoadingImprove, aiLoadingSkills, aiCooldownRemaining, aiLoadingImproveExperienceIndex, startQuotaCooldown]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-[var(--primary)]" />
      </div>
    );
  }

  if (!resume) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-[var(--shadow-sm)]">
        <Link href="/dashboard" className="text-sm font-medium text-[var(--primary)] hover:underline">
          ← Back to dashboard
        </Link>
        <p className="mt-4 text-[var(--muted)]">This resume could not be found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard"
            className="text-sm font-medium text-[var(--muted)] hover:text-[var(--foreground-heading)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2 rounded"
          >
            ← Dashboard
          </Link>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-lg font-semibold text-[var(--foreground-heading)] placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20"
            placeholder="Resume title"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {lastSaved && (
            <span className="text-sm text-[var(--muted)]">
              Saved {lastSaved.toLocaleTimeString()}
            </span>
          )}
          <PDFDownloadButton content={content} title={title} templateSlug={template?.slug ?? "modern"} />
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-[var(--primary-hover)] disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      <p className="text-sm text-[var(--muted)]">
        Edit your details on the left; the preview updates as you type.
      </p>
      <div className="grid gap-6 lg:grid-cols-[40%_1fr]">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-[var(--shadow-sm)]">
          <ResumeForm
            content={content}
            onChange={setContent}
            sectionOrder={sectionOrder}
            onGenerateSummary={handleGenerateSummary}
            onImproveSummary={handleImproveSummary}
            onSuggestSkills={handleSuggestSkills}
            onImproveExperience={handleImproveExperience}
            aiLoadingSummary={aiLoadingSummary}
            aiLoadingImprove={aiLoadingImprove}
            aiLoadingSkills={aiLoadingSkills}
            aiLoadingImproveExperienceIndex={aiLoadingImproveExperienceIndex}
            aiCooldownRemaining={aiCooldownRemaining}
          />
        </div>
        <div className="min-w-0">
          <PagedTemplatePreview content={content} templateSlug={template?.slug ?? "modern"} />
        </div>
      </div>
    </div>
  );
}
