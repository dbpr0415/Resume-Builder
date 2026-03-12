"use client";

import type { ResumeContent } from "@/lib/types";

interface ResumePreviewProps {
  content: ResumeContent;
  title?: string;
}

export function ResumePreview({ content, title }: ResumePreviewProps) {
  const { personal_info, summary, work_experience, education, skills, certifications, projects } =
    content;

  return (
    <div className="min-h-[600px] rounded-lg border border-zinc-200 bg-white p-6 shadow-sm print:shadow-none">
      <div className="mx-auto max-w-2xl text-zinc-800">
        <header className="border-b-2 border-blue-600 pb-3">
          <h1 className="text-xl font-bold text-zinc-900">
            {personal_info.full_name || "Your Name"}
          </h1>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0 text-sm text-zinc-600">
            {personal_info.email && <span>{personal_info.email}</span>}
            {personal_info.phone && <span>{personal_info.phone}</span>}
            {personal_info.location && <span>{personal_info.location}</span>}
          </div>
          <div className="mt-1 flex flex-wrap gap-x-4 text-sm text-zinc-500">
            {personal_info.linkedin && (
              <a href={personal_info.linkedin.startsWith("http") ? personal_info.linkedin : `https://${personal_info.linkedin}`} className="hover:text-blue-600">
                LinkedIn
              </a>
            )}
            {personal_info.website && (
              <a href={personal_info.website.startsWith("http") ? personal_info.website : `https://${personal_info.website}`} className="hover:text-blue-600">
                Website
              </a>
            )}
          </div>
        </header>

        {summary && (
          <section className="mt-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">Summary</h2>
            <p className="mt-1 text-sm text-zinc-700">{summary}</p>
          </section>
        )}

        {work_experience.length > 0 && (
          <section className="mt-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Experience
            </h2>
            <ul className="mt-2 space-y-3">
              {work_experience.map((exp, i) => (
                <li key={i}>
                  <div className="flex justify-between">
                    <span className="font-medium text-zinc-900">{exp.role}</span>
                    <span className="text-xs text-zinc-500">
                      {exp.start_date} – {exp.current ? "Present" : exp.end_date}
                    </span>
                  </div>
                  <div className="text-sm text-zinc-600">
                    {exp.company}
                    {exp.location && ` · ${exp.location}`}
                  </div>
                  {exp.description && (
                    <p className="mt-1 text-sm text-zinc-700">{exp.description}</p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {education.length > 0 && (
          <section className="mt-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Education
            </h2>
            <ul className="mt-2 space-y-2">
              {education.map((edu, i) => (
                <li key={i}>
                  <div className="font-medium text-zinc-900">
                    {edu.degree} in {edu.field}
                  </div>
                  <div className="text-sm text-zinc-600">{edu.institution}</div>
                  <div className="text-xs text-zinc-500">
                    {edu.start_date} – {edu.end_date}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {projects.length > 0 && (
          <section className="mt-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Projects
            </h2>
            <ul className="mt-2 space-y-2">
              {projects.map((proj, i) => (
                <li key={i}>
                  <div className="font-medium text-zinc-900">{proj.name}</div>
                  {proj.description && (
                    <p className="text-sm text-zinc-600">{proj.description}</p>
                  )}
                  {proj.url && (
                    <a href={proj.url.startsWith("http") ? proj.url : `https://${proj.url}`} className="text-xs text-blue-600 hover:underline">
                      {proj.url}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {certifications.length > 0 && (
          <section className="mt-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Certifications
            </h2>
            <p className="mt-1 text-sm text-zinc-700">{certifications.join(", ")}</p>
          </section>
        )}

        {skills.length > 0 && (
          <section className="mt-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">Skills</h2>
            <p className="mt-1 text-sm text-zinc-700">{skills.join(" · ")}</p>
          </section>
        )}
      </div>
    </div>
  );
}
