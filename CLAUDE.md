# Claude Code Instructions

Follow the complete onboarding and resume-tailoring workflow documented in [`GEMINI.md`](./GEMINI.md).

Key rules:
1. Keep personal data strictly in `master.yaml` (gitignored) and tailored outputs in `out/<company>_<role>.yaml`.
2. Omit `tailoring_bank` from `out/*.yaml`.
3. Cast a wide net for skills: front-load exact job-description keywords, pair acronyms with spelled-out phrases (e.g., `Application Programming Interface (API)`), and keep foundational skills for the user's field.
4. Only add missing job-description skills if they are logically implied by existing experience, coursework, or tools in `master.yaml`.
5. Never invent metrics, employers, dates, or experiences. Keep bullets concise (under ~200 characters).
6. Compile with `typst compile template.typ out/<company>_<role>.pdf --input data=out/<company>_<role>.yaml` when `typst` is available and verify strictly 1 page; otherwise guide the user to drop the YAML into the browser Resume Studio app to save a 1-page PDF.
