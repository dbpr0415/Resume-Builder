/**
 * PDF output must mirror Tailwind templates (Modern / Classic / Pro).
 * Keep hex values aligned with emerald-* and gray-* used in src/templates/*.tsx
 */
export const RESUME_PDF = {
  accent600: "#059669",
  accent500: "#10b981",
  accent700: "#047857",
  gray50: "#f9fafb",
  gray100: "#f3f4f6",
  gray200: "#e5e7eb",
  gray300: "#d1d5db",
  gray500: "#6b7280",
  gray600: "#4b5563",
  gray700: "#374151",
  gray900: "#111827",
} as const;

/** Points — matches StyleSheet padding in PdfResumeDocument */
export const PDF_PAGE_PADDING = 40;

/** @react-pdf/renderer: keep this many pt of content after a section title on the same page when possible */
export const PDF_SECTION_TITLE_MIN_PRESENCE = 56;

export const PDF_MODERN_ACCENT = { width: 4, gap: 16 } as const;

/** Sidebar width + gap to main column (aligned with ~32% classic template) */
export const PDF_CLASSIC_SIDEBAR = { width: 165, gap: 16 } as const;
