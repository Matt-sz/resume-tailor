import type { ResumeDocument, TailoringBank } from '../types/resume';
import { exportMasterYaml } from './yaml';

export interface TailorPromptInput {
  company: string;
  role: string;
  jobDescription: string;
}

export function buildTailoringPrompt(
  doc: ResumeDocument,
  bank: TailoringBank,
  input: TailorPromptInput,
): string {
  const target = [input.company.trim(), input.role.trim()].filter(Boolean).join(' — ') || 'the target role';
  const masterYaml = exportMasterYaml(doc, bank).trim();
  const jd = input.jobDescription.trim() || '[PASTE THE FULL JOB DESCRIPTION HERE]';

  return `You are an expert ATS-aware resume editor. Tailor my resume for **${target}**.

### Strict Rules
1. Use ONLY my \`master.yaml\` below as the strict source of truth. NEVER invent metrics, employers, dates, degrees, or unrelated skills.
2. Output a single valid YAML block containing ONLY these keys: \`basics\`, \`section_titles\`, \`layout\`, \`education\`, \`skills\`, \`experience\`, and \`projects\`. Do NOT include \`tailoring_bank\`.
3. Select the best-fit bullets from \`experience\` and \`tailoring_bank.bullet_variants\`, and pick the most relevant courses from \`tailoring_bank.relevant_coursework\` for the \`Relevant Coursework\` bullet under \`education\`.
4. Build \`skills\` from \`tailoring_bank.extra_skills\` casting a wide net: front-load exact keywords from the job description, reorder categories by relevance, and keep broad foundational skills for my field. If the job description requests a missing skill that I would logically have based on my existing experience, coursework, or tools, include it in \`skills\` (do NOT add unsubstantiated skills).
5. **ATS Acronym & Phrasing Rule:** Pair common acronyms with their spelled-out phrase (e.g., \`Application Programming Interface (API)\`, \`Finite Element Analysis (FEA)\`, \`Printed Circuit Board (PCB)\`) in \`skills\` or on first mention in \`experience\`. Mirror exact job description phrases naturally.
6. Reorder \`subprojects\` and \`projects\` (pulling from \`tailoring_bank.optional_projects\` if stronger) by relevance to the role.
7. Keep every bullet concise (under ~200 characters) so the final resume fits strictly on **1 US-Letter page**.
8. Return ONLY the YAML inside a single \`\`\`yaml ... \`\`\` code fence so I can paste it straight back into Resume Tailor Studio. After the fence, list 3–5 concise bullets summarizing what you changed and any new logically-implied skills added.

### Target Job Description
${jd}

### My master.yaml
\`\`\`yaml
${masterYaml}
\`\`\``;
}

export function buildOnboardingPrompt(): string {
  return `Convert my existing resume (and optional academic transcript) below into a clean \`master.yaml\` file for Resume Tailor Studio.

### Rules
1. Output ONLY a single \`\`\`yaml ... \`\`\` code block matching the exact schema below.
2. NEVER invent metrics, employers, dates, degrees, or skills that are not in my resume/transcript.
3. Put my strongest default resume content under \`basics\`, \`section_titles\`, \`layout\`, \`education\`, \`skills\`, \`experience\`, and \`projects\`.
4. Populate \`tailoring_bank\` with:
   - \`extra_skills\`: all skills grouped by category (including foundational skills and logical acronym + full-phrase pairs).
   - \`bullet_variants\`: alternate bullet angles for my main roles/projects (no invented facts).
   - \`relevant_coursework\`: \`completed\` and \`in_progress\` lists (leave empty \`[]\` if not applicable).
   - \`optional_projects\`: any extra projects that didn't fit on 1 page.
5. Keep every bullet concise (under ~200 characters) and use quotes around strings containing colons or special characters.

### Required Schema
\`\`\`yaml
basics:
  name: ""
  location: ""
  phone: ""
  email: ""
  linkedin_label: ""
  linkedin_url: ""
  github_label: ""
  github_url: ""
  website_label: ""
  website_url: ""
section_titles:
  education: "Education"
  skills: "Skills"
  experience: "Experience"
  projects: "Projects"
layout:
  font_size_pt: 10.2
  margin_x_in: 0.55
  margin_y_in: 0.45
education:
  - school: ""
    degree: ""
    date: ""
    location: ""
    gpa: ""
    bullets: []
skills:
  - category: ""
    items: []
experience:
  - org: ""
    role: ""
    date: ""
    location: ""
    subprojects: []
    bullets: []
projects: []
tailoring_bank:
  extra_skills: {}
  bullet_variants: {}
  relevant_coursework:
    completed: []
    in_progress: []
  optional_projects: []
\`\`\`

### My Existing Resume / Transcript
[PASTE YOUR CURRENT RESUME AND/OR TRANSCRIPT HERE]`;
}
