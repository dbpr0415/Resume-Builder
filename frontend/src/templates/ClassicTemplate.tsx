"use client";

import type { ResumeContent } from "@/lib/types";
import { IconMail, IconPhone, IconLocation, IconLink } from "@/components/resume/ResumeIcons";

interface ClassicTemplateProps {
  content: ResumeContent;
  textScale?: number;
}

const SIDEBAR_HEADING = "font-bold uppercase tracking-wider text-gray-500 mt-4 first:mt-0";
const MAIN_HEADING =
  "font-bold uppercase tracking-wider text-gray-600 border-b border-gray-300 pb-1 mt-4 first:mt-0";

export function ClassicTemplate({ content, textScale = 1 }: ClassicTemplateProps) {
  const { personal_info, summary, work_experience, education, skills, certifications, projects } =
    content;

  const link = (url: string) => (url.startsWith("http") ? url : `https://${url}`);

  return (
    <div className="min-h-[600px] rounded-xl border border-gray-200 bg-white shadow-[var(--shadow)]">
      {/* minmax(0,_) lets long unbroken strings wrap so paged preview height is measured correctly */}
      <div className="grid min-h-[600px] min-w-0 grid-cols-[minmax(0,220px)_minmax(0,1fr)]">
        {/* Left sidebar */}
        <div
          className="min-w-0 bg-gray-100 border-r border-gray-200 p-4 text-gray-700"
          style={{ fontSize: 12 * textScale }}
        >
          <header>
            <h1
              className="font-bold leading-tight text-gray-900 border-b border-gray-300 pb-2"
              style={{ fontSize: 18 * textScale }}
            >
              {personal_info.full_name || "Your Name"}
            </h1>
            <div className="mt-3 space-y-2 text-gray-600">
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
              <h2 className={SIDEBAR_HEADING} style={{ fontSize: 12 * textScale }}>
                Skills
              </h2>
              <ul className="mt-2 space-y-0.5 text-gray-700">
                {skills.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Right column */}
        <div
          className="min-w-0 break-words p-5 text-gray-700 [overflow-wrap:anywhere]"
          style={{ fontSize: 14 * textScale }}
        >
          {summary && (
            <section>
              <h2 className={MAIN_HEADING} style={{ fontSize: 12 * textScale }}>
                Summary
              </h2>
              <p className="mt-2 leading-relaxed text-gray-700">{summary}</p>
            </section>
          )}

          {work_experience.length > 0 && (
            <section>
              <h2 className={MAIN_HEADING} style={{ fontSize: 12 * textScale }}>
                Experience
              </h2>
              <ul className="mt-2 space-y-3">
                {work_experience.map((exp, i) => (
                  <li key={i}>
                    <div className="flex justify-between items-baseline gap-2">
                      <span className="font-semibold text-gray-900">{exp.role}</span>
                      <span
                        className="text-gray-500 shrink-0"
                        style={{ fontSize: 12 * textScale }}
                      >
                        {exp.start_date} – {exp.current ? "Present" : exp.end_date}
                      </span>
                    </div>
                    <div className="text-gray-600" style={{ fontSize: 12 * textScale }}>
                      {exp.company}
                      {exp.location ? ` · ${exp.location}` : ""}
                    </div>
                    {exp.description && (
                      <p className="mt-1 break-words text-gray-700 leading-snug">
                        {exp.description}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {education.length > 0 && (
            <section>
              <h2 className={MAIN_HEADING} style={{ fontSize: 12 * textScale }}>
                Education
              </h2>
              <ul className="mt-2 space-y-2">
                {education.map((edu, i) => (
                  <li key={i}>
                    <div className="flex justify-between items-baseline gap-2">
                      <span className="font-semibold text-gray-900">
                        {edu.degree}, {edu.field}
                      </span>
                      <span
                        className="text-gray-500 shrink-0"
                        style={{ fontSize: 12 * textScale }}
                      >
                        {edu.start_date} – {edu.end_date}
                      </span>
                    </div>
                    <div className="text-gray-600" style={{ fontSize: 12 * textScale }}>
                      {edu.institution}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {projects.length > 0 && (
            <section>
              <h2 className={MAIN_HEADING} style={{ fontSize: 12 * textScale }}>
                Projects
              </h2>
              <ul className="mt-2 space-y-2">
                {projects.map((proj, i) => (
                  <li key={i}>
                    <div className="font-semibold text-gray-900">{proj.name}</div>
                    {proj.description && (
                      <p className="text-gray-600">{proj.description}</p>
                    )}
                    {proj.url && (
                      <a
                        href={link(proj.url)}
                        className="text-emerald-600 hover:underline"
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
              <h2 className={MAIN_HEADING} style={{ fontSize: 12 * textScale }}>
                Certifications
              </h2>
              <p className="mt-2 text-gray-700">{certifications.join(" · ")}</p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
