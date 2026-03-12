"use client";

import type { ResumeContent } from "@/lib/types";
import { ModernTemplate } from "@/templates/ModernTemplate";
import { ClassicTemplate } from "@/templates/ClassicTemplate";
import { ProTemplate } from "@/templates/ProTemplate";

interface TemplateRendererProps {
  content: ResumeContent;
  templateSlug: string;
}

export function TemplateRenderer({ content, templateSlug }: TemplateRendererProps) {
  switch (templateSlug) {
    case "classic":
      return <ClassicTemplate content={content} />;
    case "pro":
      return <ProTemplate content={content} />;
    case "modern":
    default:
      return <ModernTemplate content={content} />;
  }
}
