import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  FileDown,
  FileText,
  FolderArchive,
  Layers,
  PencilLine,
  Plus,
  Printer,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import type { SavedVersion, WorkspaceMode } from '../types/resume';

interface TopBarProps {
  versions: SavedVersion[];
  activeVersion: SavedVersion;
  mode: WorkspaceMode;
  onModeChange: (mode: WorkspaceMode) => void;
  onSelectVersion: (id: string) => void;
  onCreateVersion: () => void;
  onDuplicateVersion: () => void;
  onRenameVersion: (id: string, label: string) => void;
  onDeleteVersion: (id: string) => void;
  onImportClick: () => void;
  onExportMasterYaml: () => void;
  onExportTailoredYaml: () => void;
  onExportBackupJson: () => void;
  onPrintPdf: () => void;
}

export function TopBar({
  versions,
  activeVersion,
  mode,
  onModeChange,
  onSelectVersion,
  onCreateVersion,
  onDuplicateVersion,
  onRenameVersion,
  onDeleteVersion,
  onImportClick,
  onExportMasterYaml,
  onExportTailoredYaml,
  onExportBackupJson,
  onPrintPdf,
}: TopBarProps) {
  const [versionMenuOpen, setVersionMenuOpen] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [renameDraft, setRenameDraft] = useState('');

  const versionMenuRef = useRef<HTMLDivElement>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handlePointerDown(e: MouseEvent) {
      if (versionMenuRef.current && !versionMenuRef.current.contains(e.target as Node)) {
        setVersionMenuOpen(false);
        setRenaming(false);
      }
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setExportMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  function commitRename() {
    const trimmed = renameDraft.trim();
    if (trimmed) {
      onRenameVersion(activeVersion.id, trimmed);
    }
    setRenaming(false);
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="brand" aria-label="Resume Tailor Studio">
          <span className="brand-mark" aria-hidden="true">
            <FileText size={16} strokeWidth={2.2} />
          </span>
          <div>
            <div className="brand-title">Resume Tailor</div>
            <div className="brand-sub">1-Page Studio</div>
          </div>
        </div>

        <div className="dropdown-anchor" ref={versionMenuRef}>
          <button
            id="version-switcher-btn"
            type="button"
            className="version-trigger"
            onClick={() => setVersionMenuOpen((v) => !v)}
            aria-expanded={versionMenuOpen}
            title="Switch or manage saved resume versions"
          >
            <span className="version-trigger-text">{activeVersion.label}</span>
            <ChevronDown size={14} />
          </button>

          {versionMenuOpen && (
            <div className="popover-menu" role="menu">
              <div className="popover-section-label">Saved Versions ({versions.length})</div>
              {versions.map((ver) => {
                const isActive = ver.id === activeVersion.id;
                return (
                  <button
                    key={ver.id}
                    type="button"
                    role="menuitem"
                    className={`popover-item ${isActive ? 'popover-item--active' : ''}`}
                    onClick={() => {
                      onSelectVersion(ver.id);
                      setVersionMenuOpen(false);
                      setRenaming(false);
                    }}
                  >
                    <div className="popover-item-meta">
                      <span className="popover-item-title">{ver.label}</span>
                      {(ver.company || ver.role) && (
                        <span className="popover-item-sub">
                          {[ver.company, ver.role].filter(Boolean).join(' · ')}
                        </span>
                      )}
                    </div>
                    {isActive && <Check size={14} />}
                  </button>
                );
              })}

              <div className="popover-divider" />

              {renaming ? (
                <div className="rename-inline">
                  <input
                    id="rename-version-input"
                    type="text"
                    className="input"
                    value={renameDraft}
                    autoFocus
                    onChange={(e) => setRenameDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitRename();
                      if (e.key === 'Escape') setRenaming(false);
                    }}
                  />
                  <button type="button" className="btn btn-primary btn-sm" onClick={commitRename}>
                    Save
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  role="menuitem"
                  className="popover-item popover-item-action"
                  onClick={() => {
                    setRenameDraft(activeVersion.label);
                    setRenaming(true);
                  }}
                >
                  <PencilLine size={14} />
                  <span>Rename current</span>
                </button>
              )}

              <button
                type="button"
                role="menuitem"
                className="popover-item popover-item-action"
                onClick={() => {
                  onDuplicateVersion();
                  setVersionMenuOpen(false);
                }}
              >
                <Copy size={14} />
                <span>Duplicate current</span>
              </button>

              <button
                type="button"
                role="menuitem"
                className="popover-item popover-item-action"
                onClick={() => {
                  onCreateVersion();
                  setVersionMenuOpen(false);
                }}
              >
                <Plus size={14} />
                <span>New blank version</span>
              </button>

              {versions.length > 1 && (
                <>
                  <div className="popover-divider" />
                  <button
                    type="button"
                    role="menuitem"
                    className="popover-item popover-item-action popover-item-danger"
                    onClick={() => {
                      onDeleteVersion(activeVersion.id);
                      setVersionMenuOpen(false);
                    }}
                  >
                    <Trash2 size={14} />
                    <span>Delete current version</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <nav className="topbar-center" aria-label="Workspace modes">
        <div className="mode-tabs" role="tablist">
          <button
            id="mode-tab-editor"
            type="button"
            role="tab"
            aria-selected={mode === 'editor'}
            className={`mode-tab ${mode === 'editor' ? 'mode-tab--active' : ''}`}
            onClick={() => onModeChange('editor')}
          >
            <PencilLine size={14} />
            <span>Editor</span>
          </button>
          <button
            id="mode-tab-bank"
            type="button"
            role="tab"
            aria-selected={mode === 'bank'}
            className={`mode-tab ${mode === 'bank' ? 'mode-tab--active' : ''}`}
            onClick={() => onModeChange('bank')}
          >
            <Layers size={14} />
            <span>Tailoring Bank</span>
          </button>
          <button
            id="mode-tab-ai"
            type="button"
            role="tab"
            aria-selected={mode === 'ai'}
            className={`mode-tab ${mode === 'ai' ? 'mode-tab--active' : ''}`}
            onClick={() => onModeChange('ai')}
          >
            <Sparkles size={14} />
            <span>AI Tailor</span>
          </button>
        </div>
      </nav>

      <div className="topbar-right">
        <button
          id="import-yaml-btn"
          type="button"
          className="btn"
          onClick={onImportClick}
          title="Import a .yaml resume or .json backup"
        >
          <Upload size={14} />
          <span className="btn-label-hide-md">Import</span>
        </button>

        <div className="dropdown-anchor" ref={exportMenuRef}>
          <button
            id="export-menu-btn"
            type="button"
            className="btn"
            onClick={() => setExportMenuOpen((v) => !v)}
            aria-expanded={exportMenuOpen}
          >
            <Download size={14} />
            <span className="btn-label-hide-md">Export</span>
            <ChevronDown size={13} />
          </button>
          {exportMenuOpen && (
            <div className="popover-menu popover-menu--right" role="menu">
              <div className="popover-section-label">Download YAML</div>
              <button
                id="export-master-yaml-btn"
                type="button"
                role="menuitem"
                className="popover-item popover-item-action"
                onClick={() => {
                  onExportMasterYaml();
                  setExportMenuOpen(false);
                }}
              >
                <FileDown size={14} />
                <div className="popover-item-meta">
                  <span>master.yaml</span>
                  <span className="popover-item-sub">Includes Tailoring Bank</span>
                </div>
              </button>
              <button
                id="export-tailored-yaml-btn"
                type="button"
                role="menuitem"
                className="popover-item popover-item-action"
                onClick={() => {
                  onExportTailoredYaml();
                  setExportMenuOpen(false);
                }}
              >
                <FileText size={14} />
                <div className="popover-item-meta">
                  <span>Tailored .yaml</span>
                  <span className="popover-item-sub">Clean file for Typst</span>
                </div>
              </button>
              <div className="popover-divider" />
              <button
                id="export-backup-json-btn"
                type="button"
                role="menuitem"
                className="popover-item popover-item-action"
                onClick={() => {
                  onExportBackupJson();
                  setExportMenuOpen(false);
                }}
              >
                <FolderArchive size={14} />
                <div className="popover-item-meta">
                  <span>Full backup (.json)</span>
                  <span className="popover-item-sub">All versions + bank</span>
                </div>
              </button>
            </div>
          )}
        </div>

        <button
          id="download-pdf-btn"
          type="button"
          className="btn btn-primary"
          onClick={onPrintPdf}
          title="Open browser print dialog — pick Save as PDF"
        >
          <Printer size={14} />
          <span>Download 1-Page PDF</span>
        </button>
      </div>
    </header>
  );
}
