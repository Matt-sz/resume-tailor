# Resume Tailor

A **beginner-friendly resume builder and AI tailoring studio** — designed for anyone, in any field, with zero complicated setup.

**[Open the Live Resume Studio →](https://matt-sz.github.io/resume-tailor/)**  
*No accounts, no installs, no servers. Your resume stays 100% private in your browser.*

---

## Choose Your Easy Workflow

### Path 1: Zero Setup (Browser Only)
Best if you don't want to install anything or touch Git/code.

1. Open the **[live Resume Studio](https://matt-sz.github.io/resume-tailor/)**.
2. Fill in your details using the visual **Editor** — *or* open the **AI Tailor → Quick Onboarding** tab, copy the 1-click prompt into ChatGPT / Gemini / Claude with your old resume, and paste the result right back in.
3. Keep extra skills, alternate bullet angles, coursework, and spare projects inside the **Tailoring Bank** so your main resume stays crisp and focused.
4. For any job posting, switch to **AI Tailor → Tailor for a Job**, paste the job description, copy the generated prompt into your favorite AI chat, and paste the tailored YAML back to create a brand-new saved version.
5. Watch the **1-Page Fit Meter** turn green, then click **Download 1-Page PDF** (*Save as PDF*, uncheck *Headers and footers*).

---

### Path 2: AI Coding Assistant (Antigravity, Cursor, or Claude Code)
Best if you apply to lots of roles and want your AI assistant to save tailored versions and compile pixel-perfect PDFs automatically.

1. Click **Use this template** at the top of this GitHub page to create your own copy (tip: make your copy **Private**).
2. Open your folder in **Antigravity**, **Cursor**, or **Claude Code** — the built-in rules (`GEMINI.md`, `CLAUDE.md`, `AGENTS.md`, and `.cursor/rules/resume-tailor.mdc`) load automatically.
3. **First-time setup:** Drop in your current resume (or export `master.yaml` from the browser app) and say:
   > *"Set up my `master.yaml` using `master.example.yaml` as the template."*
4. **Tailor for any job:** Paste a job description and say:
   > *"Tailor my resume for [Company] – [Role]: [paste job description]"*
5. If [Typst](https://typst.app/) is installed (`brew install typst` / `winget install Typst.Typst`), the assistant compiles a crisp 1-page PDF to `out/<company>_<role>.pdf`. If not, just drag `out/<company>_<role>.yaml` into the **[browser Resume Studio](https://matt-sz.github.io/resume-tailor/)** and click **Download 1-Page PDF**!

---

## Privacy & Safety

- **Browser app:** Everything is saved locally in your browser's `localStorage`. Nothing is uploaded to any server or third party. Use **Export YAML** anytime to back up your `master.yaml`.
- **GitHub template:** `.gitignore` automatically ignores `master.yaml` and `out/` so your personal contact details and tailored resumes won't accidentally get pushed to GitHub.

---

## Repository Structure

| Path | What it's for |
| --- | --- |
| `web/` | The static browser-only Resume Studio (React + TypeScript + Vanilla CSS, deployed via GitHub Pages) |
| `template.typ` | Clean, single-column ATS-friendly Typst resume template |
| `master.example.yaml` | Fictional example showing every supported field (`basics`, `education`, `skills`, `experience`, `projects`, `tailoring_bank`) |
| `GEMINI.md` / `CLAUDE.md` / `AGENTS.md` | Generalized AI rules for onboarding and tailoring (works for any industry) |
| `.cursor/rules/resume-tailor.mdc` | Auto-loaded rule file for Cursor |

---

## Running the Web App Locally (Optional)

```bash
cd web
npm install
npm run dev
```

Or compile the example PDF directly with Typst:

```bash
typst compile template.typ out/example.pdf --input data=master.example.yaml
```

## License

MIT License — share, fork, and customize freely.
