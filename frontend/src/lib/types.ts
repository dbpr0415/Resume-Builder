export interface PersonalInfo {
  full_name: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  website: string;
  github: string;
}

export interface WorkExperienceItem {
  company: string;
  role: string;
  location: string;
  start_date: string;
  end_date: string;
  current: boolean;
  description: string;
}

export interface EducationItem {
  institution: string;
  degree: string;
  field: string;
  start_date: string;
  end_date: string;
}

export interface ProjectItem {
  name: string;
  description: string;
  url: string;
}

export interface ResumeContent {
  personal_info: PersonalInfo;
  summary: string;
  work_experience: WorkExperienceItem[];
  education: EducationItem[];
  skills: string[];
  certifications: string[];
  projects: ProjectItem[];
}

export interface Template {
  id: string;
  name: string;
  slug: string;
  type: "free" | "paid";
  layout_config: Record<string, unknown>;
  section_order: string[];
  created_at?: string;
}

export interface Resume {
  id: string;
  user_id: string;
  template_id: string;
  title: string;
  content: ResumeContent;
  created_at: string;
  updated_at: string;
}

export const defaultResumeContent: ResumeContent = {
  personal_info: {
    full_name: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    website: "",
    github: "",
  },
  summary: "",
  work_experience: [],
  education: [],
  skills: [],
  certifications: [],
  projects: [],
};

const samplePersonalInfo: PersonalInfo = {
  full_name: "Jane Doe",
  email: "jane.doe@email.com",
  phone: "+1 234 567 8900",
  location: "San Francisco, CA",
  linkedin: "https://linkedin.com/in/janedoe",
  website: "https://janedoe.dev",
  github: "https://github.com/janedoe",
};

/** Classic & Pro templates — 7 sections in `section_order` (includes projects + certifications) */
export const sampleResumeContentSevenSections: ResumeContent = {
  personal_info: samplePersonalInfo,
  summary:
    "Full-stack developer with 5+ years of experience building web applications. Passionate about clean code and user experience.",
  work_experience: [
    {
      company: "Tech Corp",
      role: "Senior Software Engineer",
      location: "San Francisco, CA",
      start_date: "2020",
      end_date: "Present",
      current: true,
      description: "Lead development of customer dashboard. Improved performance by 40%.",
    },
    {
      company: "Startup Inc",
      role: "Software Engineer",
      location: "Remote",
      start_date: "2018",
      end_date: "2020",
      current: false,
      description: "Built REST APIs and React frontends. Collaborated with design team.",
    },
  ],
  education: [
    {
      institution: "State University",
      degree: "B.S. Computer Science",
      field: "Computer Science",
      start_date: "2014",
      end_date: "2018",
    },
  ],
  skills: ["JavaScript", "TypeScript", "React", "Node.js", "PostgreSQL"],
  certifications: ["AWS Certified Developer", "Google Cloud Professional"],
  projects: [
    {
      name: "Open Source CLI Tool",
      description: "Developer tool used by 10k+ developers.",
      url: "github.com/janedoe/cli",
    },
  ],
};

/** Modern template — 5 sections in `section_order` (no projects or certifications) */
export const sampleResumeContentFiveSections: ResumeContent = {
  ...sampleResumeContentSevenSections,
  projects: [],
  certifications: [],
};

/** Sample content for gallery / modal — matches template section counts */
export function getSampleResumeContentForSlug(slug: string): ResumeContent {
  if (slug === "classic" || slug === "pro") {
    return sampleResumeContentSevenSections;
  }
  return sampleResumeContentFiveSections;
}

/** @deprecated Prefer getSampleResumeContentForSlug — kept as full 7-section sample */
export const sampleResumeContent = sampleResumeContentSevenSections;
