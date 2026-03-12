"use client";

import { PDFDownloadLink } from "@react-pdf/renderer";
import type { ResumeContent } from "@/lib/types";
import { PdfResumeDocument } from "./PdfResumeDocument";

interface PDFDownloadButtonProps {
  content: ResumeContent;
  title: string;
  templateSlug?: string;
}

export function PDFDownloadButton({ content, title, templateSlug = "modern" }: PDFDownloadButtonProps) {
  const fileName = `${(title || "resume").replace(/[^a-z0-9-_]/gi, "_")}.pdf`;

  return (
    <PDFDownloadLink
      document={<PdfResumeDocument content={content} title={title} templateSlug={templateSlug} />}
      fileName={fileName}
      className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--background-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2"
    >
      {({ loading }) => (loading ? "Generating PDF…" : "Download PDF")}
    </PDFDownloadLink>
  );
}
