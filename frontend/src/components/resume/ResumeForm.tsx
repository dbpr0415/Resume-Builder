"use client";

import { useState } from "react";
import type {
  ResumeContent,
  PersonalInfo,
  WorkExperienceItem,
  EducationItem,
  ProjectItem,
} from "@/lib/types";

interface ResumeFormProps {
  content: ResumeContent;
  onChange: (content: ResumeContent) => void;
  sectionOrder: string[];
  /** AI: generate professional summary from role/experience */
  onGenerateSummary?: () => void;
  /** AI: improve current summary text */
  onImproveSummary?: () => void;
  /** AI: suggest skills for role */
  onSuggestSkills?: () => void;
  aiLoadingSummary?: boolean;
  aiLoadingImprove?: boolean;
  aiLoadingSkills?: boolean;
  /** Seconds remaining after a 429; disable all AI buttons and show countdown */
  aiCooldownRemaining?: number;
  /** AI: improve work experience description at index */
  onImproveExperience?: (index: number) => void;
  /** Index of experience item currently being improved, or null */
  aiLoadingImproveExperienceIndex?: number | null;
}

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-[var(--foreground-heading)] placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20";
const inputClassSmall =
  "rounded-lg border border-gray-300 bg-white px-2.5 py-2 text-sm text-[var(--foreground-heading)] placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20";

function Section({
  title,
  openDefault = true,
  children,
}: {
  title: string;
  openDefault?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(openDefault);
  return (
    <div className="border-b border-gray-200 last:border-0">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between py-3.5 text-left text-sm font-medium text-[var(--foreground-heading)] hover:text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-inset rounded"
      >
        {title}
        <span className="text-[var(--muted)] text-lg leading-none">{open ? "−" : "+"}</span>
      </button>
      {open && <div className="pb-4">{children}</div>}
    </div>
  );
}

export function ResumeForm({
  content,
  onChange,
  sectionOrder,
  onGenerateSummary,
  onImproveSummary,
  onSuggestSkills,
  aiLoadingSummary,
  aiLoadingImprove,
  aiLoadingSkills,
  aiCooldownRemaining = 0,
  onImproveExperience,
  aiLoadingImproveExperienceIndex = null,
}: ResumeFormProps) {
  function updatePersonalInfo(updates: Partial<PersonalInfo>) {
    onChange({
      ...content,
      personal_info: { ...content.personal_info, ...updates },
    });
  }

  function updateWorkExperience(index: number, updates: Partial<WorkExperienceItem>) {
    const next = [...content.work_experience];
    next[index] = { ...next[index], ...updates };
    onChange({ ...content, work_experience: next });
  }

  function addWorkExperience() {
    onChange({
      ...content,
      work_experience: [
        ...content.work_experience,
        {
          company: "",
          role: "",
          location: "",
          start_date: "",
          end_date: "",
          current: false,
          description: "",
        },
      ],
    });
  }

  function removeWorkExperience(index: number) {
    const next = content.work_experience.filter((_, i) => i !== index);
    onChange({ ...content, work_experience: next });
  }

  function updateEducation(index: number, updates: Partial<EducationItem>) {
    const next = [...content.education];
    next[index] = { ...next[index], ...updates };
    onChange({ ...content, education: next });
  }

  function addEducation() {
    onChange({
      ...content,
      education: [
        ...content.education,
        {
          institution: "",
          degree: "",
          field: "",
          start_date: "",
          end_date: "",
          description: "",
        },
      ],
    });
  }

  function removeEducation(index: number) {
    const next = content.education.filter((_, i) => i !== index);
    onChange({ ...content, education: next });
  }

  function updateProject(index: number, updates: Partial<ProjectItem>) {
    const next = [...content.projects];
    next[index] = { ...next[index], ...updates };
    onChange({ ...content, projects: next });
  }

  function addProject() {
    onChange({
      ...content,
      projects: [...content.projects, { name: "", description: "", url: "" }],
    });
  }

  function removeProject(index: number) {
    const next = content.projects.filter((_, i) => i !== index);
    onChange({ ...content, projects: next });
  }

  function setSkills(skills: string[]) {
    onChange({ ...content, skills });
  }

  function setCertifications(certs: string[]) {
    onChange({ ...content, certifications: certs });
  }

  const showSection = (key: string) => sectionOrder.includes(key);

  return (
    <div className="space-y-1">
      {showSection("personal_info") && (
        <Section title="Personal info">
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Full name (letters and spaces only)"
              value={content.personal_info.full_name}
              onChange={(e) => updatePersonalInfo({ full_name: e.target.value })}
              className={inputClass}
              maxLength={120}
            />
            <input
              type="email"
              placeholder="Email (e.g. name@gmail.com)"
              value={content.personal_info.email}
              onChange={(e) => updatePersonalInfo({ email: e.target.value })}
              className={inputClass}
            />
            <input
              type="tel"
              inputMode="numeric"
              placeholder="Phone (numbers only)"
              value={content.personal_info.phone}
              onChange={(e) => {
                const v = e.target.value.replace(/[^\d+\s\-()]/g, "");
                updatePersonalInfo({ phone: v });
              }}
              className={inputClass}
            />
            <input
              type="text"
              placeholder="Location (city, country)"
              value={content.personal_info.location}
              onChange={(e) => {
                const v = e.target.value.replace(/[^a-zA-Z0-9\s,\-.]/g, "");
                updatePersonalInfo({ location: v });
              }}
              className={inputClass}
            />
            <input
              type="url"
              placeholder="LinkedIn (e.g. https://linkedin.com/in/yourprofile)"
              value={content.personal_info.linkedin}
              onChange={(e) => updatePersonalInfo({ linkedin: e.target.value })}
              className={inputClass + " sm:col-span-2"}
            />
            <input
              type="url"
              placeholder="Website (e.g. https://yoursite.com)"
              value={content.personal_info.website}
              onChange={(e) => updatePersonalInfo({ website: e.target.value })}
              className={inputClass + " sm:col-span-2"}
            />
            <input
              type="url"
              placeholder="GitHub (e.g. https://github.com/yourusername)"
              value={content.personal_info.github ?? ""}
              onChange={(e) => updatePersonalInfo({ github: e.target.value })}
              className={inputClass + " sm:col-span-2"}
            />
          </div>
        </Section>
      )}

      {showSection("summary") && (
        <Section title="Summary">
          <textarea
            placeholder="Write 2–3 sentences that highlight your experience, strengths, and career goals."
            value={content.summary}
            onChange={(e) => onChange({ ...content, summary: e.target.value })}
            rows={4}
            className={inputClass}
          />
          {(onGenerateSummary || onImproveSummary) && (
            <div className="mt-2 flex flex-wrap gap-2">
              {onGenerateSummary && (
                <button
                  type="button"
                  onClick={onGenerateSummary}
                  disabled={aiLoadingSummary || aiLoadingImprove || aiLoadingSkills || aiCooldownRemaining > 0}
                  className="rounded-lg border border-gray-300 bg-[var(--primary-light)] px-3 py-2 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--muted-bg)] disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
                >
                  {aiCooldownRemaining > 0
                    ? `Quota exceeded. Try again in ${aiCooldownRemaining}s`
                    : aiLoadingSummary
                      ? "Generating…"
                      : "Generate with AI"}
                </button>
              )}
              {onImproveSummary && (
                <button
                  type="button"
                  onClick={onImproveSummary}
                  disabled={aiLoadingImprove || aiLoadingSummary || aiLoadingSkills || aiCooldownRemaining > 0 || !content.summary.trim()}
                  className="rounded-lg border border-gray-300 bg-[var(--primary-light)] px-3 py-2 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--muted-bg)] disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
                >
                  {aiCooldownRemaining > 0
                    ? `Quota exceeded. Try again in ${aiCooldownRemaining}s`
                    : aiLoadingImprove
                      ? "Improving…"
                      : "Improve with AI"}
                </button>
              )}
            </div>
          )}
        </Section>
      )}

      {showSection("work_experience") && (
        <Section title="Work experience">
          {content.work_experience.map((exp, i) => (
            <div key={i} className="mb-4 rounded-lg border border-gray-200 bg-[var(--muted-bg)] p-4">
              <div className="mb-2 flex justify-between">
                <span className="text-sm font-medium text-[var(--muted)]">Experience {i + 1}</span>
                <button
                  type="button"
                  onClick={() => removeWorkExperience(i)}
                  className="text-sm text-red-600 hover:underline"
                >
                  Remove
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Role"
                  value={exp.role}
                  onChange={(e) => updateWorkExperience(i, { role: e.target.value })}
                  className={inputClassSmall + " sm:col-span-2"}
                />
                <input
                  type="text"
                  placeholder="Company"
                  value={exp.company}
                  onChange={(e) => updateWorkExperience(i, { company: e.target.value })}
                  className={inputClassSmall}
                />
                <input
                  type="text"
                  placeholder="Location"
                  value={exp.location}
                  onChange={(e) => updateWorkExperience(i, { location: e.target.value })}
                  className={inputClassSmall}
                />
                <input
                  type="text"
                  placeholder="Start date"
                  value={exp.start_date}
                  onChange={(e) => updateWorkExperience(i, { start_date: e.target.value })}
                  className={inputClassSmall}
                />
                <input
                  type="text"
                  placeholder="End date"
                  value={exp.end_date}
                  onChange={(e) => updateWorkExperience(i, { end_date: e.target.value })}
                  className={inputClassSmall}
                />
                <label className="flex items-center gap-2 text-sm sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={exp.current}
                    onChange={(e) => updateWorkExperience(i, { current: e.target.checked })}
                  />
                  Current role
                </label>
                <textarea
                  placeholder="Description"
                  value={exp.description}
                  onChange={(e) => updateWorkExperience(i, { description: e.target.value })}
                  rows={3}
                  className={inputClass + " sm:col-span-2"}
                />
                {onImproveExperience && (
                  <div className="sm:col-span-2">
                    <button
                      type="button"
                      onClick={() => onImproveExperience(i)}
                      disabled={
                        !exp.description?.trim() ||
                        aiLoadingSummary ||
                        aiLoadingImprove ||
                        aiLoadingSkills ||
                        aiCooldownRemaining > 0 ||
                        aiLoadingImproveExperienceIndex !== null
                      }
                      className="mt-1.5 rounded-lg border border-gray-300 bg-[var(--primary-light)] px-2.5 py-1.5 text-xs font-medium text-[var(--foreground)] hover:bg-[var(--muted-bg)] disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
                    >
                      {aiLoadingImproveExperienceIndex === i ? "Improving…" : "Improve with AI"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={addWorkExperience}
            className="rounded-lg border border-dashed border-gray-300 px-3.5 py-2.5 text-sm font-medium text-[var(--muted)] hover:bg-[var(--background-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2"
          >
            + Add experience
          </button>
        </Section>
      )}

      {showSection("education") && (
        <Section title="Education">
          {content.education.map((edu, i) => (
            <div key={i} className="mb-4 rounded-lg border border-gray-200 bg-[var(--muted-bg)] p-4">
              <div className="mb-2 flex justify-between">
                <span className="text-sm font-medium text-[var(--muted)]">Education {i + 1}</span>
                <button
                  type="button"
                  onClick={() => removeEducation(i)}
                  className="text-sm text-red-600 hover:underline"
                >
                  Remove
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Institution"
                  value={edu.institution}
                  onChange={(e) => updateEducation(i, { institution: e.target.value })}
                  className={inputClassSmall + " sm:col-span-2"}
                />
                <input
                  type="text"
                  placeholder="Degree"
                  value={edu.degree}
                  onChange={(e) => updateEducation(i, { degree: e.target.value })}
                  className={inputClassSmall}
                />
                <input
                  type="text"
                  placeholder="Field"
                  value={edu.field}
                  onChange={(e) => updateEducation(i, { field: e.target.value })}
                  className={inputClassSmall}
                />
                <input
                  type="text"
                  placeholder="Start"
                  value={edu.start_date}
                  onChange={(e) => updateEducation(i, { start_date: e.target.value })}
                  className={inputClassSmall}
                />
                <input
                  type="text"
                  placeholder="End"
                  value={edu.end_date}
                  onChange={(e) => updateEducation(i, { end_date: e.target.value })}
                  className={inputClassSmall}
                />
                <textarea
                  placeholder="Description"
                  value={edu.description}
                  onChange={(e) => updateEducation(i, { description: e.target.value })}
                  rows={2}
                  className={inputClass + " sm:col-span-2"}
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={addEducation}
            className="rounded-lg border border-dashed border-gray-300 px-3.5 py-2.5 text-sm font-medium text-[var(--muted)] hover:bg-[var(--background-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2"
          >
            + Add education
          </button>
        </Section>
      )}

      {showSection("skills") && (
        <Section title="Skills">
          <input
            type="text"
            placeholder="e.g. React, Node.js, Python, Leadership — separate with commas"
            value={content.skills.join(", ")}
            onChange={(e) =>
              setSkills(
                e.target.value
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
              )
            }
            className={inputClass}
          />
          {onSuggestSkills && (
            <button
              type="button"
              onClick={onSuggestSkills}
              disabled={aiLoadingSkills || aiLoadingSummary || aiLoadingImprove || aiCooldownRemaining > 0}
              className="mt-2 rounded-lg border border-gray-300 bg-[var(--primary-light)] px-3 py-2 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--muted-bg)] disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
            >
              {aiCooldownRemaining > 0
                ? `Quota exceeded. Try again in ${aiCooldownRemaining}s`
                : aiLoadingSkills
                  ? "Suggesting…"
                  : "Suggest skills with AI"}
            </button>
          )}
        </Section>
      )}

      {showSection("projects") && (
        <Section title="Projects">
          {content.projects.map((proj, i) => (
            <div key={i} className="mb-4 rounded-lg border border-gray-200 bg-[var(--muted-bg)] p-4">
              <div className="mb-2 flex justify-between">
                <span className="text-sm font-medium text-[var(--muted)]">Project {i + 1}</span>
                <button
                  type="button"
                  onClick={() => removeProject(i)}
                  className="text-sm text-red-600 hover:underline"
                >
                  Remove
                </button>
              </div>
              <div className="grid gap-2">
                <input
                  type="text"
                  placeholder="Project name"
                  value={proj.name}
                  onChange={(e) => updateProject(i, { name: e.target.value })}
                  className={inputClassSmall}
                />
                <textarea
                  placeholder="Description"
                  value={proj.description}
                  onChange={(e) => updateProject(i, { description: e.target.value })}
                  rows={2}
                  className={inputClass}
                />
                <input
                  type="text"
                  placeholder="URL"
                  value={proj.url}
                  onChange={(e) => updateProject(i, { url: e.target.value })}
                  className={inputClassSmall}
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={addProject}
            className="rounded-lg border border-dashed border-gray-300 px-3.5 py-2.5 text-sm font-medium text-[var(--muted)] hover:bg-[var(--background-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2"
          >
            + Add project
          </button>
        </Section>
      )}

      {showSection("certifications") && (
        <Section title="Certifications">
          <input
            type="text"
            placeholder="e.g. AWS Certified, PMP — separate with commas"
            value={content.certifications.join(", ")}
            onChange={(e) =>
              setCertifications(
                e.target.value
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
              )
            }
            className={inputClass}
          />
        </Section>
      )}
    </div>
  );
}
