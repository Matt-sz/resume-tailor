export interface ResumeBasics {
  name: string;
  location?: string;
  phone?: string;
  email?: string;
  linkedin_label?: string;
  linkedin_url?: string;
  github_label?: string;
  github_url?: string;
  website_label?: string;
  website_url?: string;
}

export interface SectionTitles {
  education: string;
  skills: string;
  experience: string;
  projects: string;
}

export interface LayoutSettings {
  font_size_pt: number;
  margin_x_in: number;
  margin_y_in: number;
}

export interface EducationItem {
  school: string;
  degree: string;
  date: string;
  location?: string;
  gpa?: string;
  bullets: string[];
}

export interface SkillCategory {
  category: string;
  items: string[];
}

export interface Subproject {
  name: string;
  bullets: string[];
}

export interface ExperienceItem {
  org: string;
  role: string;
  date: string;
  location?: string;
  subprojects?: Subproject[];
  bullets?: string[];
}

export interface ProjectItem {
  name: string;
  tech?: string;
  date?: string;
  bullets: string[];
}

export interface CourseworkBank {
  completed: string[];
  in_progress: string[];
}

export interface TailoringBank {
  extra_skills: Record<string, string[]>;
  bullet_variants: Record<string, Record<string, string[]>>;
  relevant_coursework: CourseworkBank;
  optional_projects: ProjectItem[];
}

export interface ResumeDocument {
  basics: ResumeBasics;
  section_titles: SectionTitles;
  layout: LayoutSettings;
  education: EducationItem[];
  skills: SkillCategory[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
}

export interface SavedVersion {
  id: string;
  label: string;
  company?: string;
  role?: string;
  updatedAt: string;
  doc: ResumeDocument;
}

export interface AppState {
  versions: SavedVersion[];
  activeVersionId: string;
  bank: TailoringBank;
}

export type WorkspaceMode = 'editor' | 'bank' | 'ai';
export type EditorTab = 'basics' | 'education' | 'skills' | 'experience' | 'projects' | 'layout';
