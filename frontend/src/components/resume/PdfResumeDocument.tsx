"use client";

import type { ReactNode } from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import type { ResumeContent } from "@/lib/types";
import {
  RESUME_PDF,
  PDF_PAGE_PADDING,
  PDF_SECTION_TITLE_MIN_PRESENCE,
  PDF_MODERN_ACCENT,
  PDF_CLASSIC_SIDEBAR,
} from "@/lib/resumePdfTheme";

const {
  accent600,
  accent500,
  accent700,
  gray50,
  gray100,
  gray200,
  gray300,
  gray500,
  gray600,
  gray700,
  gray900,
} = RESUME_PDF;

const basePage = {
  padding: PDF_PAGE_PADDING,
  fontFamily: "Helvetica",
  fontSize: 10,
  color: gray700,
};

const baseName = {
  fontSize: 18,
  fontWeight: "bold" as const,
  marginBottom: 4,
  color: gray900,
};

const baseContact = {
  fontSize: 9,
  color: gray600,
  marginBottom: 2,
};

const baseBody = {
  fontSize: 10,
  color: gray700,
  lineHeight: 1.4,
};

const baseRow = {
  flexDirection: "row" as const,
  justifyContent: "space-between" as const,
  marginBottom: 2,
};

/** Repeats on every page — use with `fixed` (see react-pdf advanced: fixed components) */
const modernFixedAccent = {
  position: "absolute" as const,
  left: PDF_PAGE_PADDING,
  top: PDF_PAGE_PADDING,
  bottom: PDF_PAGE_PADDING,
  width: PDF_MODERN_ACCENT.width,
  backgroundColor: accent600,
};

const classicFixedSidebar = {
  position: "absolute" as const,
  left: PDF_PAGE_PADDING,
  top: PDF_PAGE_PADDING,
  bottom: PDF_PAGE_PADDING,
  width: PDF_CLASSIC_SIDEBAR.width,
  paddingRight: 14,
  paddingLeft: 8,
  paddingVertical: 8,
  backgroundColor: gray100,
  borderRightWidth: 1,
  borderRightColor: gray200,
};

const modernStyles = StyleSheet.create({
  page: basePage,
  /** Offset main column past accent strip + gap */
  mainFlow: {
    paddingLeft: PDF_MODERN_ACCENT.width + PDF_MODERN_ACCENT.gap,
  },
  header: {
    marginBottom: 12,
    borderBottomWidth: 2,
    borderBottomColor: accent600,
    paddingBottom: 8,
  },
  name: baseName,
  contact: baseContact,
  sectionTitle: {
    fontSize: 9,
    fontWeight: "bold",
    marginTop: 14,
    marginBottom: 6,
    color: accent700,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    borderBottomWidth: 2,
    borderBottomColor: accent600,
    paddingBottom: 4,
  },
  sectionTitleFirst: {
    fontSize: 9,
    fontWeight: "bold",
    marginTop: 8,
    marginBottom: 6,
    color: accent700,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    borderBottomWidth: 2,
    borderBottomColor: accent600,
    paddingBottom: 4,
  },
  body: baseBody,
  row: baseRow,
  jobTitle: { fontWeight: "bold", color: gray900 },
  date: { fontSize: 9, color: gray500 },
});

const classicStyles = StyleSheet.create({
  page: basePage,
  classicMainFlow: {
    paddingLeft: PDF_CLASSIC_SIDEBAR.width + PDF_CLASSIC_SIDEBAR.gap,
  },
  sidebarSectionTitle: {
    fontSize: 9,
    fontWeight: "bold",
    marginTop: 12,
    marginBottom: 6,
    color: gray500,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  header: {
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: gray300,
    paddingBottom: 8,
  },
  name: { ...baseName, fontSize: 16 },
  contact: baseContact,
  sectionTitle: {
    fontSize: 9,
    fontWeight: "bold",
    marginTop: 12,
    marginBottom: 6,
    color: gray600,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    borderBottomWidth: 1,
    borderBottomColor: gray300,
    paddingBottom: 4,
  },
  sectionTitleFirst: {
    fontSize: 9,
    fontWeight: "bold",
    marginTop: 0,
    marginBottom: 6,
    color: gray600,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    borderBottomWidth: 1,
    borderBottomColor: gray300,
    paddingBottom: 4,
  },
  body: baseBody,
  row: baseRow,
  jobTitle: { fontWeight: "bold", color: gray900, fontSize: 10 },
  date: { fontSize: 9, color: gray500 },
  skillLine: { fontSize: 9, color: gray700, marginBottom: 2 },
});

const proStyles = StyleSheet.create({
  page: basePage,
  header: {
    marginBottom: 12,
    marginHorizontal: -PDF_PAGE_PADDING,
    marginTop: -PDF_PAGE_PADDING,
    paddingHorizontal: PDF_PAGE_PADDING,
    paddingVertical: 16,
    backgroundColor: gray50,
    borderBottomWidth: 2,
    borderBottomColor: accent600,
  },
  name: baseName,
  contact: baseContact,
  sectionTitle: {
    fontSize: 9,
    fontWeight: "bold",
    marginTop: 16,
    marginBottom: 6,
    color: accent700,
    textTransform: "uppercase",
    letterSpacing: 1,
    borderBottomWidth: 2,
    borderBottomColor: accent500,
    paddingBottom: 5,
  },
  sectionTitleFirst: {
    fontSize: 9,
    fontWeight: "bold",
    marginTop: 4,
    marginBottom: 6,
    color: accent700,
    textTransform: "uppercase",
    letterSpacing: 1,
    borderBottomWidth: 2,
    borderBottomColor: accent500,
    paddingBottom: 5,
  },
  body: baseBody,
  row: baseRow,
  jobTitle: { fontWeight: "bold", color: gray900 },
  date: { fontSize: 9, color: gray500 },
  itemAccent: {
    borderLeftWidth: 2,
    borderLeftColor: accent500,
    paddingLeft: 10,
    paddingVertical: 2,
    marginBottom: 8,
  },
});

type TemplateStyles =
  | typeof modernStyles
  | typeof classicStyles
  | typeof proStyles;

interface PdfResumeDocumentProps {
  content: ResumeContent;
  title?: string;
  templateSlug?: string;
}

/** First visible body section (after optional header) — drives sectionTitleFirst vs sectionTitle */
function firstSectionKey(content: ResumeContent, skipSections: string[]): string | null {
  const { summary, work_experience, education, projects, certifications, skills } = content;
  if (summary?.trim()) return "summary";
  if (work_experience.length) return "experience";
  if (education.length) return "education";
  if (projects.length) return "projects";
  if (certifications.length) return "certifications";
  if (skills.length && !skipSections.includes("skills")) return "skills";
  return null;
}

function PdfContent({
  content,
  styles,
  showHeader = true,
  skipSections = [],
  useProAccentItems = false,
  classicMainColumn = false,
}: {
  content: ResumeContent;
  styles: TemplateStyles;
  showHeader?: boolean;
  skipSections?: string[];
  useProAccentItems?: boolean;
  classicMainColumn?: boolean;
}) {
  const { personal_info, summary, work_experience, education, skills, certifications, projects } =
    content;

  const first = firstSectionKey(content, skipSections);
  const titleStyle = (section: string) =>
    first === section ? styles.sectionTitleFirst : styles.sectionTitle;

  const expWrapper = (i: number, children: ReactNode) => {
    if (useProAccentItems) {
      return (
        <View key={i} style={proStyles.itemAccent}>
          {children}
        </View>
      );
    }
    return (
      <View key={i} style={{ marginBottom: 6 }}>
        {children}
      </View>
    );
  };

  const eduWrapper = (i: number, children: ReactNode) => {
    if (useProAccentItems) {
      return (
        <View key={i} style={proStyles.itemAccent}>
          {children}
        </View>
      );
    }
    return (
      <View key={i} style={{ marginBottom: 4 }}>
        {children}
      </View>
    );
  };

  /* Fragment (not one giant wrapping View) so siblings split across pages reliably in @react-pdf */
  return (
    <>
      {showHeader && (
        <View style={styles.header} wrap={false}>
          <Text style={styles.name}>{personal_info.full_name || "Your Name"}</Text>
          <Text style={styles.contact}>
            {[personal_info.email, personal_info.phone, personal_info.location].filter(Boolean).join("  •  ")}
          </Text>
          {(personal_info.linkedin || personal_info.website || (personal_info as { github?: string }).github) && (
            <Text style={styles.contact}>
              {[personal_info.linkedin, personal_info.website, (personal_info as { github?: string }).github].filter(Boolean).join("  •  ")}
            </Text>
          )}
        </View>
      )}
      {summary ? (
        <View>
          <Text style={titleStyle("summary")} minPresenceAhead={PDF_SECTION_TITLE_MIN_PRESENCE}>
            Summary
          </Text>
          <Text style={styles.body} orphans={2} widows={2}>
            {summary}
          </Text>
        </View>
      ) : null}
      {work_experience.length > 0 ? (
        <View>
          <Text style={titleStyle("experience")} minPresenceAhead={PDF_SECTION_TITLE_MIN_PRESENCE}>
            Experience
          </Text>
          {work_experience.map((exp, i) =>
            expWrapper(
              i,
              <View>
                <View style={styles.row} wrap={false}>
                  <Text style={styles.jobTitle}>{exp.role}</Text>
                  <Text style={styles.date}>
                    {exp.start_date} – {exp.current ? "Present" : exp.end_date}
                  </Text>
                </View>
                <Text style={styles.body}>
                  {exp.company}
                  {exp.location ? ` · ${exp.location}` : ""}
                </Text>
                {exp.description ? (
                  <Text style={[styles.body, { marginTop: 2 }]} orphans={2} widows={2}>
                    {exp.description}
                  </Text>
                ) : null}
              </View>
            )
          )}
        </View>
      ) : null}
      {education.length > 0 ? (
        <View>
          <Text style={titleStyle("education")} minPresenceAhead={PDF_SECTION_TITLE_MIN_PRESENCE}>
            Education
          </Text>
          {education.map((edu, i) =>
            eduWrapper(
              i,
              <View>
                <Text style={styles.jobTitle}>
                  {classicMainColumn ? `${edu.degree}, ${edu.field}` : `${edu.degree} in ${edu.field}`}
                </Text>
                <Text style={styles.body}>
                  {edu.institution} · {edu.start_date} – {edu.end_date}
                </Text>
              </View>
            )
          )}
        </View>
      ) : null}
      {projects.length > 0 ? (
        <View>
          <Text style={titleStyle("projects")} minPresenceAhead={PDF_SECTION_TITLE_MIN_PRESENCE}>
            Projects
          </Text>
          {projects.map((proj, i) => (
            <View key={i} style={{ marginBottom: 4 }}>
              <Text style={styles.jobTitle}>{proj.name}</Text>
              {proj.description ? (
                <Text style={styles.body} orphans={2} widows={2}>
                  {proj.description}
                </Text>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}
      {certifications.length > 0 ? (
        <View>
          <Text style={titleStyle("certifications")} minPresenceAhead={PDF_SECTION_TITLE_MIN_PRESENCE}>
            Certifications
          </Text>
          <Text style={styles.body} orphans={2} widows={2}>
            {certifications.join(", ")}
          </Text>
        </View>
      ) : null}
      {skills.length > 0 && !skipSections.includes("skills") ? (
        <View>
          <Text style={titleStyle("skills")} minPresenceAhead={PDF_SECTION_TITLE_MIN_PRESENCE}>
            Skills
          </Text>
          <Text style={styles.body} orphans={2} widows={2}>
            {skills.join(" · ")}
          </Text>
        </View>
      ) : null}
    </>
  );
}

export function PdfResumeDocument({ content, title, templateSlug = "modern" }: PdfResumeDocumentProps) {
  const { personal_info, skills } = content;

  if (templateSlug === "classic") {
    return (
      <Document title={title || "Resume"}>
        <Page size="A4" wrap style={classicStyles.page}>
          <View style={classicFixedSidebar} fixed>
            <View style={classicStyles.header} wrap={false}>
              <Text style={classicStyles.name}>{personal_info.full_name || "Your Name"}</Text>
              <Text style={classicStyles.contact}>
                {[personal_info.email, personal_info.phone, personal_info.location].filter(Boolean).join("  •  ")}
              </Text>
              {(personal_info.linkedin || personal_info.website || (personal_info as { github?: string }).github) && (
                <Text style={classicStyles.contact}>
                  {[personal_info.linkedin, personal_info.website, (personal_info as { github?: string }).github].filter(Boolean).join("  •  ")}
                </Text>
              )}
            </View>
            {skills.length > 0 && (
              <View>
                <Text style={classicStyles.sidebarSectionTitle}>Skills</Text>
                {skills.map((s, i) => (
                  <Text key={i} style={classicStyles.skillLine}>
                    {s}
                  </Text>
                ))}
              </View>
            )}
          </View>
          <View style={classicStyles.classicMainFlow} wrap>
            <PdfContent
              content={content}
              styles={classicStyles}
              showHeader={false}
              skipSections={["skills"]}
              classicMainColumn
            />
          </View>
        </Page>
      </Document>
    );
  }

  if (templateSlug === "pro") {
    return (
      <Document title={title || "Resume"}>
        <Page size="A4" wrap style={proStyles.page}>
          <PdfContent content={content} styles={proStyles} useProAccentItems />
        </Page>
      </Document>
    );
  }

  return (
    <Document title={title || "Resume"}>
      <Page size="A4" wrap style={modernStyles.page}>
        <View style={modernFixedAccent} fixed />
        <View style={modernStyles.mainFlow} wrap>
          <PdfContent content={content} styles={modernStyles} />
        </View>
      </Page>
    </Document>
  );
}
