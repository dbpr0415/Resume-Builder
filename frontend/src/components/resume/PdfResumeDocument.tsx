"use client";

import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import type { ResumeContent } from "@/lib/types";

const shared = StyleSheet.create({
  page: { padding: 40, fontFamily: "Helvetica", fontSize: 10 },
  name: { fontSize: 18, fontWeight: "bold", marginBottom: 4 },
  contact: { fontSize: 9, color: "#4b5563", marginBottom: 2 },
  sectionTitle: { fontSize: 9, fontWeight: "bold", marginTop: 10, marginBottom: 4, color: "#6b7280", textTransform: "uppercase" },
  body: { fontSize: 10, color: "#374151", lineHeight: 1.4 },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 2 },
  jobTitle: { fontWeight: "bold" },
  date: { fontSize: 9, color: "#6b7280" },
});

// Modern: single column, blue accent
const modernStyles = StyleSheet.create({
  ...shared,
  header: { marginBottom: 12, borderBottomWidth: 2, borderBottomColor: "#2563eb", paddingBottom: 8 },
});

// Classic: two-column layout
const classicStyles = StyleSheet.create({
  ...shared,
  leftCol: { width: "35%", paddingRight: 16, borderRightWidth: 1, borderRightColor: "#e5e7eb" },
  rightCol: { width: "65%", paddingLeft: 16 },
  header: { marginBottom: 8, borderBottomWidth: 0, borderBottomColor: "transparent", paddingBottom: 6 },
});

// Pro: single column, premium accent
const proStyles = StyleSheet.create({
  ...shared,
  header: { marginBottom: 12, borderBottomWidth: 2, borderBottomColor: "#1f2937", paddingBottom: 8 },
  sectionTitle: { fontSize: 9, fontWeight: "bold", marginTop: 10, marginBottom: 4, color: "#1f2937", textTransform: "uppercase" },
});

interface PdfResumeDocumentProps {
  content: ResumeContent;
  title?: string;
  templateSlug?: string;
}

function PdfContent({
  content,
  styles,
  showHeader = true,
  skipSections = [],
}: {
  content: ResumeContent;
  styles: typeof modernStyles;
  showHeader?: boolean;
  skipSections?: string[];
}) {
  const { personal_info, summary, work_experience, education, skills, certifications, projects } = content;
  return (
    <>
      {showHeader && (
        <View style={styles.header}>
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
          <Text style={styles.sectionTitle}>Summary</Text>
          <Text style={styles.body}>{summary}</Text>
        </View>
      ) : null}
      {work_experience.length > 0 ? (
        <View>
          <Text style={styles.sectionTitle}>Experience</Text>
          {work_experience.map((exp, i) => (
            <View key={i} style={{ marginBottom: 6 }}>
              <View style={styles.row}>
                <Text style={styles.jobTitle}>{exp.role}</Text>
                <Text style={styles.date}>{exp.start_date} – {exp.current ? "Present" : exp.end_date}</Text>
              </View>
              <Text style={styles.body}>{exp.company}{exp.location ? ` · ${exp.location}` : ""}</Text>
              {exp.description ? <Text style={[styles.body, { marginTop: 2 }]}>{exp.description}</Text> : null}
            </View>
          ))}
        </View>
      ) : null}
      {education.length > 0 ? (
        <View>
          <Text style={styles.sectionTitle}>Education</Text>
          {education.map((edu, i) => (
            <View key={i} style={{ marginBottom: 4 }}>
              <Text style={styles.jobTitle}>{edu.degree} in {edu.field}</Text>
              <Text style={styles.body}>{edu.institution} · {edu.start_date} – {edu.end_date}</Text>
            </View>
          ))}
        </View>
      ) : null}
      {projects.length > 0 ? (
        <View>
          <Text style={styles.sectionTitle}>Projects</Text>
          {projects.map((proj, i) => (
            <View key={i} style={{ marginBottom: 4 }}>
              <Text style={styles.jobTitle}>{proj.name}</Text>
              {proj.description ? <Text style={styles.body}>{proj.description}</Text> : null}
            </View>
          ))}
        </View>
      ) : null}
      {certifications.length > 0 ? (
        <View>
          <Text style={styles.sectionTitle}>Certifications</Text>
          <Text style={styles.body}>{certifications.join(", ")}</Text>
        </View>
      ) : null}
      {skills.length > 0 && !skipSections.includes("skills") ? (
        <View>
          <Text style={styles.sectionTitle}>Skills</Text>
          <Text style={styles.body}>{skills.join(" · ")}</Text>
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
        <Page size="A4" style={classicStyles.page}>
          <View style={{ flexDirection: "row" }}>
            <View style={classicStyles.leftCol}>
              <View style={classicStyles.header}>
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
                  <Text style={classicStyles.sectionTitle}>Skills</Text>
                  <Text style={classicStyles.body}>{skills.join(" · ")}</Text>
                </View>
              )}
            </View>
            <View style={classicStyles.rightCol}>
              <PdfContent content={content} styles={classicStyles} showHeader={false} skipSections={["skills"]} />
            </View>
          </View>
        </Page>
      </Document>
    );
  }

  if (templateSlug === "pro") {
    return (
      <Document title={title || "Resume"}>
        <Page size="A4" style={proStyles.page}>
          <PdfContent content={content} styles={proStyles} />
        </Page>
      </Document>
    );
  }

  // Modern (default)
  return (
    <Document title={title || "Resume"}>
      <Page size="A4" style={modernStyles.page}>
        <PdfContent content={content} styles={modernStyles} />
      </Page>
    </Document>
  );
}
