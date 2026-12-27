# Agent Instructions

Follow the complete onboarding and resume-tailoring workflow documented in [`GEMINI.md`](./GEMINI.md).

Quick summary:
- Use `master.example.yaml` as the schema reference and store personal data only in `master.yaml` (gitignored).
- Output tailored resumes to `out/<company>_<role>.yaml` (omitting `tailoring_bank`).
- Never fabricate metrics, tools, dates, or experiences.
- Pair important acronyms with their spelled-out terms for Applicant Tracking System (ATS) compatibility.
- Keep every resume strictly 1 page. If `typst` is installed, compile with:
  `typst compile template.typ out/<company>_<role>.pdf --input data=out/<company>_<role>.yaml`
  Otherwise tell the user to import `out/<company>_<role>.yaml` into the browser-only Resume Studio web app to export their PDF.
