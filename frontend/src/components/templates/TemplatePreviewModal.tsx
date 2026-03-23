"use client";

import type { Template } from "@/lib/types";
import type { ResumeContent } from "@/lib/types";
import { sampleResumeContentSevenSections, getSampleResumeContentForSlug } from "@/lib/types";
import { TemplateRenderer } from "@/components/resume/TemplateRenderer";

interface TemplatePreviewModalProps {
  template: Template | null;
  content?: ResumeContent;
  open: boolean;
  onClose: () => void;
  onUseTemplate: () => void;
  canUse: boolean;
}

export function TemplatePreviewModal({
  template,
  content,
  open,
  onClose,
  onUseTemplate,
  canUse,
}: TemplatePreviewModalProps) {
  if (!open) return null;

  const data =
    content ??
    (template ? getSampleResumeContentForSlug(template.slug) : sampleResumeContentSevenSections);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-400/40 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Template preview"
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-xl border border-gray-200 bg-white shadow-[var(--shadow-lg)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-[var(--foreground-heading)]">
            Preview: {template?.name ?? "Template"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--muted-bg)] hover:text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2"
            aria-label="Close"
          >
            <span className="text-xl leading-none">&times;</span>
          </button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-6">
          {template ? (
            <TemplateRenderer
              key={template.id}
              content={data}
              templateSlug={template.slug}
            />
          ) : null}
        </div>
        <div className="flex flex-col gap-3 border-t border-gray-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          {template && !canUse && template.type === "paid" ? (
            <p className="text-sm text-[var(--muted)]">
              Unlock Premium on the card, then return here or click <span className="font-medium">Use this template</span>.
            </p>
          ) : (
            <span className="hidden sm:block" />
          )}
          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--background-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2"
            >
              Cancel
            </button>
            {canUse && (
              <button
                type="button"
                onClick={() => {
                  onUseTemplate();
                  onClose();
                }}
                className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white transition hover:bg-[var(--primary-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2"
              >
                Use this template
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
