import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { DEFAULT_LAYOUT, DEFAULT_SECTION_TITLES } from '../data/samples';
import type {
  EditorTab,
  EducationItem,
  ExperienceItem,
  ProjectItem,
  ResumeDocument,
  SkillCategory,
  TailoringBank,
} from '../types/resume';

interface EditorPanelProps {
  doc: ResumeDocument;
  bank: TailoringBank;
  onChangeDoc: (updater: (prev: ResumeDocument) => ResumeDocument) => void;
  onLoadPreset: (preset: 'engineering' | 'general' | 'blank') => void;
  onNotify: (msg: string, tone?: 'success' | 'error') => void;
}

const TABS: Array<{ id: EditorTab; label: string }> = [
  { id: 'basics', label: 'Basics' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'layout', label: 'Layout' },
];

function moveItem<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr;
  const copy = [...arr];
  const [picked] = copy.splice(from, 1);
  copy.splice(to, 0, picked);
  return copy;
}

function prettifyKey(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function EditorPanel({
  doc,
  bank,
  onChangeDoc,
  onLoadPreset,
  onNotify,
}: EditorPanelProps) {
  const [tab, setTab] = useState<EditorTab>('basics');
  const [newSkillDrafts, setNewSkillDrafts] = useState<Record<number, string>>({});

  function updateBasics(field: keyof ResumeDocument['basics'], value: string) {
    onChangeDoc((prev) => ({
      ...prev,
      basics: { ...prev.basics, [field]: value },
    }));
  }

  function updateEducation(idx: number, patch: Partial<EducationItem>) {
    onChangeDoc((prev) => ({
      ...prev,
      education: prev.education.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    }));
  }

  function updateSkillCat(idx: number, patch: Partial<SkillCategory>) {
    onChangeDoc((prev) => ({
      ...prev,
      skills: prev.skills.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    }));
  }

  function addSkillsFromDraft(idx: number) {
    const raw = (newSkillDrafts[idx] ?? '').trim();
    if (!raw) return;
    const parts = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;

    onChangeDoc((prev) => ({
      ...prev,
      skills: prev.skills.map((cat, i) => {
        if (i !== idx) return cat;
        const lower = new Set(cat.items.map((x) => x.toLowerCase()));
        const additions = parts.filter((p) => !lower.has(p.toLowerCase()));
        return { ...cat, items: [...cat.items, ...additions] };
      }),
    }));
    setNewSkillDrafts((prev) => ({ ...prev, [idx]: '' }));
  }

  function toggleBankSkillInResume(categoryKey: string, skillName: string) {
    const targetName = prettifyKey(categoryKey);
    onChangeDoc((prev) => {
      const existsIn = prev.skills.findIndex((cat) =>
        cat.items.some((i) => i.toLowerCase() === skillName.toLowerCase()),
      );
      if (existsIn !== -1) {
        return {
          ...prev,
          skills: prev.skills.map((cat, i) =>
            i === existsIn
              ? { ...cat, items: cat.items.filter((x) => x.toLowerCase() !== skillName.toLowerCase()) }
              : cat,
          ),
        };
      }
      const matchCatIdx = prev.skills.findIndex(
        (cat) => cat.category.toLowerCase() === targetName.toLowerCase(),
      );
      if (matchCatIdx !== -1) {
        return {
          ...prev,
          skills: prev.skills.map((cat, i) =>
            i === matchCatIdx ? { ...cat, items: [...cat.items, skillName] } : cat,
          ),
        };
      }
      return {
        ...prev,
        skills: [...prev.skills, { category: targetName, items: [skillName] }],
      };
    });
  }

  function updateExperience(idx: number, patch: Partial<ExperienceItem>) {
    onChangeDoc((prev) => ({
      ...prev,
      experience: prev.experience.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    }));
  }

  function updateProject(idx: number, patch: Partial<ProjectItem>) {
    onChangeDoc((prev) => ({
      ...prev,
      projects: prev.projects.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    }));
  }

  const allCurrentSkillsLower = new Set(
    doc.skills.flatMap((c) => c.items.map((i) => i.trim().toLowerCase())),
  );

  const variantChoices = Object.entries(bank.bullet_variants).flatMap(([projKey, focuses]) =>
    Object.entries(focuses).map(([focusKey, bullets]) => ({
      id: `${projKey}::${focusKey}`,
      label: `${prettifyKey(projKey)} — ${prettifyKey(focusKey)}`,
      bullets,
    })),
  );

  return (
    <div className="left-pane">
      <div className="pane-subnav" role="tablist" aria-label="Resume sections">
        {TABS.map((item) => (
          <button
            key={item.id}
            id={`editor-subtab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={`subtab ${tab === item.id ? 'subtab--active' : ''}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="pane-scroll">
        {/* BASICS */}
        {tab === 'basics' && (
          <div>
            <div className="panel-intro">
              <h2 className="panel-title">Header &amp; Contact Details</h2>
              <p className="panel-desc">
                Any optional field left blank is automatically hidden from the resume header.
              </p>
            </div>
            <div className="entry-block">
              <div className="field-grid">
                <label className="field field-full">
                  <span className="field-label">Full Name</span>
                  <input
                    id="input-basics-name"
                    className="input"
                    type="text"
                    value={doc.basics.name}
                    onChange={(e) => updateBasics('name', e.target.value)}
                    placeholder="Jordan Rivera"
                  />
                </label>
                <label className="field">
                  <span className="field-label">Location</span>
                  <input
                    className="input"
                    type="text"
                    value={doc.basics.location ?? ''}
                    onChange={(e) => updateBasics('location', e.target.value)}
                    placeholder="Austin, TX"
                  />
                </label>
                <label className="field">
                  <span className="field-label">Phone</span>
                  <input
                    className="input"
                    type="tel"
                    value={doc.basics.phone ?? ''}
                    onChange={(e) => updateBasics('phone', e.target.value)}
                    placeholder="(555) 234-5678"
                  />
                </label>
                <label className="field field-full">
                  <span className="field-label">Email</span>
                  <input
                    className="input"
                    type="email"
                    value={doc.basics.email ?? ''}
                    onChange={(e) => updateBasics('email', e.target.value)}
                    placeholder="you@example.com"
                  />
                </label>
                <label className="field">
                  <span className="field-label">LinkedIn Text</span>
                  <input
                    className="input"
                    type="text"
                    value={doc.basics.linkedin_label ?? ''}
                    onChange={(e) => updateBasics('linkedin_label', e.target.value)}
                    placeholder="linkedin.com/in/your-handle"
                  />
                </label>
                <label className="field">
                  <span className="field-label">LinkedIn URL</span>
                  <input
                    className="input"
                    type="url"
                    value={doc.basics.linkedin_url ?? ''}
                    onChange={(e) => updateBasics('linkedin_url', e.target.value)}
                    placeholder="https://www.linkedin.com/in/..."
                  />
                </label>
                <label className="field">
                  <span className="field-label">GitHub Text (optional)</span>
                  <input
                    className="input"
                    type="text"
                    value={doc.basics.github_label ?? ''}
                    onChange={(e) => updateBasics('github_label', e.target.value)}
                    placeholder="github.com/your-username"
                  />
                </label>
                <label className="field">
                  <span className="field-label">GitHub URL (optional)</span>
                  <input
                    className="input"
                    type="url"
                    value={doc.basics.github_url ?? ''}
                    onChange={(e) => updateBasics('github_url', e.target.value)}
                    placeholder="https://github.com/..."
                  />
                </label>
                <label className="field">
                  <span className="field-label">Portfolio / Website Text</span>
                  <input
                    className="input"
                    type="text"
                    value={doc.basics.website_label ?? ''}
                    onChange={(e) => updateBasics('website_label', e.target.value)}
                    placeholder="yoursite.com"
                  />
                </label>
                <label className="field">
                  <span className="field-label">Portfolio / Website URL</span>
                  <input
                    className="input"
                    type="url"
                    value={doc.basics.website_url ?? ''}
                    onChange={(e) => updateBasics('website_url', e.target.value)}
                    placeholder="https://yoursite.com"
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* EDUCATION */}
        {tab === 'education' && (
          <div>
            <div className="panel-intro row-between">
              <div>
                <h2 className="panel-title">Education</h2>
                <p className="panel-desc">List schools most recent first. Leave GPA blank to hide.</p>
              </div>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() =>
                  onChangeDoc((prev) => ({
                    ...prev,
                    education: [
                      ...prev.education,
                      { school: '', degree: '', date: '', location: '', gpa: '', bullets: [] },
                    ],
                  }))
                }
              >
                <Plus size={14} />
                <span>Add School</span>
              </button>
            </div>

            {doc.education.length === 0 ? (
              <div className="empty-state">
                <p>No education entries yet.</p>
              </div>
            ) : (
              <div className="entry-list">
                {doc.education.map((edu, idx) => (
                  <div className="entry-block" key={idx}>
                    <div className="entry-header">
                      <span className="entry-title">{edu.school || `School #${idx + 1}`}</span>
                      <div className="entry-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          disabled={idx === 0}
                          onClick={() =>
                            onChangeDoc((prev) => ({
                              ...prev,
                              education: moveItem(prev.education, idx, idx - 1),
                            }))
                          }
                          aria-label="Move school up"
                        >
                          <ArrowUp size={14} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          disabled={idx === doc.education.length - 1}
                          onClick={() =>
                            onChangeDoc((prev) => ({
                              ...prev,
                              education: moveItem(prev.education, idx, idx + 1),
                            }))
                          }
                          aria-label="Move school down"
                        >
                          <ArrowDown size={14} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn-danger"
                          onClick={() =>
                            onChangeDoc((prev) => ({
                              ...prev,
                              education: prev.education.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Delete school"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="field-grid">
                      <label className="field field-full">
                        <span className="field-label">School / University</span>
                        <input
                          className="input"
                          type="text"
                          value={edu.school}
                          onChange={(e) => updateEducation(idx, { school: e.target.value })}
                        />
                      </label>
                      <label className="field field-full">
                        <span className="field-label">Degree &amp; Major</span>
                        <input
                          className="input"
                          type="text"
                          value={edu.degree}
                          onChange={(e) => updateEducation(idx, { degree: e.target.value })}
                        />
                      </label>
                      <label className="field">
                        <span className="field-label">Graduation Date</span>
                        <input
                          className="input"
                          type="text"
                          value={edu.date}
                          onChange={(e) => updateEducation(idx, { date: e.target.value })}
                          placeholder="May 2027"
                        />
                      </label>
                      <label className="field">
                        <span className="field-label">Location</span>
                        <input
                          className="input"
                          type="text"
                          value={edu.location ?? ''}
                          onChange={(e) => updateEducation(idx, { location: e.target.value })}
                        />
                      </label>
                      <label className="field">
                        <span className="field-label">GPA (optional)</span>
                        <input
                          className="input"
                          type="text"
                          value={edu.gpa ?? ''}
                          onChange={(e) => updateEducation(idx, { gpa: e.target.value })}
                          placeholder="3.74/4.0"
                        />
                      </label>
                    </div>

                    <div className="sub-divider">
                      <div className="sub-header">
                        <span className="sub-label">Honors / Coursework Bullets</span>
                        <button
                          type="button"
                          className="btn btn-xs"
                          onClick={() =>
                            updateEducation(idx, { bullets: [...edu.bullets, ''] })
                          }
                        >
                          <Plus size={12} />
                          <span>Add line</span>
                        </button>
                      </div>
                      {edu.bullets.map((bullet, bi) => (
                        <div className="bullet-row" key={bi}>
                          <div className="bullet-input-wrap">
                            <textarea
                              className="textarea"
                              rows={2}
                              value={bullet}
                              onChange={(e) => {
                                const next = [...edu.bullets];
                                next[bi] = e.target.value;
                                updateEducation(idx, { bullets: next });
                              }}
                              placeholder="Honors: Dean's List..."
                            />
                          </div>
                          <button
                            type="button"
                            className="icon-btn icon-btn-danger"
                            onClick={() =>
                              updateEducation(idx, {
                                bullets: edu.bullets.filter((_, j) => j !== bi),
                              })
                            }
                            aria-label="Delete line"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SKILLS */}
        {tab === 'skills' && (
          <div>
            <div className="panel-intro row-between">
              <div>
                <h2 className="panel-title">Skills</h2>
                <p className="panel-desc">
                  Pair acronyms with spelled-out names (e.g. <em>Finite Element Analysis (FEA)</em>) for better ATS matching.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() =>
                  onChangeDoc((prev) => ({
                    ...prev,
                    skills: [...prev.skills, { category: 'New Category', items: [] }],
                  }))
                }
              >
                <Plus size={14} />
                <span>Add Category</span>
              </button>
            </div>

            <div className="entry-list">
              {doc.skills.map((cat, idx) => (
                <div className="entry-block" key={idx}>
                  <div className="entry-header">
                    <input
                      className="input"
                      style={{ maxWidth: '240px', fontWeight: 700 }}
                      type="text"
                      value={cat.category}
                      onChange={(e) => updateSkillCat(idx, { category: e.target.value })}
                      placeholder="Category name"
                      aria-label="Skill category name"
                    />
                    <div className="entry-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        disabled={idx === 0}
                        onClick={() =>
                          onChangeDoc((prev) => ({
                            ...prev,
                            skills: moveItem(prev.skills, idx, idx - 1),
                          }))
                        }
                        aria-label="Move category up"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        disabled={idx === doc.skills.length - 1}
                        onClick={() =>
                          onChangeDoc((prev) => ({
                            ...prev,
                            skills: moveItem(prev.skills, idx, idx + 1),
                          }))
                        }
                        aria-label="Move category down"
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn-danger"
                        onClick={() =>
                          onChangeDoc((prev) => ({
                            ...prev,
                            skills: prev.skills.filter((_, i) => i !== idx),
                          }))
                        }
                        aria-label="Delete category"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="chip-list">
                    {cat.items.map((item, ii) => (
                      <span className="chip" key={`${item}-${ii}`}>
                        <span>{item}</span>
                        <button
                          type="button"
                          className="chip-remove"
                          onClick={() =>
                            updateSkillCat(idx, {
                              items: cat.items.filter((_, j) => j !== ii),
                            })
                          }
                          aria-label={`Remove ${item}`}
                        >
                          <X size={11} />
                        </button>
                      </span>
                    ))}
                    {cat.items.length === 0 && (
                      <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                        No skills yet — type below or click from your Tailoring Bank.
                      </span>
                    )}
                  </div>

                  <div className="inline-add-row">
                    <input
                      className="input"
                      type="text"
                      value={newSkillDrafts[idx] ?? ''}
                      onChange={(e) =>
                        setNewSkillDrafts((prev) => ({ ...prev, [idx]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addSkillsFromDraft(idx);
                        }
                      }}
                      placeholder="Add skill(s), comma-separated..."
                    />
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => addSkillsFromDraft(idx)}
                    >
                      Add
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {Object.keys(bank.extra_skills).length > 0 && (
              <div className="entry-block mt-16">
                <div className="sub-header">
                  <span className="sub-label">Quick-Add from Tailoring Bank</span>
                </div>
                {Object.entries(bank.extra_skills).map(([groupKey, items]) => {
                  if (items.length === 0) return null;
                  return (
                    <div key={groupKey} className="mt-8">
                      <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ink-secondary)' }}>
                        {prettifyKey(groupKey)}
                      </div>
                      <div className="chip-list">
                        {items.map((skill) => {
                          const isAdded = allCurrentSkillsLower.has(skill.trim().toLowerCase());
                          return (
                            <button
                              key={skill}
                              type="button"
                              className={`chip-btn ${isAdded ? 'chip-btn--added' : ''}`}
                              onClick={() => toggleBankSkillInResume(groupKey, skill)}
                            >
                              {isAdded ? <Check size={11} /> : <Plus size={11} />}
                              <span>{skill}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* EXPERIENCE */}
        {tab === 'experience' && (
          <div>
            <div className="panel-intro row-between">
              <div>
                <h2 className="panel-title">Experience</h2>
                <p className="panel-desc">
                  Aim for concise bullets under ~200 characters so your resume stays scannable and 1 page.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() =>
                  onChangeDoc((prev) => ({
                    ...prev,
                    experience: [
                      ...prev.experience,
                      {
                        org: '',
                        role: '',
                        date: '',
                        location: '',
                        subprojects: [],
                        bullets: [''],
                      },
                    ],
                  }))
                }
              >
                <Plus size={14} />
                <span>Add Role</span>
              </button>
            </div>

            {doc.experience.length === 0 ? (
              <div className="empty-state">
                <p>No experience entries yet.</p>
              </div>
            ) : (
              <div className="entry-list">
                {doc.experience.map((exp, idx) => {
                  const subprojects = exp.subprojects ?? [];
                  const bullets = exp.bullets ?? [];
                  return (
                    <div className="entry-block" key={idx}>
                      <div className="entry-header">
                        <span className="entry-title">
                          {exp.org || `Role #${idx + 1}`}
                        </span>
                        <div className="entry-actions">
                          <button
                            type="button"
                            className="icon-btn"
                            disabled={idx === 0}
                            onClick={() =>
                              onChangeDoc((prev) => ({
                                ...prev,
                                experience: moveItem(prev.experience, idx, idx - 1),
                              }))
                            }
                            aria-label="Move role up"
                          >
                            <ArrowUp size={14} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn"
                            disabled={idx === doc.experience.length - 1}
                            onClick={() =>
                              onChangeDoc((prev) => ({
                                ...prev,
                                experience: moveItem(prev.experience, idx, idx + 1),
                              }))
                            }
                            aria-label="Move role down"
                          >
                            <ArrowDown size={14} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn icon-btn-danger"
                            onClick={() =>
                              onChangeDoc((prev) => ({
                                ...prev,
                                experience: prev.experience.filter((_, i) => i !== idx),
                              }))
                            }
                            aria-label="Delete role"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="field-grid">
                        <label className="field">
                          <span className="field-label">Organization</span>
                          <input
                            className="input"
                            type="text"
                            value={exp.org}
                            onChange={(e) => updateExperience(idx, { org: e.target.value })}
                          />
                        </label>
                        <label className="field">
                          <span className="field-label">Role / Title</span>
                          <input
                            className="input"
                            type="text"
                            value={exp.role}
                            onChange={(e) => updateExperience(idx, { role: e.target.value })}
                          />
                        </label>
                        <label className="field">
                          <span className="field-label">Dates</span>
                          <input
                            className="input"
                            type="text"
                            value={exp.date}
                            onChange={(e) => updateExperience(idx, { date: e.target.value })}
                            placeholder="Jan 2025 – Present"
                          />
                        </label>
                        <label className="field">
                          <span className="field-label">Location</span>
                          <input
                            className="input"
                            type="text"
                            value={exp.location ?? ''}
                            onChange={(e) => updateExperience(idx, { location: e.target.value })}
                          />
                        </label>
                      </div>

                      {/* Subprojects */}
                      <div className="sub-divider">
                        <div className="sub-header">
                          <span className="sub-label">Subprojects (optional)</span>
                          <button
                            type="button"
                            className="btn btn-xs"
                            onClick={() =>
                              updateExperience(idx, {
                                subprojects: [...subprojects, { name: 'New Project', bullets: [''] }],
                              })
                            }
                          >
                            <Plus size={12} />
                            <span>Add subproject</span>
                          </button>
                        </div>

                        {subprojects.map((sub, si) => (
                          <div className="subproject-strip" key={si}>
                            <div className="row-between" style={{ marginBottom: 8 }}>
                              <input
                                className="input"
                                style={{ fontWeight: 700, flex: 1 }}
                                type="text"
                                value={sub.name}
                                onChange={(e) => {
                                  const next = [...subprojects];
                                  next[si] = { ...sub, name: e.target.value };
                                  updateExperience(idx, { subprojects: next });
                                }}
                                placeholder="Subproject name"
                              />
                              <div className="entry-actions">
                                <button
                                  type="button"
                                  className="icon-btn"
                                  disabled={si === 0}
                                  onClick={() =>
                                    updateExperience(idx, {
                                      subprojects: moveItem(subprojects, si, si - 1),
                                    })
                                  }
                                  aria-label="Move subproject up"
                                >
                                  <ArrowUp size={13} />
                                </button>
                                <button
                                  type="button"
                                  className="icon-btn"
                                  disabled={si === subprojects.length - 1}
                                  onClick={() =>
                                    updateExperience(idx, {
                                      subprojects: moveItem(subprojects, si, si + 1),
                                    })
                                  }
                                  aria-label="Move subproject down"
                                >
                                  <ArrowDown size={13} />
                                </button>
                                <button
                                  type="button"
                                  className="icon-btn icon-btn-danger"
                                  onClick={() =>
                                    updateExperience(idx, {
                                      subprojects: subprojects.filter((_, j) => j !== si),
                                    })
                                  }
                                  aria-label="Delete subproject"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>

                            {variantChoices.length > 0 && (
                              <div style={{ marginBottom: 8 }}>
                                <select
                                  className="select"
                                  defaultValue=""
                                  onChange={(e) => {
                                    const found = variantChoices.find((v) => v.id === e.target.value);
                                    if (!found) return;
                                    const next = [...subprojects];
                                    next[si] = { ...sub, bullets: [...found.bullets] };
                                    updateExperience(idx, { subprojects: next });
                                    onNotify(`Swapped in "${found.label}" bullets`);
                                    e.target.value = '';
                                  }}
                                >
                                  <option value="">Swap bullets from Tailoring Bank…</option>
                                  {variantChoices.map((v) => (
                                    <option key={v.id} value={v.id}>
                                      {v.label} ({v.bullets.length} bullets)
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}

                            {sub.bullets.map((b, bi) => (
                              <div className="bullet-row" key={bi}>
                                <div className="bullet-input-wrap">
                                  <textarea
                                    className="textarea"
                                    rows={2}
                                    value={b}
                                    onChange={(e) => {
                                      const next = [...subprojects];
                                      const nextBullets = [...sub.bullets];
                                      nextBullets[bi] = e.target.value;
                                      next[si] = { ...sub, bullets: nextBullets };
                                      updateExperience(idx, { subprojects: next });
                                    }}
                                  />
                                  <div
                                    className={`char-hint ${b.length > 200 ? 'char-hint--warn' : ''}`}
                                  >
                                    {b.length} / 200 chars
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  className="icon-btn icon-btn-danger"
                                  onClick={() => {
                                    const next = [...subprojects];
                                    next[si] = {
                                      ...sub,
                                      bullets: sub.bullets.filter((_, j) => j !== bi),
                                    };
                                    updateExperience(idx, { subprojects: next });
                                  }}
                                  aria-label="Delete subproject bullet"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            ))}
                            <button
                              type="button"
                              className="btn btn-xs mt-8"
                              onClick={() => {
                                const next = [...subprojects];
                                next[si] = { ...sub, bullets: [...sub.bullets, ''] };
                                updateExperience(idx, { subprojects: next });
                              }}
                            >
                              <Plus size={12} />
                              <span>Add sub-bullet</span>
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Role-level bullets */}
                      <div className="sub-divider">
                        <div className="sub-header">
                          <span className="sub-label">Role Bullets</span>
                          <button
                            type="button"
                            className="btn btn-xs"
                            onClick={() => updateExperience(idx, { bullets: [...bullets, ''] })}
                          >
                            <Plus size={12} />
                            <span>Add bullet</span>
                          </button>
                        </div>

                        {bullets.map((b, bi) => (
                          <div className="bullet-row" key={bi}>
                            <div className="bullet-input-wrap">
                              <textarea
                                className="textarea"
                                rows={2}
                                value={b}
                                onChange={(e) => {
                                  const next = [...bullets];
                                  next[bi] = e.target.value;
                                  updateExperience(idx, { bullets: next });
                                }}
                              />
                              <div className={`char-hint ${b.length > 200 ? 'char-hint--warn' : ''}`}>
                                {b.length} / 200 chars
                              </div>
                            </div>
                            <div className="bullet-controls">
                              <button
                                type="button"
                                className="icon-btn"
                                disabled={bi === 0}
                                onClick={() =>
                                  updateExperience(idx, { bullets: moveItem(bullets, bi, bi - 1) })
                                }
                                aria-label="Move bullet up"
                              >
                                <ArrowUp size={12} />
                              </button>
                              <button
                                type="button"
                                className="icon-btn icon-btn-danger"
                                onClick={() =>
                                  updateExperience(idx, {
                                    bullets: bullets.filter((_, j) => j !== bi),
                                  })
                                }
                                aria-label="Delete bullet"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* PROJECTS */}
        {tab === 'projects' && (
          <div>
            <div className="panel-intro row-between">
              <div>
                <h2 className="panel-title">Projects</h2>
                <p className="panel-desc">Leave empty to hide this section entirely from your resume.</p>
              </div>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() =>
                  onChangeDoc((prev) => ({
                    ...prev,
                    projects: [...prev.projects, { name: '', tech: '', date: '', bullets: [''] }],
                  }))
                }
              >
                <Plus size={14} />
                <span>Add Project</span>
              </button>
            </div>

            {doc.projects.length === 0 ? (
              <div className="empty-state">
                <p>No projects shown on this resume yet.</p>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() =>
                    onChangeDoc((prev) => ({
                      ...prev,
                      projects: [{ name: 'New Project', tech: '', date: '', bullets: [''] }],
                    }))
                  }
                >
                  <Plus size={13} />
                  <span>Add your first project</span>
                </button>
              </div>
            ) : (
              <div className="entry-list">
                {doc.projects.map((proj, idx) => (
                  <div className="entry-block" key={idx}>
                    <div className="entry-header">
                      <span className="entry-title">{proj.name || `Project #${idx + 1}`}</span>
                      <div className="entry-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          disabled={idx === 0}
                          onClick={() =>
                            onChangeDoc((prev) => ({
                              ...prev,
                              projects: moveItem(prev.projects, idx, idx - 1),
                            }))
                          }
                          aria-label="Move project up"
                        >
                          <ArrowUp size={14} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          disabled={idx === doc.projects.length - 1}
                          onClick={() =>
                            onChangeDoc((prev) => ({
                              ...prev,
                              projects: moveItem(prev.projects, idx, idx + 1),
                            }))
                          }
                          aria-label="Move project down"
                        >
                          <ArrowDown size={14} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn-danger"
                          onClick={() =>
                            onChangeDoc((prev) => ({
                              ...prev,
                              projects: prev.projects.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Delete project"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="field-grid">
                      <label className="field field-full">
                        <span className="field-label">Project Name</span>
                        <input
                          className="input"
                          type="text"
                          value={proj.name}
                          onChange={(e) => updateProject(idx, { name: e.target.value })}
                        />
                      </label>
                      <label className="field">
                        <span className="field-label">Tools / Tech (optional)</span>
                        <input
                          className="input"
                          type="text"
                          value={proj.tech ?? ''}
                          onChange={(e) => updateProject(idx, { tech: e.target.value })}
                        />
                      </label>
                      <label className="field">
                        <span className="field-label">Date (optional)</span>
                        <input
                          className="input"
                          type="text"
                          value={proj.date ?? ''}
                          onChange={(e) => updateProject(idx, { date: e.target.value })}
                        />
                      </label>
                    </div>

                    <div className="sub-divider">
                      <div className="sub-header">
                        <span className="sub-label">Project Bullets</span>
                        <button
                          type="button"
                          className="btn btn-xs"
                          onClick={() => updateProject(idx, { bullets: [...proj.bullets, ''] })}
                        >
                          <Plus size={12} />
                          <span>Add bullet</span>
                        </button>
                      </div>
                      {proj.bullets.map((b, bi) => (
                        <div className="bullet-row" key={bi}>
                          <div className="bullet-input-wrap">
                            <textarea
                              className="textarea"
                              rows={2}
                              value={b}
                              onChange={(e) => {
                                const next = [...proj.bullets];
                                next[bi] = e.target.value;
                                updateProject(idx, { bullets: next });
                              }}
                            />
                            <div className={`char-hint ${b.length > 200 ? 'char-hint--warn' : ''}`}>
                              {b.length} / 200 chars
                            </div>
                          </div>
                          <button
                            type="button"
                            className="icon-btn icon-btn-danger"
                            onClick={() =>
                              updateProject(idx, {
                                bullets: proj.bullets.filter((_, j) => j !== bi),
                              })
                            }
                            aria-label="Delete project bullet"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {bank.optional_projects.length > 0 && (
              <div className="entry-block mt-16">
                <div className="sub-header">
                  <span className="sub-label">Pull in from Tailoring Bank</span>
                </div>
                <div className="preset-list">
                  {bank.optional_projects.map((op, i) => (
                    <div className="preset-row" key={i}>
                      <div>
                        <div className="preset-name">{op.name}</div>
                        <div className="preset-desc">{op.tech || op.date || 'Optional project'}</div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-soft btn-xs"
                        onClick={() => {
                          onChangeDoc((prev) => ({
                            ...prev,
                            projects: [...prev.projects, structuredClone(op)],
                          }));
                          onNotify(`Added "${op.name}" to Projects`);
                        }}
                      >
                        <Plus size={12} />
                        <span>Add</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* LAYOUT */}
        {tab === 'layout' && (
          <div>
            <div className="panel-intro">
              <h2 className="panel-title">Layout, Headings &amp; Presets</h2>
              <p className="panel-desc">
                Fine-tune font size and margins — values export directly into YAML so Typst matches your preview.
              </p>
            </div>

            <div className="entry-block">
              <div className="sub-header">
                <span className="sub-label">Typography &amp; Page Margins</span>
                <button
                  type="button"
                  className="btn btn-xs"
                  onClick={() =>
                    onChangeDoc((prev) => ({
                      ...prev,
                      layout: { ...DEFAULT_LAYOUT },
                    }))
                  }
                >
                  <RotateCcw size={11} />
                  <span>Reset</span>
                </button>
              </div>

              <div className="slider-row">
                <div className="slider-head">
                  <span>Font Size</span>
                  <span className="slider-val">{doc.layout.font_size_pt.toFixed(1)} pt</span>
                </div>
                <input
                  id="slider-font-size"
                  className="slider"
                  type="range"
                  min={8.5}
                  max={11.5}
                  step={0.1}
                  value={doc.layout.font_size_pt}
                  onChange={(e) =>
                    onChangeDoc((prev) => ({
                      ...prev,
                      layout: { ...prev.layout, font_size_pt: Number(e.target.value) },
                    }))
                  }
                />
              </div>

              <div className="slider-row">
                <div className="slider-head">
                  <span>Left / Right Margins</span>
                  <span className="slider-val">{doc.layout.margin_x_in.toFixed(2)} in</span>
                </div>
                <input
                  className="slider"
                  type="range"
                  min={0.35}
                  max={0.85}
                  step={0.05}
                  value={doc.layout.margin_x_in}
                  onChange={(e) =>
                    onChangeDoc((prev) => ({
                      ...prev,
                      layout: { ...prev.layout, margin_x_in: Number(e.target.value) },
                    }))
                  }
                />
              </div>

              <div className="slider-row">
                <div className="slider-head">
                  <span>Top / Bottom Margins</span>
                  <span className="slider-val">{doc.layout.margin_y_in.toFixed(2)} in</span>
                </div>
                <input
                  className="slider"
                  type="range"
                  min={0.3}
                  max={0.75}
                  step={0.05}
                  value={doc.layout.margin_y_in}
                  onChange={(e) =>
                    onChangeDoc((prev) => ({
                      ...prev,
                      layout: { ...prev.layout, margin_y_in: Number(e.target.value) },
                    }))
                  }
                />
              </div>
            </div>

            <div className="entry-block mt-12">
              <div className="sub-header">
                <span className="sub-label">Section Headings</span>
              </div>
              <div className="field-grid">
                {(
                  [
                    ['education', 'Education'],
                    ['skills', 'Skills'],
                    ['experience', 'Experience'],
                    ['projects', 'Projects'],
                  ] as const
                ).map(([key, label]) => (
                  <label className="field" key={key}>
                    <span className="field-label">{label} Heading</span>
                    <input
                      className="input"
                      type="text"
                      value={doc.section_titles[key]}
                      onChange={(e) =>
                        onChangeDoc((prev) => ({
                          ...prev,
                          section_titles: {
                            ...DEFAULT_SECTION_TITLES,
                            ...prev.section_titles,
                            [key]: e.target.value,
                          },
                        }))
                      }
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="entry-block mt-12">
              <div className="sub-header">
                <span className="sub-label">Load Example or Start Blank</span>
              </div>
              <div className="preset-list">
                <div className="preset-row">
                  <div>
                    <div className="preset-name">Engineering Student (Jordan Rivera)</div>
                    <div className="preset-desc">CAD, subprojects, research lab &amp; coursework</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onLoadPreset('engineering')}
                  >
                    Load
                  </button>
                </div>
                <div className="preset-row">
                  <div>
                    <div className="preset-name">Software / Product (Alex Chen)</div>
                    <div className="preset-desc">Tech, analytics, web &amp; product management</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onLoadPreset('general')}
                  >
                    Load
                  </button>
                </div>
                <div className="preset-row">
                  <div>
                    <div className="preset-name">Blank Template</div>
                    <div className="preset-desc">Start fresh with empty sections</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onLoadPreset('blank')}
                  >
                    Start Blank
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
