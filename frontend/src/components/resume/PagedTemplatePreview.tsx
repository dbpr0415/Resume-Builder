"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { ResumeContent } from "@/lib/types";
import { TemplateRenderer } from "@/components/resume/TemplateRenderer";

/** A4 @ 96dpi — must match the clip height used for each “sheet” */
export const A4_PREVIEW_HEIGHT_PX = 1123;
const SHEET_WIDTH_PX = 794;

interface PagedTemplatePreviewProps {
  content: ResumeContent;
  templateSlug: string;
}

/**
 * Stacks A4-sized sheets. Long unbroken text used to stay one line tall because CSS Grid
 * defaulted to min-width:auto — templates now use minmax(0,1fr) + overflow-wrap so
 * scrollHeight reflects real height and we get Page 2+.
 */
export function PagedTemplatePreview({ content, templateSlug }: PagedTemplatePreviewProps) {
  const measureRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState(A4_PREVIEW_HEIGHT_PX);
  const [scale, setScale] = useState(1);
  const [textScale, setTextScale] = useState(1);

  useLayoutEffect(() => {
    const el = measureRef.current;
    if (!el) return;

    const update = () => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const next = el.scrollHeight;
          if (next > 0) setContentHeight(next);
        });
      });
    };

    update();
    const ro = new ResizeObserver(() => update());
    ro.observe(el);
    return () => ro.disconnect();
  }, [content, templateSlug, textScale]);

  useLayoutEffect(() => {
    const root = viewportRef.current;
    if (!root) return;

    const apply = () => {
      const w = root.getBoundingClientRect().width;
      if (w <= 0) return;
      // Scale by available width only. This keeps text readable in the editor.
      const scaleW = w / SHEET_WIDTH_PX;
      setScale(Math.min(1, scaleW));
    };

    apply();
    const ro = new ResizeObserver(() => apply());
    ro.observe(root);
    window.addEventListener("resize", apply);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", apply);
    };
  }, []);

  const pageCount = Math.max(1, Math.ceil((contentHeight || 1) / A4_PREVIEW_HEIGHT_PX));

  const pageHeights = Array.from({ length: pageCount }, (_, i) => {
    if (i < pageCount - 1) return A4_PREVIEW_HEIGHT_PX;
    return Math.max(1, contentHeight - i * A4_PREVIEW_HEIGHT_PX);
  });

  return (
    <div ref={viewportRef} className="flex w-full max-w-full flex-col items-center gap-6 pb-10">
      {/*
        Fixed width (794px) must match visible sheets so scrollHeight matches what we clip.
        Off-screen but not opacity:0 — some engines under-measure opacity-0 trees.
      */}
      <div className="w-full max-w-[794px] rounded-xl border border-gray-200 bg-white/70 px-3 py-2 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">Text size</div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTextScale((s) => Math.max(0.8, +(s - 0.05).toFixed(2)))}
              className="h-7 w-7 rounded-lg border border-gray-300 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50"
              aria-label="Decrease text size"
            >
              -
            </button>
            <div className="min-w-[56px] text-center text-xs font-semibold text-gray-700">
              {Math.round(textScale * 100)}%
            </div>
            <button
              type="button"
              onClick={() => setTextScale((s) => Math.min(1.3, +(s + 0.05).toFixed(2)))}
              className="h-7 w-7 rounded-lg border border-gray-300 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50"
              aria-label="Increase text size"
            >
              +
            </button>
          </div>
        </div>
      </div>
      <div
        ref={measureRef}
        className="pointer-events-none fixed top-0 -left-[9999px] z-[-1] box-border"
        style={{ width: SHEET_WIDTH_PX, maxWidth: "min(794px, 100vw)" }}
        aria-hidden
      >
        <TemplateRenderer content={content} templateSlug={templateSlug} textScale={textScale} />
      </div>

      {Array.from({ length: pageCount }, (_, pageIndex) => (
        <div key={pageIndex} className="flex w-full flex-col items-center">
          <div className="mb-1 flex w-full max-w-[794px] items-center justify-between px-1 text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
            <span>Page {pageIndex + 1}</span>
            <span className="normal-case text-[10px] font-normal text-gray-400">A4 preview</span>
          </div>
          <div
            className="box-border overflow-hidden rounded-xl bg-gray-100/40 shadow-[var(--shadow)] ring-1 ring-gray-200/80"
            style={{
              width: SHEET_WIDTH_PX * scale,
              height: pageHeights[pageIndex] * scale,
            }}
          >
            <div
              style={{
                transform: `scale(${scale})`,
                transformOrigin: "top left",
                width: SHEET_WIDTH_PX,
                height: pageHeights[pageIndex],
              }}
            >
              <div style={{ marginTop: -pageIndex * A4_PREVIEW_HEIGHT_PX }}>
                <div className="box-border" style={{ width: SHEET_WIDTH_PX }}>
                  <TemplateRenderer content={content} templateSlug={templateSlug} textScale={textScale} />
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
