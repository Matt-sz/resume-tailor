import { createInitialAppState } from '../data/samples';
import type { AppState } from '../types/resume';

const STORAGE_KEY = 'resume_tailor_studio_v1';

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialAppState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (
      !parsed ||
      !Array.isArray(parsed.versions) ||
      parsed.versions.length === 0 ||
      !parsed.bank
    ) {
      return createInitialAppState();
    }
    const activeExists = parsed.versions.some((v) => v.id === parsed.activeVersionId);
    return {
      versions: parsed.versions,
      activeVersionId: activeExists ? parsed.activeVersionId! : parsed.versions[0].id,
      bank: {
        extra_skills: parsed.bank.extra_skills ?? {},
        bullet_variants: parsed.bank.bullet_variants ?? {},
        relevant_coursework: {
          completed: parsed.bank.relevant_coursework?.completed ?? [],
          in_progress: parsed.bank.relevant_coursework?.in_progress ?? [],
        },
        optional_projects: parsed.bank.optional_projects ?? [],
      },
    };
  } catch {
    return createInitialAppState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or privacy-mode restrictions gracefully
  }
}

export function exportJsonBackup(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function parseJsonBackup(raw: string): AppState {
  const parsed = JSON.parse(raw) as Partial<AppState>;
  if (!parsed || !Array.isArray(parsed.versions) || parsed.versions.length === 0 || !parsed.bank) {
    throw new Error('This JSON file is not a valid Resume Tailor Studio backup.');
  }
  return {
    versions: parsed.versions,
    activeVersionId: parsed.activeVersionId ?? parsed.versions[0].id,
    bank: {
      extra_skills: parsed.bank.extra_skills ?? {},
      bullet_variants: parsed.bank.bullet_variants ?? {},
      relevant_coursework: {
        completed: parsed.bank.relevant_coursework?.completed ?? [],
        in_progress: parsed.bank.relevant_coursework?.in_progress ?? [],
      },
      optional_projects: parsed.bank.optional_projects ?? [],
    },
  };
}
