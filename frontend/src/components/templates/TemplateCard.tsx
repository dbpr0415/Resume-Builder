"use client";

import type { Template } from "@/lib/types";
import { TemplateThumbnail } from "@/components/templates/TemplateThumbnail";

interface TemplateCardProps {
  template: Template;
  isLocked: boolean;
  onPreview: () => void;
  onSelect: () => void;
  onUpgrade?: () => void;
}

export function TemplateCard({
  template,
  isLocked,
  onPreview,
  onSelect,
  onUpgrade,
}: TemplateCardProps) {
  const isPremium = template.type === "paid";
  const showLockedOverlay = isPremium && isLocked;

  return (
    <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-white shadow-[var(--shadow-sm)] transition hover:shadow-[var(--shadow)]">
      <div className="relative">
        <div className="absolute right-3 top-3 z-10">
          {isPremium ? (
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-amber-900 ring-1 ring-amber-200/80">
              Premium
            </span>
          ) : (
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-800 ring-1 ring-emerald-200/80">
              Free
            </span>
          )}
        </div>

        <TemplateThumbnail
          slug={template.slug}
          templateName={template.name}
          locked={showLockedOverlay}
          onOpenPreview={onPreview}
        />
      </div>

      <div className="border-t border-gray-100 p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-semibold text-[var(--foreground-heading)]">{template.name}</h3>
            <p className="mt-1.5 text-sm text-[var(--muted)]">
              {template.section_order.length} sections
              {template.slug === "modern"
                ? " · Summary, experience, education, skills (no projects/certs block)"
                : isPremium
                  ? " · Includes projects & certifications"
                  : " · Two-column · includes projects & certifications"}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onPreview}
            className="rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--background-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2"
          >
            Preview
          </button>
          {isLocked && isPremium ? (
            <button
              type="button"
              onClick={onUpgrade}
              className="rounded-lg bg-[var(--primary)] px-3.5 py-2 text-sm font-medium text-white transition hover:bg-[var(--primary-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2"
            >
              Unlock template
            </button>
          ) : (
            <button
              type="button"
              onClick={onSelect}
              className="rounded-lg bg-[var(--primary)] px-3.5 py-2 text-sm font-medium text-white transition hover:bg-[var(--primary-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2"
            >
              Use this template
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
