import { useCallback, useEffect, useRef, useState } from 'react';
import { ShieldCheck, Upload } from 'lucide-react';
import { AiTailorPanel } from './components/AiTailorPanel';
import { EditorPanel } from './components/EditorPanel';
import { ResumePreview } from './components/ResumePreview';
import { TailoringBankPanel } from './components/TailoringBankPanel';
import { ToastContainer } from './components/Toast';
import type { ToastItem } from './components/Toast';
import { TopBar } from './components/TopBar';
import {
  BLANK_BANK,
  BLANK_DOC,
  SAMPLE_ENGINEERING_BANK,
  SAMPLE_ENGINEERING_DOC,
  SAMPLE_GENERAL_BANK,
  SAMPLE_GENERAL_DOC,
} from './data/samples';
import type {
  AppState,
  ResumeDocument,
  SavedVersion,
  TailoringBank,
  WorkspaceMode,
} from './types/resume';
import { exportJsonBackup, loadAppState, parseJsonBackup, saveAppState } from './utils/storage';
import {
  downloadTextFile,
  exportMasterYaml,
  exportTailoredYaml,
  mergeNewSkillsIntoBank,
  mergeTailoredIntoVersion,
  parseResumeYaml,
  sanitizeSlug,
} from './utils/yaml';

function makeId(prefix = 'ver'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [mode, setMode] = useState<WorkspaceMode>('editor');
  const [mobileView, setMobileView] = useState<'edit' | 'preview'>('edit');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [dragOverlay, setDragOverlay] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragCounterRef = useRef(0);
  const toastIdRef = useRef(1);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const notify = useCallback((message: string, tone: 'success' | 'error' = 'success') => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const activeVersion =
    state.versions.find((v) => v.id === state.activeVersionId) ?? state.versions[0];

  const updateActiveDoc = useCallback((updater: (prev: ResumeDocument) => ResumeDocument) => {
    setState((prev) => ({
      ...prev,
      versions: prev.versions.map((v) =>
        v.id === prev.activeVersionId
          ? { ...v, updatedAt: new Date().toISOString(), doc: updater(v.doc) }
          : v,
      ),
    }));
  }, []);

  const updateBank = useCallback((updater: (prev: TailoringBank) => TailoringBank) => {
    setState((prev) => ({
      ...prev,
      bank: updater(prev.bank),
    }));
  }, []);

  function handleCreateBlankVersion() {
    const id = makeId();
    const next: SavedVersion = {
      id,
      label: `Untitled Resume ${state.versions.length + 1}`,
      updatedAt: new Date().toISOString(),
      doc: structuredClone(BLANK_DOC),
    };
    setState((prev) => ({
      ...prev,
      activeVersionId: id,
      versions: [...prev.versions, next],
    }));
    setMode('editor');
    notify('Created new blank version');
  }

  function handleDuplicateVersion() {
    const id = makeId();
    const next: SavedVersion = {
      id,
      label: `${activeVersion.label} (Copy)`,
      company: activeVersion.company,
      role: activeVersion.role,
      updatedAt: new Date().toISOString(),
      doc: structuredClone(activeVersion.doc),
    };
    setState((prev) => ({
      ...prev,
      activeVersionId: id,
      versions: [...prev.versions, next],
    }));
    notify('Duplicated current version');
  }

  function handleRenameVersion(id: string, label: string) {
    setState((prev) => ({
      ...prev,
      versions: prev.versions.map((v) =>
        v.id === id ? { ...v, label, updatedAt: new Date().toISOString() } : v,
      ),
    }));
    notify(`Renamed to "${label}"`);
  }

  function handleDeleteVersion(id: string) {
    setState((prev) => {
      if (prev.versions.length <= 1) return prev;
      const remaining = prev.versions.filter((v) => v.id !== id);
      return {
        ...prev,
        versions: remaining,
        activeVersionId:
          prev.activeVersionId === id ? remaining[0].id : prev.activeVersionId,
      };
    });
    notify('Deleted version');
  }

  function handleLoadPreset(preset: 'engineering' | 'general' | 'blank') {
    const doc =
      preset === 'engineering'
        ? SAMPLE_ENGINEERING_DOC
        : preset === 'general'
          ? SAMPLE_GENERAL_DOC
          : BLANK_DOC;
    const bank =
      preset === 'engineering'
        ? SAMPLE_ENGINEERING_BANK
        : preset === 'general'
          ? SAMPLE_GENERAL_BANK
          : BLANK_BANK;
    const label =
      preset === 'engineering'
        ? 'Master Resume (Engineering)'
        : preset === 'general'
          ? 'Master Resume (Software/Product)'
          : 'My Resume';

    setState((prev) => ({
      ...prev,
      versions: prev.versions.map((v) =>
        v.id === prev.activeVersionId
          ? { ...v, label, updatedAt: new Date().toISOString(), doc: structuredClone(doc) }
          : v,
      ),
      bank: structuredClone(bank),
    }));
    notify(`Loaded ${label}`);
  }

  function handleAutoFit(overflowRatio: number) {
    updateActiveDoc((prev) => {
      const factor = Math.min(overflowRatio, 1.35);
      const nextFont = Math.max(8.7, Number((prev.layout.font_size_pt / Math.sqrt(factor)).toFixed(1)));
      const nextMarginY = Math.max(0.32, Number((prev.layout.margin_y_in - 0.05).toFixed(2)));
      const nextMarginX = Math.max(0.4, Number((prev.layout.margin_x_in - 0.05).toFixed(2)));
      return {
        ...prev,
        layout: {
          font_size_pt: nextFont,
          margin_x_in: nextMarginX,
          margin_y_in: nextMarginY,
        },
      };
    });
    notify('Adjusted font size and margins toward 1 page');
  }

  function handleExportMasterYaml() {
    const content = exportMasterYaml(activeVersion.doc, state.bank);
    downloadTextFile('master.yaml', content);
    notify('Downloaded master.yaml');
  }

  function handleExportTailoredYaml() {
    const slug = sanitizeSlug(activeVersion.label) || 'resume_tailored';
    const content = exportTailoredYaml(activeVersion.doc);
    downloadTextFile(`${slug}.yaml`, content);
    notify(`Downloaded ${slug}.yaml`);
  }

  function handleExportBackupJson() {
    downloadTextFile(
      'resume-tailor-backup.json',
      exportJsonBackup(state),
      'application/json',
    );
    notify('Downloaded full JSON backup');
  }

  function handleApplyTailoredYaml(
    rawYaml: string,
    meta: { company: string; role: string; syncNewSkills: boolean },
  ) {
    const parsed = parseResumeYaml(rawYaml);
    const mergedDoc = mergeTailoredIntoVersion(activeVersion.doc, parsed.doc);
    const id = makeId('tailored');
    const niceLabel =
      [meta.company.trim(), meta.role.trim()].filter(Boolean).join(' – ') ||
      `Tailored (${mergedDoc.basics.name || 'Resume'})`;

    let addedSkills = 0;
    setState((prev) => {
      let nextBank = prev.bank;
      if (meta.syncNewSkills && parsed.doc.skills && parsed.doc.skills.length > 0) {
        const res = mergeNewSkillsIntoBank(prev.bank, parsed.doc.skills);
        nextBank = res.nextBank;
        addedSkills = res.addedCount;
      }
      return {
        versions: [
          ...prev.versions,
          {
            id,
            label: niceLabel,
            company: meta.company.trim() || undefined,
            role: meta.role.trim() || undefined,
            updatedAt: new Date().toISOString(),
            doc: mergedDoc,
          },
        ],
        activeVersionId: id,
        bank: nextBank,
      };
    });

    setMobileView('preview');
    notify(
      addedSkills > 0
        ? `Created "${niceLabel}" & saved ${addedSkills} new skill(s) to bank`
        : `Created tailored version "${niceLabel}"`,
    );
  }

  function handleApplyOnboardingYaml(rawYaml: string) {
    const parsed = parseResumeYaml(rawYaml);
    const mergedDoc = mergeTailoredIntoVersion(BLANK_DOC, parsed.doc);
    const id = makeId('master');

    setState((prev) => ({
      versions: [
        {
          id,
          label: mergedDoc.basics.name ? `${mergedDoc.basics.name} (Master)` : 'My Master Resume',
          updatedAt: new Date().toISOString(),
          doc: mergedDoc,
        },
        ...prev.versions,
      ],
      activeVersionId: id,
      bank: parsed.hasTailoringBank && parsed.bank
        ? {
            extra_skills: parsed.bank.extra_skills ?? {},
            bullet_variants: parsed.bank.bullet_variants ?? {},
            relevant_coursework: parsed.bank.relevant_coursework ?? {
              completed: [],
              in_progress: [],
            },
            optional_projects: parsed.bank.optional_projects ?? [],
          }
        : prev.bank,
    }));
    setMode('editor');
    notify('Loaded profile into Studio & Tailoring Bank');
  }

  async function importFile(file: File) {
    try {
      const content = await file.text();
      if (file.name.toLowerCase().endsWith('.json')) {
        const restored = parseJsonBackup(content);
        setState(restored);
        notify(`Restored backup from ${file.name}`);
        return;
      }

      const parsed = parseResumeYaml(content);
      const mergedDoc = mergeTailoredIntoVersion(activeVersion.doc, parsed.doc);
      const id = makeId(parsed.hasTailoringBank ? 'master' : 'import');
      const baseLabel = file.name.replace(/\.(ya?ml)$/i, '');

      setState((prev) => ({
        versions: [
          ...prev.versions,
          {
            id,
            label: baseLabel || 'Imported Resume',
            updatedAt: new Date().toISOString(),
            doc: mergedDoc,
          },
        ],
        activeVersionId: id,
        bank:
          parsed.hasTailoringBank && parsed.bank
            ? {
                extra_skills: parsed.bank.extra_skills ?? prev.bank.extra_skills,
                bullet_variants: parsed.bank.bullet_variants ?? prev.bank.bullet_variants,
                relevant_coursework:
                  parsed.bank.relevant_coursework ?? prev.bank.relevant_coursework,
                optional_projects: parsed.bank.optional_projects ?? prev.bank.optional_projects,
              }
            : prev.bank,
      }));
      notify(
        parsed.hasTailoringBank
          ? `Imported ${file.name} (resume + Tailoring Bank)`
          : `Imported ${file.name} as new version`,
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to import file.', 'error');
    }
  }

  function handleWindowDragEnter(e: React.DragEvent) {
    e.preventDefault();
    if (!e.dataTransfer.types.includes('Files')) return;
    dragCounterRef.current += 1;
    setDragOverlay(true);
  }

  function handleWindowDragLeave(e: React.DragEvent) {
    e.preventDefault();
    dragCounterRef.current -= 1;
    if (dragCounterRef.current <= 0) {
      dragCounterRef.current = 0;
      setDragOverlay(false);
    }
  }

  function handleWindowDrop(e: React.DragEvent) {
    e.preventDefault();
    dragCounterRef.current = 0;
    setDragOverlay(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void importFile(file);
    }
  }

  return (
    <div
      className="app-shell"
      onDragEnter={handleWindowDragEnter}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={handleWindowDragLeave}
      onDrop={handleWindowDrop}
    >
      <input
        ref={fileInputRef}
        className="hidden-file-input"
        type="file"
        accept=".yaml,.yml,.json"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void importFile(file);
          e.target.value = '';
        }}
      />

      <TopBar
        versions={state.versions}
        activeVersion={activeVersion}
        mode={mode}
        onModeChange={(nextMode) => {
          setMode(nextMode);
          setMobileView('edit');
        }}
        onSelectVersion={(id) =>
          setState((prev) => ({ ...prev, activeVersionId: id }))
        }
        onCreateVersion={handleCreateBlankVersion}
        onDuplicateVersion={handleDuplicateVersion}
        onRenameVersion={handleRenameVersion}
        onDeleteVersion={handleDeleteVersion}
        onImportClick={() => fileInputRef.current?.click()}
        onExportMasterYaml={handleExportMasterYaml}
        onExportTailoredYaml={handleExportTailoredYaml}
        onExportBackupJson={handleExportBackupJson}
        onPrintPdf={() => window.print()}
      />

      <div className="mobile-view-bar" role="tablist" aria-label="Mobile view toggle">
        <button
          type="button"
          className={`mobile-view-btn ${mobileView === 'edit' ? 'mobile-view-btn--active' : ''}`}
          onClick={() => setMobileView('edit')}
        >
          Edit
        </button>
        <button
          type="button"
          className={`mobile-view-btn ${mobileView === 'preview' ? 'mobile-view-btn--active' : ''}`}
          onClick={() => setMobileView('preview')}
        >
          Preview PDF
        </button>
      </div>

      <main className="workspace" data-mobile-view={mobileView}>
        <div className="left-column">
          {mode === 'editor' && (
            <EditorPanel
              doc={activeVersion.doc}
              bank={state.bank}
              onChangeDoc={updateActiveDoc}
              onLoadPreset={handleLoadPreset}
              onNotify={notify}
            />
          )}
          {mode === 'bank' && (
            <TailoringBankPanel
              doc={activeVersion.doc}
              bank={state.bank}
              onChangeDoc={updateActiveDoc}
              onChangeBank={updateBank}
              onNotify={notify}
            />
          )}
          {mode === 'ai' && (
            <AiTailorPanel
              doc={activeVersion.doc}
              bank={state.bank}
              onApplyTailoredYaml={handleApplyTailoredYaml}
              onApplyOnboardingYaml={handleApplyOnboardingYaml}
              onExportMasterYaml={handleExportMasterYaml}
              onNotify={notify}
            />
          )}
          <footer className="pane-footer">
            <span className="privacy-note">
              <ShieldCheck size={13} />
              <span>Stored locally in your browser — nothing is uploaded.</span>
            </span>
            <a
              href="https://github.com/Matt-sz/resume-tailor"
              target="_blank"
              rel="noreferrer"
              style={{ color: 'var(--ink-secondary)', textDecoration: 'none', fontWeight: 600 }}
            >
              Template Repo
            </a>
          </footer>
        </div>

        <ResumePreview doc={activeVersion.doc} onAutoFit={handleAutoFit} />
      </main>

      {dragOverlay && (
        <div className="global-drop-overlay" aria-hidden="true">
          <div className="global-drop-card">
            <Upload size={32} />
            <strong>Drop YAML or JSON backup</strong>
            <span>Imports master.yaml, tailored out/*.yaml, or Studio backups</span>
          </div>
        </div>
      )}

      <ToastContainer toasts={toasts} />
    </div>
  );
}
