"use client";

import { getSampleResumeContentForSlug } from "@/lib/types";
import { TemplateRenderer } from "@/components/resume/TemplateRenderer";

function LockIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

interface TemplateThumbnailProps {
  /** Must match `Template.slug` — drives which layout is rendered */
  slug: string;
  /** Accessible name for the preview control */
  templateName?: string;
  locked?: boolean;
  onOpenPreview?: () => void;
}

/**
 * Scaled live preview of the resume template so each card shows a distinct layout
 * (Modern vs Classic two-column vs Pro header + accents).
 */
export function TemplateThumbnail({ slug, templateName, locked, onOpenPreview }: TemplateThumbnailProps) {
  return (
    <div
      role={onOpenPreview ? "button" : undefined}
      tabIndex={onOpenPreview ? 0 : undefined}
      onClick={onOpenPreview}
      onKeyDown={(e) => {
        if (onOpenPreview && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onOpenPreview();
        }
      }}
      aria-label={
        onOpenPreview ? `Open preview for ${templateName?.trim() || slug} template` : undefined
      }
      className={
        onOpenPreview
          ? "group relative cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
          : "group relative"
      }
    >
      <div className="relative h-[192px] w-full overflow-hidden bg-gradient-to-b from-gray-50 to-gray-100/80">
        <div
          className="pointer-events-none absolute left-1/2 top-0 w-[820px] max-w-none origin-top select-none -translate-x-1/2 scale-[0.26]"
          aria-hidden
        >
          <TemplateRenderer
            key={slug}
            content={getSampleResumeContentForSlug(slug)}
            templateSlug={slug}
          />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white to-transparent" />
      </div>

      {locked ? (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 bg-white/75 backdrop-blur-[2px]">
          <LockIcon className="h-9 w-9 text-gray-600" />
          <span className="text-xs font-semibold uppercase tracking-wide text-gray-700">Locked</span>
        </div>
      ) : null}
    </div>
  );
}
