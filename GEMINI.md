# Resume Tailor — AI Assistant Workflow

This repository supports **any field** (engineering, software, business, healthcare, design, research, etc.) and keeps your personal resume private (`master.yaml` and `out/` are gitignored).

---

## 1. First-Time Setup (Onboarding)

When the user provides an existing resume (PDF, DOCX, or pasted text) and/or academic transcript and asks to set up their profile:
1. Read `master.example.yaml` to follow the exact schema.
2. Create `master.yaml` (never commit it) with the user's real details:
   - `basics` (name, location, phone, email, LinkedIn/GitHub/website links — leave unused fields empty `""`).
   - `section_titles` (tailored to their field, e.g., `"Engineering Experience"`, `"Work Experience"`, `"Relevant Experience"`).
   - `layout` (defaults: `font_size_pt: 10.2`, `margin_x_in: 0.55`, `margin_y_in: 0.45`).
   - `education`, `skills`, `experience` (use `subprojects` for multi-project roles, flat `bullets` otherwise), and optional `projects`.
3. Populate `tailoring_bank` thoroughly:
   - `extra_skills`: grouped by category (e.g., `technical`, `tools`, `domain`, `soft_skills` or field-specific categories).
   - `bullet_variants`: alternate phrasings highlighting different angles of the user's real work.
   - `relevant_coursework`: `completed` and `in_progress` lists (if applicable / provided).
   - `optional_projects`: extra coursework, volunteer, or personal projects that can be rotated in.
4. NEVER fabricate numbers, employers, dates, degrees, or unsubstantiated skills. Ask the user to review `master.yaml` (especially any placeholders) before generating tailored resumes.

---

## 2. Resume Tailoring Workflow

When the user provides a job description (JD) and target company/role:
1. Read `master.yaml` as the strict source of truth.
2. Create `out/<company>_<role>.yaml` containing ONLY the schema fields read by `template.typ` (`basics`, optional `section_titles`, optional `layout`, `education`, `skills`, `experience`, and optional `projects`). Omit `tailoring_bank`.
3. Select the best-fit bullets from `experience` and `tailoring_bank.bullet_variants`, and pick the most relevant courses from `tailoring_bank.relevant_coursework` for a `Relevant Coursework` bullet under `education` (when appropriate). Build `skills` from `tailoring_bank.extra_skills` casting a wide net:
   - Front-load exact keywords from the JD.
   - Reorder skill categories by relevance.
   - Keep broad foundational skills for the user's field (e.g., core tools, programming languages, Excel/Office, domain basics) alongside role-specific keywords.
4. Check JD-requested skills against `master.yaml`. If a skill is missing from `tailoring_bank.extra_skills` but the user would logically have it based on existing experience, coursework, or tools in `master.yaml`, add it to both `out/<company>_<role>.yaml` (under `skills`) and `master.yaml` (under `tailoring_bank.extra_skills`). Do NOT add unrelated or unsubstantiated skills.
5. Lightly rephrase bullets to mirror JD terminology, keeping each bullet concise (under ~200 characters). NEVER invent metrics, tools, dates, or experiences not present in `master.yaml`.
6. **ATS Acronym & Phrasing Rule:** When a relevant term has a common acronym, include both the spelled-out phrase and acronym (e.g., `Application Programming Interface (API)`, `Search Engine Optimization (SEO)`, `Finite Element Analysis (FEA)`, `Printed Circuit Board (PCB)`, `Geometric Dimensioning & Tolerancing (GD&T)`) in `skills` or on first mention in `experience` so keyword filters match either form. Mirror exact JD phrases naturally in `experience` bullets.
7. Reorder `subprojects` and `projects` (pulling from `tailoring_bank.optional_projects` when stronger) by relevance to the JD.
8. **Compile & 1-Page Check:**
   - If `typst` is installed locally, run:
     ```bash
     typst compile template.typ out/<company>_<role>.pdf --input data=out/<company>_<role>.yaml
     ```
     Verify the output PDF is strictly **1 page**. If it overflows to 2 pages, tighten bullet phrasing or gently lower `layout.font_size_pt` (not below `9.2pt`) / margins, then recompile until it fits cleanly on 1 page.
   - If `typst` is NOT installed, skip compilation and instruct the user to open the browser Resume Studio web app and import/drop `out/<company>_<role>.yaml` to preview and export a clean 1-page PDF.
9. Summarize what you swapped, reordered, tightened, and any new skills added to both `out/<company>_<role>.yaml` and `master.yaml`.
