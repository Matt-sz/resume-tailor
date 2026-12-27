import { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  Sparkles,
  Terminal,
  Upload,
} from 'lucide-react';
import type { ResumeDocument, TailoringBank } from '../types/resume';
import { buildOnboardingPrompt, buildTailoringPrompt } from '../utils/prompts';

interface AiTailorPanelProps {
  doc: ResumeDocument;
  bank: TailoringBank;
  onApplyTailoredYaml: (
    rawYaml: string,
    meta: { company: string; role: string; syncNewSkills: boolean },
  ) => void;
  onApplyOnboardingYaml: (rawYaml: string) => void;
  onExportMasterYaml: () => void;
  onNotify: (msg: string, tone?: 'success' | 'error') => void;
}

type AiTab = 'tailor' | 'onboarding' | 'assistants';

export function AiTailorPanel({
  doc,
  bank,
  onApplyTailoredYaml,
  onApplyOnboardingYaml,
  onExportMasterYaml,
  onNotify,
}: AiTailorPanelProps) {
  const [tab, setTab] = useState<AiTab>('tailor');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [tailoredYaml, setTailoredYaml] = useState('');
  const [syncNewSkills, setSyncNewSkills] = useState(true);
  const [tailorError, setTailorError] = useState('');
  const [showPromptPreview, setShowPromptPreview] = useState(false);

  const [onboardingYaml, setOnboardingYaml] = useState('');
  const [onboardingError, setOnboardingError] = useState('');
  const [dropActive, setDropActive] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function copyText(id: string, text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onNotify(`Copied ${label} to clipboard`);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    } catch {
      onNotify('Clipboard blocked by browser — copy manually from the preview box.', 'error');
    }
  }

  function handleApplyTailor() {
    setTailorError('');
    try {
      onApplyTailoredYaml(tailoredYaml, {
        company,
        role,
        syncNewSkills,
      });
      setTailoredYaml('');
    } catch (err) {
      setTailorError(err instanceof Error ? err.message : 'Could not parse YAML.');
    }
  }

  function handleApplyOnboarding() {
    setOnboardingError('');
    try {
      onApplyOnboardingYaml(onboardingYaml);
      setOnboardingYaml('');
    } catch (err) {
      setOnboardingError(err instanceof Error ? err.message : 'Could not parse YAML.');
    }
  }

  function handleYamlFileDrop(e: React.DragEvent, target: 'tailor' | 'onboarding') {
    e.preventDefault();
    setDropActive(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    file
      .text()
      .then((content) => {
        if (target === 'tailor') {
          setTailoredYaml(content);
          setTailorError('');
        } else {
          setOnboardingYaml(content);
          setOnboardingError('');
        }
        onNotify(`Loaded ${file.name}`);
      })
      .catch(() => onNotify('Could not read dropped file.', 'error'));
  }

  const generatedTailorPrompt = buildTailoringPrompt(doc, bank, {
    company,
    role,
    jobDescription,
  });

  return (
    <div className="left-pane">
      <div className="pane-subnav" role="tablist" aria-label="AI workflow options">
        <button
          id="ai-subtab-tailor"
          type="button"
          role="tab"
          aria-selected={tab === 'tailor'}
          className={`subtab ${tab === 'tailor' ? 'subtab--active' : ''}`}
          onClick={() => setTab('tailor')}
        >
          Tailor for a Job
        </button>
        <button
          id="ai-subtab-onboarding"
          type="button"
          role="tab"
          aria-selected={tab === 'onboarding'}
          className={`subtab ${tab === 'onboarding' ? 'subtab--active' : ''}`}
          onClick={() => setTab('onboarding')}
        >
          Quick Onboarding
        </button>
        <button
          id="ai-subtab-assistants"
          type="button"
          role="tab"
          aria-selected={tab === 'assistants'}
          className={`subtab ${tab === 'assistants' ? 'subtab--active' : ''}`}
          onClick={() => setTab('assistants')}
        >
          Coding Assistants
        </button>
      </div>

      <div className="pane-scroll">
        {/* TAB 1: TAILOR FOR A JOB */}
        {tab === 'tailor' && (
          <div>
            <div className="panel-intro">
              <h2 className="panel-title">Tailor for Any Job Description</h2>
              <p className="panel-desc">
                Works free with any AI chat (ChatGPT, Gemini, Claude) or an AI coding assistant — no API key required.
              </p>
            </div>

            <div className="entry-block">
              <div className="step-row">
                <span className="step-badge-title">
                  <span className="step-num">1</span>
                  <span>Describe the role &amp; copy prompt</span>
                </span>
              </div>

              <div className="field-grid">
                <label className="field">
                  <span className="field-label">Company</span>
                  <input
                    id="tailor-company-input"
                    className="input"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Acme Corp"
                  />
                </label>
                <label className="field">
                  <span className="field-label">Role</span>
                  <input
                    id="tailor-role-input"
                    className="input"
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Hardware Intern"
                  />
                </label>
                <label className="field field-full">
                  <span className="field-label">Job Description</span>
                  <textarea
                    id="tailor-jd-input"
                    className="textarea"
                    rows={4}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the full job posting here…"
                  />
                </label>
              </div>

              <div className="row-between mt-12">
                <button
                  id="copy-tailor-prompt-btn"
                  type="button"
                  className="btn btn-primary"
                  onClick={() => copyText('tailor-prompt', generatedTailorPrompt, 'tailoring prompt')}
                >
                  {copiedId === 'tailor-prompt' ? <Check size={14} /> : <Copy size={14} />}
                  <span>
                    {copiedId === 'tailor-prompt' ? 'Copied Prompt!' : 'Copy Tailoring Prompt'}
                  </span>
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setShowPromptPreview((v) => !v)}
                >
                  <FileCode2 size={13} />
                  <span>{showPromptPreview ? 'Hide Prompt' : 'Preview Prompt'}</span>
                </button>
              </div>

              {showPromptPreview && (
                <textarea
                  className="textarea textarea-mono mt-8"
                  readOnly
                  value={generatedTailorPrompt}
                  rows={8}
                  aria-label="Generated tailoring prompt preview"
                />
              )}
            </div>

            <div className="entry-block mt-12">
              <div className="step-row">
                <span className="step-badge-title">
                  <span className="step-num">2</span>
                  <span>Paste or drop the returned YAML</span>
                </span>
              </div>

              {tailorError && (
                <div className="callout callout--error" role="alert">
                  <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{tailorError}</span>
                </div>
              )}

              <div
                className={`dropzone ${dropActive ? 'dropzone--active' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDropActive(true);
                }}
                onDragLeave={() => setDropActive(false)}
                onDrop={(e) => handleYamlFileDrop(e, 'tailor')}
              >
                <textarea
                  id="tailor-yaml-input"
                  className="textarea textarea-mono"
                  rows={7}
                  value={tailoredYaml}
                  onChange={(e) => {
                    setTailoredYaml(e.target.value);
                    if (tailorError) setTailorError('');
                  }}
                  placeholder="Paste the AI's ```yaml ... ``` reply (or drag an out/*.yaml file here)…"
                />
                <div
                  className="row-gap mt-8"
                  style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}
                >
                  <Upload size={12} />
                  <span>Code fences like ```yaml are stripped automatically.</span>
                </div>
              </div>

              <label
                className="check-item mt-12"
                style={{ display: 'flex', width: 'fit-content' }}
              >
                <input
                  type="checkbox"
                  checked={syncNewSkills}
                  onChange={(e) => setSyncNewSkills(e.target.checked)}
                />
                <span>Also save any newly added skills into my Tailoring Bank</span>
              </label>

              <button
                id="apply-tailored-yaml-btn"
                type="button"
                className="btn btn-soft mt-12"
                disabled={!tailoredYaml.trim()}
                onClick={handleApplyTailor}
              >
                <Sparkles size={14} />
                <span>Apply &amp; Create Tailored Version</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: QUICK ONBOARDING */}
        {tab === 'onboarding' && (
          <div>
            <div className="panel-intro">
              <h2 className="panel-title">Import an Existing Resume via AI</h2>
              <p className="panel-desc">
                Don&apos;t want to retype everything? Convert your old PDF/DOCX resume (and optional transcript) into a ready-to-edit <code>master.yaml</code> in under a minute.
              </p>
            </div>

            <div className="entry-block">
              <div className="step-row">
                <span className="step-badge-title">
                  <span className="step-num">1</span>
                  <span>Copy the onboarding prompt</span>
                </span>
              </div>
              <p className="panel-desc" style={{ marginBottom: 10 }}>
                Open ChatGPT, Gemini, or Claude, paste this prompt, and attach or paste your current resume text underneath.
              </p>
              <button
                id="copy-onboarding-prompt-btn"
                type="button"
                className="btn btn-primary"
                onClick={() => copyText('onboarding', buildOnboardingPrompt(), 'onboarding prompt')}
              >
                {copiedId === 'onboarding' ? <Check size={14} /> : <Copy size={14} />}
                <span>
                  {copiedId === 'onboarding' ? 'Copied Onboarding Prompt!' : 'Copy Onboarding Prompt'}
                </span>
              </button>
            </div>

            <div className="entry-block mt-12">
              <div className="step-row">
                <span className="step-badge-title">
                  <span className="step-num">2</span>
                  <span>Paste the generated master.yaml</span>
                </span>
              </div>

              {onboardingError && (
                <div className="callout callout--error" role="alert">
                  <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{onboardingError}</span>
                </div>
              )}

              <textarea
                id="onboarding-yaml-input"
                className="textarea textarea-mono"
                rows={9}
                value={onboardingYaml}
                onChange={(e) => {
                  setOnboardingYaml(e.target.value);
                  if (onboardingError) setOnboardingError('');
                }}
                placeholder="Paste the AI's ```yaml ... ``` master.yaml output here…"
              />

              <button
                id="apply-onboarding-yaml-btn"
                type="button"
                className="btn btn-soft mt-12"
                disabled={!onboardingYaml.trim()}
                onClick={handleApplyOnboarding}
              >
                <Sparkles size={14} />
                <span>Load into Studio &amp; Tailoring Bank</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: AI CODING ASSISTANTS */}
        {tab === 'assistants' && (
          <div>
            <div className="panel-intro">
              <h2 className="panel-title">Use with Antigravity, Cursor, or Claude Code</h2>
              <p className="panel-desc">
                The public template repository includes pre-configured rules (<code>GEMINI.md</code>, <code>CLAUDE.md</code>, <code>AGENTS.md</code>, and <code>.cursor/rules/</code>) so your AI coding tool automates tailoring end-to-end.
              </p>
            </div>

            <div className="entry-block">
              <div className="step-row">
                <span className="step-badge-title">
                  <span className="step-num">1</span>
                  <span>Download your master.yaml</span>
                </span>
              </div>
              <p className="panel-desc" style={{ marginBottom: 10 }}>
                Save your current profile and Tailoring Bank to place in the template folder. (<code>master.yaml</code> is gitignored so it stays private.)
              </p>
              <button
                type="button"
                className="btn btn-soft"
                onClick={onExportMasterYaml}
              >
                <Download size={14} />
                <span>Download master.yaml</span>
              </button>
            </div>

            <div className="entry-block mt-12">
              <div className="step-row">
                <span className="step-badge-title">
                  <span className="step-num">2</span>
                  <span>Copy the template &amp; ask your AI</span>
                </span>
              </div>
              <p className="panel-desc">
                Click <strong>Use this template</strong> on GitHub, open the folder in your AI tool, drop in <code>master.yaml</code>, and paste any job description:
              </p>
              <pre className="guide-code">
                Tailor my resume for [Company] - [Role]: [paste JD]
              </pre>
              <a
                className="btn btn-sm mt-12"
                href="https://github.com/Matt-sz/resume-tailor"
                target="_blank"
                rel="noreferrer"
                style={{ textDecoration: 'none' }}
              >
                <ExternalLink size={13} />
                <span>Open Template Repository on GitHub</span>
              </a>
            </div>

            <div className="entry-block mt-12">
              <div className="step-row">
                <span className="step-badge-title">
                  <span className="step-num">3</span>
                  <span>Export your 1-page PDF</span>
                </span>
              </div>
              <p className="panel-desc">
                Either drag the generated <code>out/&lt;company&gt;_&lt;role&gt;.yaml</code> back into this web app and click <strong>Download 1-Page PDF</strong>, or compile locally with Typst:
              </p>
              <pre className="guide-code">
                <Terminal size={12} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                typst compile template.typ out/resume.pdf --input data=out/role.yaml
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
