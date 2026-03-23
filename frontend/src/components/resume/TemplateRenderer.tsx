"use client";

import type { ResumeContent } from "@/lib/types";
import { ModernTemplate } from "@/templates/ModernTemplate";
import { ClassicTemplate } from "@/templates/ClassicTemplate";
import { ProTemplate } from "@/templates/ProTemplate";

interface TemplateRendererProps {
  content: ResumeContent;
  templateSlug: string;
  textScale?: number;
}

export function TemplateRenderer({ content, templateSlug, textScale = 1 }: TemplateRendererProps) {
  switch (templateSlug) {
    case "classic":
      return <ClassicTemplate content={content} textScale={textScale} />;
    case "pro":
      return <ProTemplate content={content} textScale={textScale} />;
    case "modern":
    default:
      return <ModernTemplate content={content} textScale={textScale} />;
  }
}
