import { z } from "zod";

const optionalUrl = z.union([
  z.literal(""),
  z.string().url("Enter a valid URL (e.g. https://linkedin.com/in/yourprofile)"),
]);

const phoneOnlyNumbers = z.union([
  z.literal(""),
  z.string().regex(/^[\d+\s\-()]*$/, "Phone can only contain numbers, +, spaces, or hyphens"),
]);

const fullNameLetters = z.union([
  z.literal(""),
  z.string().regex(/^[\p{L}\s\-'.]+$/u, "Name can only contain letters, spaces, hyphens, and apostrophes"),
]);

const locationPattern = z.union([
  z.literal(""),
  z.string().regex(/^[a-zA-Z0-9\s,\-.]*$/, "Location can only contain letters, numbers, spaces, commas, hyphens, and periods"),
]);

export const personalInfoSchema = z.object({
  full_name: fullNameLetters,
  email: z.union([
    z.literal(""),
    z.string().email("Enter a valid email (e.g. name@gmail.com)"),
  ]),
  phone: phoneOnlyNumbers,
  location: locationPattern,
  linkedin: optionalUrl,
  website: optionalUrl,
  github: optionalUrl,
});

export const workExperienceItemSchema = z.object({
  company: z.string().optional(),
  role: z.string().optional(),
  location: z.string().optional(),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
  current: z.boolean().optional(),
  description: z.string().optional(),
});

export const educationItemSchema = z.object({
  institution: z.string().optional(),
  degree: z.string().optional(),
  field: z.string().optional(),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
  description: z.string().optional(),
});

export const projectItemSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  url: z.string().optional(),
});

export const resumeContentSchema = z.object({
  personal_info: personalInfoSchema,
  summary: z.string().optional(),
  work_experience: z.array(workExperienceItemSchema),
  education: z.array(educationItemSchema),
  skills: z.array(z.string()),
  certifications: z.array(z.string()),
  projects: z.array(projectItemSchema),
});

export type ResumeContentSchema = z.infer<typeof resumeContentSchema>;

/** Returns first N validation error messages for display (e.g. on save). */
export function getResumeContentValidationErrors(content: unknown, maxErrors = 5): string[] {
  const result = resumeContentSchema.safeParse(content);
  if (result.success) return [];
  const messages = result.error.issues.map(
    (i) => (i.path.length ? `${i.path.join(".")}: ${i.message}` : i.message)
  );
  return messages.slice(0, maxErrors);
}
