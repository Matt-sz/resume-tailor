import { dump, load } from 'js-yaml';
import { DEFAULT_LAYOUT, DEFAULT_SECTION_TITLES } from '../data/samples';
import type {
  EducationItem,
  ExperienceItem,
  LayoutSettings,
  ProjectItem,
  ResumeDocument,
  SectionTitles,
  SkillCategory,
  Subproject,
  TailoringBank,
} from '../types/resume';

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function asString(val: unknown, fallback = ''): string {
  if (typeof val === 'string') return val;
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  return fallback;
}

function asNumber(val: unknown, fallback: number): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const parsed = Number.parseFloat(val);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function asStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.map((item) => asString(item).trim()).filter(Boolean);
}

function stripCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/^```(?:ya?ml)?\s*\r?\n([\s\S]*?)\r?\n```$/i);
  if (match) return match[1].trim();
  return trimmed;
}

function cleanBasics(basics: ResumeDocument['basics']): Record<string, string> {
  const out: Record<string, string> = {
    name: basics.name || '',
  };
  const optionalKeys: Array<keyof ResumeDocument['basics']> = [
    'location',
    'phone',
    'email',
    'linkedin_label',
    'linkedin_url',
    'github_label',
    'github_url',
    'website_label',
    'website_url',
  ];
  for (const key of optionalKeys) {
    const val = basics[key];
    if (val && val.trim() !== '') {
      out[key] = val;
    }
  }
  return out;
}

function cleanDocForYaml(doc: ResumeDocument): Record<string, unknown> {
  return {
    basics: cleanBasics(doc.basics),
    section_titles: {
      education: doc.section_titles.education || DEFAULT_SECTION_TITLES.education,
      skills: doc.section_titles.skills || DEFAULT_SECTION_TITLES.skills,
      experience: doc.section_titles.experience || DEFAULT_SECTION_TITLES.experience,
      projects: doc.section_titles.projects || DEFAULT_SECTION_TITLES.projects,
    },
    layout: {
      font_size_pt: Number(doc.layout.font_size_pt.toFixed(2)),
      margin_x_in: Number(doc.layout.margin_x_in.toFixed(2)),
      margin_y_in: Number(doc.layout.margin_y_in.toFixed(2)),
    },
    education: doc.education.map((edu) => ({
      school: edu.school,
      degree: edu.degree,
      date: edu.date,
      ...(edu.location ? { location: edu.location } : {}),
      ...(edu.gpa ? { gpa: edu.gpa } : {}),
      bullets: edu.bullets.filter((b) => b.trim() !== ''),
    })),
    skills: doc.skills
      .map((s) => ({
        category: s.category,
        items: s.items.filter((i) => i.trim() !== ''),
      }))
      .filter((s) => s.items.length > 0),
    experience: doc.experience.map((exp) => {
      const cleaned: Record<string, unknown> = {
        org: exp.org,
        role: exp.role,
        date: exp.date,
        ...(exp.location ? { location: exp.location } : {}),
      };
      const subprojects = (exp.subprojects ?? [])
        .map((sub) => ({
          name: sub.name,
          bullets: sub.bullets.filter((b) => b.trim() !== ''),
        }))
        .filter((sub) => sub.name.trim() !== '' || sub.bullets.length > 0);
      if (subprojects.length > 0) {
        cleaned.subprojects = subprojects;
      }
      const bullets = (exp.bullets ?? []).filter((b) => b.trim() !== '');
      if (bullets.length > 0) {
        cleaned.bullets = bullets;
      }
      return cleaned;
    }),
    projects: doc.projects.map((proj) => ({
      name: proj.name,
      ...(proj.tech ? { tech: proj.tech } : {}),
      ...(proj.date ? { date: proj.date } : {}),
      bullets: proj.bullets.filter((b) => b.trim() !== ''),
    })),
  };
}

export function exportTailoredYaml(doc: ResumeDocument): string {
  const header = [
    '# Tailored Resume YAML — ready for template.typ or Resume Tailor Studio',
    '# Compile: typst compile template.typ out/resume.pdf --input data=this_file.yaml',
    '',
  ].join('\n');
  return (
    header +
    dump(cleanDocForYaml(doc), {
      lineWidth: 120,
      noRefs: true,
    })
  );
}

export function exportMasterYaml(doc: ResumeDocument, bank: TailoringBank): string {
  const header = [
    '# Master Resume YAML (includes tailoring_bank — keep private, do not commit)',
    '# Drop into Resume Tailor Studio or use with Antigravity / Cursor / Claude Code.',
    '',
  ].join('\n');
  const payload = {
    ...cleanDocForYaml(doc),
    tailoring_bank: {
      extra_skills: bank.extra_skills,
      bullet_variants: bank.bullet_variants,
      relevant_coursework: {
        completed: bank.relevant_coursework.completed,
        in_progress: bank.relevant_coursework.in_progress,
      },
      optional_projects: bank.optional_projects.map((p) => ({
        name: p.name,
        ...(p.tech ? { tech: p.tech } : {}),
        ...(p.date ? { date: p.date } : {}),
        bullets: p.bullets.filter((b) => b.trim() !== ''),
      })),
    },
  };
  return (
    header +
    dump(payload, {
      lineWidth: 120,
      noRefs: true,
    })
  );
}

export interface ParsedResumeYaml {
  doc: Partial<ResumeDocument>;
  bank?: Partial<TailoringBank>;
  hasTailoringBank: boolean;
}

function parseProjectItem(raw: unknown): ProjectItem | null {
  if (!isRecord(raw)) return null;
  return {
    name: asString(raw.name),
    tech: asString(raw.tech),
    date: asString(raw.date),
    bullets: asStringArray(raw.bullets),
  };
}

export function parseResumeYaml(rawYaml: string): ParsedResumeYaml {
  const cleaned = stripCodeFences(rawYaml);
  if (!cleaned) {
    throw new Error('The YAML input is empty.');
  }

  let parsed: unknown;
  try {
    parsed = load(cleaned);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Syntax error in YAML.';
    throw new Error(`Invalid YAML: ${message}`);
  }

  if (!isRecord(parsed)) {
    throw new Error('Expected a YAML object with fields like basics, education, skills, and experience.');
  }

  const doc: Partial<ResumeDocument> = {};

  if (isRecord(parsed.basics)) {
    const b = parsed.basics;
    doc.basics = {
      name: asString(b.name),
      location: asString(b.location),
      phone: asString(b.phone),
      email: asString(b.email),
      linkedin_label: asString(b.linkedin_label),
      linkedin_url: asString(b.linkedin_url),
      github_label: asString(b.github_label),
      github_url: asString(b.github_url),
      website_label: asString(b.website_label),
      website_url: asString(b.website_url),
    };
  }

  if (isRecord(parsed.section_titles)) {
    const t = parsed.section_titles;
    const titles: SectionTitles = {
      education: asString(t.education, DEFAULT_SECTION_TITLES.education),
      skills: asString(t.skills, DEFAULT_SECTION_TITLES.skills),
      experience: asString(t.experience, DEFAULT_SECTION_TITLES.experience),
      projects: asString(t.projects, DEFAULT_SECTION_TITLES.projects),
    };
    doc.section_titles = titles;
  }

  if (isRecord(parsed.layout)) {
    const l = parsed.layout;
    const layout: LayoutSettings = {
      font_size_pt: Math.min(13, Math.max(8, asNumber(l.font_size_pt, DEFAULT_LAYOUT.font_size_pt))),
      margin_x_in: Math.min(1.2, Math.max(0.25, asNumber(l.margin_x_in, DEFAULT_LAYOUT.margin_x_in))),
      margin_y_in: Math.min(1.2, Math.max(0.25, asNumber(l.margin_y_in, DEFAULT_LAYOUT.margin_y_in))),
    };
    doc.layout = layout;
  }

  if (Array.isArray(parsed.education)) {
    doc.education = parsed.education
      .filter(isRecord)
      .map((edu): EducationItem => ({
        school: asString(edu.school),
        degree: asString(edu.degree),
        date: asString(edu.date),
        location: asString(edu.location),
        gpa: asString(edu.gpa),
        bullets: asStringArray(edu.bullets),
      }));
  }

  if (Array.isArray(parsed.skills)) {
    doc.skills = parsed.skills
      .filter(isRecord)
      .map((s): SkillCategory => ({
        category: asString(s.category),
        items: asStringArray(s.items),
      }));
  }

  if (Array.isArray(parsed.experience)) {
    doc.experience = parsed.experience
      .filter(isRecord)
      .map((exp): ExperienceItem => ({
        org: asString(exp.org),
        role: asString(exp.role),
        date: asString(exp.date),
        location: asString(exp.location),
        subprojects: Array.isArray(exp.subprojects)
          ? exp.subprojects
              .filter(isRecord)
              .map((sub): Subproject => ({
                name: asString(sub.name),
                bullets: asStringArray(sub.bullets),
              }))
          : [],
        bullets: asStringArray(exp.bullets),
      }));
  }

  if (Array.isArray(parsed.projects)) {
    doc.projects = parsed.projects
      .map(parseProjectItem)
      .filter((p): p is ProjectItem => p !== null);
  }

  let hasTailoringBank = false;
  let bank: Partial<TailoringBank> | undefined;

  if (isRecord(parsed.tailoring_bank)) {
    hasTailoringBank = true;
    const rawBank = parsed.tailoring_bank;
    bank = {};

    if (isRecord(rawBank.extra_skills)) {
      const extra: Record<string, string[]> = {};
      for (const [k, v] of Object.entries(rawBank.extra_skills)) {
        extra[k] = asStringArray(v);
      }
      bank.extra_skills = extra;
    }

    if (isRecord(rawBank.bullet_variants)) {
      const variants: Record<string, Record<string, string[]>> = {};
      for (const [projectKey, group] of Object.entries(rawBank.bullet_variants)) {
        if (!isRecord(group)) continue;
        variants[projectKey] = {};
        for (const [focusKey, list] of Object.entries(group)) {
          variants[projectKey][focusKey] = asStringArray(list);
        }
      }
      bank.bullet_variants = variants;
    }

    if (isRecord(rawBank.relevant_coursework)) {
      const cw = rawBank.relevant_coursework;
      const inProgress = asStringArray(cw.in_progress);
      // Also support legacy keys such as in_progress_spr_2027
      if (inProgress.length === 0) {
        for (const [k, v] of Object.entries(cw)) {
          if (k.startsWith('in_progress_')) {
            inProgress.push(...asStringArray(v));
          }
        }
      }
      bank.relevant_coursework = {
        completed: asStringArray(cw.completed),
        in_progress: inProgress,
      };
    }

    if (Array.isArray(rawBank.optional_projects)) {
      bank.optional_projects = rawBank.optional_projects
        .map(parseProjectItem)
        .filter((p): p is ProjectItem => p !== null);
    }
  }

  return { doc, bank, hasTailoringBank };
}

export function mergeTailoredIntoVersion(
  base: ResumeDocument,
  incoming: Partial<ResumeDocument>,
): ResumeDocument {
  return {
    basics: incoming.basics ? { ...base.basics, ...incoming.basics } : structuredClone(base.basics),
    section_titles: incoming.section_titles
      ? { ...base.section_titles, ...incoming.section_titles }
      : structuredClone(base.section_titles),
    layout: incoming.layout ? { ...base.layout, ...incoming.layout } : structuredClone(base.layout),
    education: incoming.education ?? structuredClone(base.education),
    skills: incoming.skills ?? structuredClone(base.skills),
    experience: incoming.experience ?? structuredClone(base.experience),
    projects: incoming.projects ?? structuredClone(base.projects),
  };
}

export function mergeNewSkillsIntoBank(
  bank: TailoringBank,
  skills: SkillCategory[],
): { nextBank: TailoringBank; addedCount: number } {
  const existingLower = new Set<string>();
  for (const items of Object.values(bank.extra_skills)) {
    for (const item of items) {
      existingLower.add(item.trim().toLowerCase());
    }
  }

  const nextExtra: Record<string, string[]> = {};
  for (const [k, v] of Object.entries(bank.extra_skills)) {
    nextExtra[k] = [...v];
  }

  let addedCount = 0;
  for (const cat of skills) {
    const key = cat.category.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'added_skills';
    for (const item of cat.items) {
      const trimmed = item.trim();
      if (!trimmed || existingLower.has(trimmed.toLowerCase())) continue;
      if (!nextExtra[key]) nextExtra[key] = [];
      nextExtra[key].push(trimmed);
      existingLower.add(trimmed.toLowerCase());
      addedCount += 1;
    }
  }

  return {
    nextBank: {
      ...bank,
      extra_skills: nextExtra,
    },
    addedCount,
  };
}

export function downloadTextFile(filename: string, content: string, mimeType = 'application/x-yaml'): void {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}
