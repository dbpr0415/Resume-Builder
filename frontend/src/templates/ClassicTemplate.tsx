"use client";

import type { ResumeContent } from "@/lib/types";
import { IconMail, IconPhone, IconLocation, IconLink } from "@/components/resume/ResumeIcons";

interface ClassicTemplateProps {
  content: ResumeContent;
}

const SIDEBAR_HEADING = "text-xs font-bold uppercase tracking-wider text-gray-500 mt-4 first:mt-0";
const MAIN_HEADING = "text-xs font-bold uppercase tracking-wider text-gray-600 border-b border-gray-300 pb-1 mt-4 first:mt-0";

export function ClassicTemplate({ content }: ClassicTemplateProps) {
  const { personal_info, summary, work_experience, education, skills, certifications, projects } =
    content;

  const link = (url: string) => (url.startsWith("http") ? url : `https://${url}`);

  return (
    <div className="min-h-[600px] rounded-xl border border-gray-200 bg-white shadow-[var(--shadow)] overflow-hidden">
      <div className="grid min-h-[600px] grid-cols-[220px_1fr]">
        {/* Left sidebar */}
        <div className="bg-gray-100 border-r border-gray-200 p-4 text-gray-700">
          <header>
            <h1 className="text-lg font-bold leading-tight text-gray-900 border-b border-gray-300 pb-2">
              {personal_info.full_name || "Your Name"}
            </h1>
            <div className="mt-3 space-y-2 text-xs text-gray-600">
              {personal_info.email && (
                <p className="flex items-center gap-2">
                  <IconMail /> {personal_info.email}
                </p>
              )}
              {personal_info.phone && (
                <p className="flex items-center gap-2">
                  <IconPhone /> {personal_info.phone}
                </p>
              )}
              {personal_info.location && (
                <p className="flex items-center gap-2">
                  <IconLocation /> {personal_info.location}
                </p>
              )}
              {personal_info.linkedin && (
                <a href={link(personal_info.linkedin)} className="flex items-center gap-2 text-emerald-600 hover:underline">
                  <IconLink /> LinkedIn
                </a>
              )}
              {personal_info.website && (
                <a href={link(personal_info.website)} className="flex items-center gap-2 text-emerald-600 hover:underline">
                  <IconLink /> Website
                </a>
              )}
              {personal_info.github && (
                <a href={link(personal_info.github)} className="flex items-center gap-2 text-emerald-600 hover:underline">
                  <IconLink /> GitHub
                </a>
              )}
            </div>
          </header>
          {skills.length > 0 && (
            <section>
              <h2 className={SIDEBAR_HEADING}>Skills</h2>
              <ul className="mt-2 space-y-0.5 text-xs text-gray-700">
                {skills.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Right column */}
        <div className="p-5 text-gray-700">
          {summary && (
            <section>
              <h2 className={MAIN_HEADING}>Summary</h2>
              <p className="mt-2 text-sm leading-relaxed text-gray-700">{summary}</p>
            </section>
          )}

          {work_experience.length > 0 && (
            <section>
              <h2 className={MAIN_HEADING}>Experience</h2>
              <ul className="mt-2 space-y-3">
                {work_experience.map((exp, i) => (
                  <li key={i}>
                    <div className="flex justify-between items-baseline gap-2">
                      <span className="font-semibold text-sm text-gray-900">{exp.role}</span>
                      <span className="text-xs text-gray-500 shrink-0">{exp.start_date} – {exp.current ? "Present" : exp.end_date}</span>
                    </div>
                    <div className="text-xs text-gray-600">{exp.company}{exp.location ? ` · ${exp.location}` : ""}</div>
                    {exp.description && <p className="mt-1 text-sm text-gray-700 leading-snug">{exp.description}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {education.length > 0 && (
            <section>
              <h2 className={MAIN_HEADING}>Education</h2>
              <ul className="mt-2 space-y-2">
                {education.map((edu, i) => (
                  <li key={i}>
                    <div className="flex justify-between items-baseline gap-2">
                      <span className="font-semibold text-sm text-gray-900">{edu.degree}, {edu.field}</span>
                      <span className="text-xs text-gray-500 shrink-0">{edu.start_date} – {edu.end_date}</span>
                    </div>
                    <div className="text-xs text-gray-600">{edu.institution}</div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {projects.length > 0 && (
            <section>
              <h2 className={MAIN_HEADING}>Projects</h2>
              <ul className="mt-2 space-y-2">
                {projects.map((proj, i) => (
                  <li key={i}>
                    <div className="font-semibold text-sm text-gray-900">{proj.name}</div>
                    {proj.description && <p className="text-sm text-gray-600">{proj.description}</p>}
                    {proj.url && <a href={link(proj.url)} className="text-xs text-emerald-600 hover:underline">{proj.url}</a>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {certifications.length > 0 && (
            <section>
              <h2 className={MAIN_HEADING}>Certifications</h2>
              <p className="mt-2 text-sm text-gray-700">{certifications.join(" · ")}</p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
