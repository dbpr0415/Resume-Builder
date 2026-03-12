"use client";

import type { Template } from "@/lib/types";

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
  return (
    <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-white shadow-[var(--shadow-sm)] transition hover:shadow-[var(--shadow)]">
      {template.type === "paid" && (
        <div className="absolute left-0 right-0 top-0 flex h-9 items-center justify-center bg-[var(--primary)] text-xs font-medium uppercase tracking-wider text-white">
          Pro
        </div>
      )}
      <div className="p-6 pt-7">
        <h3 className="font-semibold text-[var(--foreground-heading)]">{template.name}</h3>
        <p className="mt-1.5 text-sm text-[var(--muted)]">
          {template.section_order.length} sections · {template.type === "paid" ? "Premium" : "Free"}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onPreview}
            className="rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--background-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2"
          >
            Preview
          </button>
          {isLocked && template.type === "paid" ? (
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
