"use client";

import type { ResumeContent } from "@/lib/types";
import { IconMail, IconPhone, IconLocation, IconLink } from "@/components/resume/ResumeIcons";

interface ModernTemplateProps {
  content: ResumeContent;
  textScale?: number;
}

const SECTION_HEADING =
  "font-semibold uppercase tracking-widest text-emerald-700 border-b-2 border-emerald-600 pb-1 mt-5 first:mt-0";

export function ModernTemplate({ content, textScale = 1 }: ModernTemplateProps) {
  const { personal_info, summary, work_experience, education, skills, certifications, projects } =
    content;

  const link = (url: string) => (url.startsWith("http") ? url : `https://${url}`);

  return (
    <div className="min-h-[600px] rounded-xl border border-gray-200 bg-white shadow-[var(--shadow)]">
      <div className="flex min-h-[600px]">
        {/* Left accent bar - green */}
        <div className="w-1 shrink-0 bg-emerald-600" aria-hidden />
        <div
          className="min-w-0 flex-1 break-words p-6 text-gray-700 [overflow-wrap:anywhere]"
          style={{ fontSize: 14 * textScale }}
        >
          {/* Header */}
          <header className="border-b-2 border-emerald-600 pb-3">
            <h1
              className="font-bold tracking-tight text-gray-900"
              style={{ fontSize: 24 * textScale }}
            >
              {personal_info.full_name || "Your Name"}
            </h1>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-gray-600">
              {personal_info.email && (
                <span className="flex items-center gap-1.5">
                  <IconMail /> {personal_info.email}
                </span>
              )}
              {personal_info.phone && (
                <span className="flex items-center gap-1.5">
                  <IconPhone /> {personal_info.phone}
                </span>
              )}
              {personal_info.location && (
                <span className="flex items-center gap-1.5">
                  <IconLocation /> {personal_info.location}
                </span>
              )}
            </div>
            <div className="mt-1 flex flex-wrap gap-x-4">
              {personal_info.linkedin && (
                <a href={link(personal_info.linkedin)} className="flex items-center gap-1.5 text-emerald-600 hover:underline">
                  <IconLink /> LinkedIn
                </a>
              )}
              {personal_info.website && (
                <a href={link(personal_info.website)} className="flex items-center gap-1.5 text-emerald-600 hover:underline">
                  <IconLink /> Website
                </a>
              )}
              {personal_info.github && (
                <a href={link(personal_info.github)} className="flex items-center gap-1.5 text-emerald-600 hover:underline">
                  <IconLink /> GitHub
                </a>
              )}
            </div>
          </header>

          {summary && (
            <section>
              <h2 className={SECTION_HEADING} style={{ fontSize: 12 * textScale }}>
                Summary
              </h2>
              <p className="mt-2 leading-relaxed text-gray-700">{summary}</p>
            </section>
          )}

          {work_experience.length > 0 && (
            <section>
              <h2 className={SECTION_HEADING} style={{ fontSize: 12 * textScale }}>
                Experience
              </h2>
              <ul className="mt-2 space-y-3">
                {work_experience.map((exp, i) => (
                  <li key={i}>
                    <div className="flex justify-between items-baseline gap-2">
                      <span className="font-semibold text-gray-900">{exp.role}</span>
                      <span className="text-gray-500 shrink-0" style={{ fontSize: 12 * textScale }}>
                        {exp.start_date} – {exp.current ? "Present" : exp.end_date}
                      </span>
                    </div>
                    <div className="text-gray-600">
                      {exp.company}
                      {exp.location ? ` · ${exp.location}` : ""}
                    </div>
                    {exp.description && (
                      <p className="mt-1 break-words text-gray-700 leading-snug">{exp.description}</p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {education.length > 0 && (
            <section>
              <h2 className={SECTION_HEADING} style={{ fontSize: 12 * textScale }}>
                Education
              </h2>
              <ul className="mt-2 space-y-2">
                {education.map((edu, i) => (
                  <li key={i}>
                    <div className="flex justify-between items-baseline gap-2">
                      <span className="font-semibold text-gray-900">{edu.degree} in {edu.field}</span>
                      <span
                        className="text-gray-500 shrink-0"
                        style={{ fontSize: 12 * textScale }}
                      >
                        {edu.start_date} – {edu.end_date}
                      </span>
                    </div>
                    <div className="text-gray-600">{edu.institution}</div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {projects.length > 0 && (
            <section>
              <h2 className={SECTION_HEADING} style={{ fontSize: 12 * textScale }}>
                Projects
              </h2>
              <ul className="mt-2 space-y-2">
                {projects.map((proj, i) => (
                  <li key={i}>
                    <div className="font-semibold text-gray-900">{proj.name}</div>
                    {proj.description && <p className="text-gray-600">{proj.description}</p>}
                    {proj.url && (
                      <a
                        href={link(proj.url)}
                        className="text-blue-600 hover:underline"
                        style={{ fontSize: 12 * textScale }}
                      >
                        {proj.url}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {certifications.length > 0 && (
            <section>
              <h2 className={SECTION_HEADING} style={{ fontSize: 12 * textScale }}>
                Certifications
              </h2>
              <p className="mt-2 text-gray-700">{certifications.join(" · ")}</p>
            </section>
          )}

          {skills.length > 0 && (
            <section>
              <h2 className={SECTION_HEADING} style={{ fontSize: 12 * textScale }}>
                Skills
              </h2>
              <p className="mt-2 text-gray-700">{skills.join(" · ")}</p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
