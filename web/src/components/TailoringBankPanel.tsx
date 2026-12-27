import { useState } from 'react';
import { Check, Plus, Trash2, X } from 'lucide-react';
import type { ResumeDocument, TailoringBank } from '../types/resume';

interface TailoringBankPanelProps {
  doc: ResumeDocument;
  bank: TailoringBank;
  onChangeDoc: (updater: (prev: ResumeDocument) => ResumeDocument) => void;
  onChangeBank: (updater: (prev: TailoringBank) => TailoringBank) => void;
  onNotify: (msg: string, tone?: 'success' | 'error') => void;
}

type BankTab = 'skills' | 'variants' | 'coursework' | 'projects';

function prettifyKey(key: string): string {
  return key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function slugKey(label: string): string {
  return label.toLowerCase().trim().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'custom';
}

export function TailoringBankPanel({
  doc,
  bank,
  onChangeDoc,
  onChangeBank,
  onNotify,
}: TailoringBankPanelProps) {
  const [tab, setTab] = useState<BankTab>('skills');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [skillDrafts, setSkillDrafts] = useState<Record<string, string>>({});
  const [newCourseDone, setNewCourseDone] = useState('');
  const [newCourseProg, setNewCourseProg] = useState('');
  const [newVariantGroup, setNewVariantGroup] = useState('');
  const [newVariantFocus, setNewVariantFocus] = useState('');

  const resumeSkillsLower = new Set(
    doc.skills.flatMap((c) => c.items.map((i) => i.trim().toLowerCase())),
  );

  // Extract active coursework line from first education entry
  const eduBullets = doc.education[0]?.bullets ?? [];
  const cwBulletIdx = eduBullets.findIndex((b) =>
    b.toLowerCase().startsWith('relevant coursework:'),
  );
  const activeCourseList =
    cwBulletIdx !== -1
      ? eduBullets[cwBulletIdx]
          .replace(/^relevant coursework:\s*/i, '')
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean)
      : [];
  const activeCourseLower = new Set(activeCourseList.map((c) => c.toLowerCase()));

  function toggleCourseInResume(course: string) {
    if (doc.education.length === 0) {
      onNotify('Add an Education entry first before syncing coursework.', 'error');
      return;
    }
    onChangeDoc((prev) => {
      const edu0 = prev.education[0];
      const bullets = [...edu0.bullets];
      const idx = bullets.findIndex((b) => b.toLowerCase().startsWith('relevant coursework:'));
      let list =
        idx !== -1
          ? bullets[idx]
              .replace(/^relevant coursework:\s*/i, '')
              .split(',')
              .map((c) => c.trim())
              .filter(Boolean)
          : [];
      const exists = list.some((c) => c.toLowerCase() === course.toLowerCase());
      list = exists
        ? list.filter((c) => c.toLowerCase() !== course.toLowerCase())
        : [...list, course];

      if (list.length === 0) {
        if (idx !== -1) bullets.splice(idx, 1);
      } else {
        const line = `Relevant Coursework: ${list.join(', ')}`;
        if (idx !== -1) bullets[idx] = line;
        else bullets.push(line);
      }

      return {
        ...prev,
        education: [{ ...edu0, bullets }, ...prev.education.slice(1)],
      };
    });
  }

  function addSkillToResume(catKey: string, skill: string) {
    const label = prettifyKey(catKey);
    onChangeDoc((prev) => {
      const already = prev.skills.some((c) =>
        c.items.some((i) => i.trim().toLowerCase() === skill.trim().toLowerCase()),
      );
      if (already) {
        return {
          ...prev,
          skills: prev.skills.map((c) => ({
            ...c,
            items: c.items.filter((i) => i.trim().toLowerCase() !== skill.trim().toLowerCase()),
          })),
        };
      }
      const matchIdx = prev.skills.findIndex(
        (c) => c.category.toLowerCase() === label.toLowerCase(),
      );
      if (matchIdx !== -1) {
        return {
          ...prev,
          skills: prev.skills.map((c, i) =>
            i === matchIdx ? { ...c, items: [...c.items, skill] } : c,
          ),
        };
      }
      return {
        ...prev,
        skills: [...prev.skills, { category: label, items: [skill] }],
      };
    });
    const isRemoving = resumeSkillsLower.has(skill.trim().toLowerCase());
    onNotify(isRemoving ? `Removed "${skill}" from resume` : `Added "${skill}" to resume`);
  }

  function applyVariantToTarget(targetValue: string, bullets: string[]) {
    if (!targetValue) return;
    const [expIdxStr, subIdxStr] = targetValue.split(':');
    const expIdx = Number(expIdxStr);
    onChangeDoc((prev) => ({
      ...prev,
      experience: prev.experience.map((exp, i) => {
        if (i !== expIdx) return exp;
        if (subIdxStr === 'role') {
          return { ...exp, bullets: [...bullets] };
        }
        const subIdx = Number(subIdxStr);
        return {
          ...exp,
          subprojects: (exp.subprojects ?? []).map((sub, si) =>
            si === subIdx ? { ...sub, bullets: [...bullets] } : sub,
          ),
        };
      }),
    }));
    onNotify('Applied bullet variant to Experience');
  }

  const targetOptions = doc.experience.flatMap((exp, ei) => {
    const opts = [{ value: `${ei}:role`, label: `${exp.org || `Role ${ei + 1}`} (Role bullets)` }];
    (exp.subprojects ?? []).forEach((sub, si) => {
      opts.push({
        value: `${ei}:${si}`,
        label: `${exp.org || `Role ${ei + 1}`} › ${sub.name || `Subproject ${si + 1}`}`,
      });
    });
    return opts;
  });

  return (
    <div className="left-pane">
      <div className="pane-subnav" role="tablist" aria-label="Tailoring bank sections">
        {(
          [
            ['skills', 'Extra Skills'],
            ['variants', 'Bullet Variants'],
            ['coursework', 'Coursework'],
            ['projects', 'Spare Projects'],
          ] as Array<[BankTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            id={`bank-subtab-${id}`}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`subtab ${tab === id ? 'subtab--active' : ''}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="pane-scroll">
        {/* EXTRA SKILLS */}
        {tab === 'skills' && (
          <div>
            <div className="panel-intro">
              <h2 className="panel-title">Extra Skills Bank</h2>
              <p className="panel-desc">
                Store every verified skill here without cluttering your default resume. Click any skill pill to toggle it directly into your active resume.
              </p>
            </div>

            <div className="inline-add-row" style={{ marginBottom: 14 }}>
              <input
                className="input"
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newCategoryName.trim()) {
                    const key = slugKey(newCategoryName);
                    onChangeBank((prev) => ({
                      ...prev,
                      extra_skills: { ...prev.extra_skills, [key]: prev.extra_skills[key] ?? [] },
                    }));
                    setNewCategoryName('');
                  }
                }}
                placeholder="New bank category (e.g. cloud, lab_tools)..."
              />
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => {
                  if (!newCategoryName.trim()) return;
                  const key = slugKey(newCategoryName);
                  onChangeBank((prev) => ({
                    ...prev,
                    extra_skills: { ...prev.extra_skills, [key]: prev.extra_skills[key] ?? [] },
                  }));
                  setNewCategoryName('');
                }}
              >
                <Plus size={14} />
                <span>Add</span>
              </button>
            </div>

            <div className="entry-list">
              {Object.entries(bank.extra_skills).map(([key, items]) => (
                <div className="entry-block" key={key}>
                  <div className="entry-header">
                    <span className="entry-title">{prettifyKey(key)}</span>
                    <button
                      type="button"
                      className="icon-btn icon-btn-danger"
                      onClick={() =>
                        onChangeBank((prev) => {
                          const next = { ...prev.extra_skills };
                          delete next[key];
                          return { ...prev, extra_skills: next };
                        })
                      }
                      aria-label={`Delete ${key} category`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div className="chip-list">
                    {items.map((skill, idx) => {
                      const onResume = resumeSkillsLower.has(skill.trim().toLowerCase());
                      return (
                        <span
                          key={`${skill}-${idx}`}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}
                        >
                          <button
                            type="button"
                            className={`chip-btn ${onResume ? 'chip-btn--added' : ''}`}
                            onClick={() => addSkillToResume(key, skill)}
                            title={onResume ? 'Click to remove from resume' : 'Click to add to resume'}
                          >
                            {onResume ? <Check size={11} /> : <Plus size={11} />}
                            <span>{skill}</span>
                          </button>
                          <button
                            type="button"
                            className="chip-remove"
                            onClick={() =>
                              onChangeBank((prev) => ({
                                ...prev,
                                extra_skills: {
                                  ...prev.extra_skills,
                                  [key]: prev.extra_skills[key].filter((_, j) => j !== idx),
                                },
                              }))
                            }
                            aria-label={`Delete ${skill} from bank`}
                            title="Delete from bank"
                          >
                            <X size={10} />
                          </button>
                        </span>
                      );
                    })}
                  </div>

                  <div className="inline-add-row">
                    <input
                      className="input"
                      type="text"
                      value={skillDrafts[key] ?? ''}
                      onChange={(e) => setSkillDrafts((prev) => ({ ...prev, [key]: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const raw = (skillDrafts[key] ?? '').trim();
                          if (!raw) return;
                          const adds = raw.split(',').map((s) => s.trim()).filter(Boolean);
                          onChangeBank((prev) => {
                            const existing = prev.extra_skills[key] ?? [];
                            const lower = new Set(existing.map((x) => x.toLowerCase()));
                            return {
                              ...prev,
                              extra_skills: {
                                ...prev.extra_skills,
                                [key]: [...existing, ...adds.filter((a) => !lower.has(a.toLowerCase()))],
                              },
                            };
                          });
                          setSkillDrafts((prev) => ({ ...prev, [key]: '' }));
                        }
                      }}
                      placeholder="Add skill(s), comma-separated..."
                    />
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => {
                        const raw = (skillDrafts[key] ?? '').trim();
                        if (!raw) return;
                        const adds = raw.split(',').map((s) => s.trim()).filter(Boolean);
                        onChangeBank((prev) => {
                          const existing = prev.extra_skills[key] ?? [];
                          const lower = new Set(existing.map((x) => x.toLowerCase()));
                          return {
                            ...prev,
                            extra_skills: {
                              ...prev.extra_skills,
                              [key]: [...existing, ...adds.filter((a) => !lower.has(a.toLowerCase()))],
                            },
                          };
                        });
                        setSkillDrafts((prev) => ({ ...prev, [key]: '' }));
                      }}
                    >
                      Add
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BULLET VARIANTS */}
        {tab === 'variants' && (
          <div>
            <div className="panel-intro">
              <h2 className="panel-title">Bullet Variants</h2>
              <p className="panel-desc">
                Save alternate angles for the same project (e.g., <em>Mechanical</em> vs <em>Data</em> focus) and swap them in with one click.
              </p>
            </div>

            <div className="entry-block" style={{ marginBottom: 14 }}>
              <div className="field-grid">
                <input
                  className="input"
                  type="text"
                  value={newVariantGroup}
                  onChange={(e) => setNewVariantGroup(e.target.value)}
                  placeholder="Project key (e.g. capstone_rig)"
                />
                <input
                  className="input"
                  type="text"
                  value={newVariantFocus}
                  onChange={(e) => setNewVariantFocus(e.target.value)}
                  placeholder="Angle (e.g. analytics_focus)"
                />
              </div>
              <button
                type="button"
                className="btn btn-soft btn-sm mt-8"
                onClick={() => {
                  if (!newVariantGroup.trim() || !newVariantFocus.trim()) return;
                  const g = slugKey(newVariantGroup);
                  const f = slugKey(newVariantFocus);
                  onChangeBank((prev) => ({
                    ...prev,
                    bullet_variants: {
                      ...prev.bullet_variants,
                      [g]: {
                        ...(prev.bullet_variants[g] ?? {}),
                        [f]: [''],
                      },
                    },
                  }));
                  setNewVariantGroup('');
                  setNewVariantFocus('');
                }}
              >
                <Plus size={13} />
                <span>Add Variant Set</span>
              </button>
            </div>

            {Object.keys(bank.bullet_variants).length === 0 ? (
              <div className="empty-state">
                <p>No bullet variants saved yet.</p>
              </div>
            ) : (
              <div className="entry-list">
                {Object.entries(bank.bullet_variants).map(([projKey, focuses]) =>
                  Object.entries(focuses).map(([focusKey, bullets]) => (
                    <div className="entry-block" key={`${projKey}-${focusKey}`}>
                      <div className="entry-header">
                        <span className="entry-title">
                          {prettifyKey(projKey)} · {prettifyKey(focusKey)}
                        </span>
                        <button
                          type="button"
                          className="icon-btn icon-btn-danger"
                          onClick={() =>
                            onChangeBank((prev) => {
                              const nextGroup = { ...(prev.bullet_variants[projKey] ?? {}) };
                              delete nextGroup[focusKey];
                              const nextAll = { ...prev.bullet_variants };
                              if (Object.keys(nextGroup).length === 0) delete nextAll[projKey];
                              else nextAll[projKey] = nextGroup;
                              return { ...prev, bullet_variants: nextAll };
                            })
                          }
                          aria-label="Delete variant set"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      {bullets.map((b, bi) => (
                        <div className="bullet-row" key={bi}>
                          <textarea
                            className="textarea"
                            rows={2}
                            value={b}
                            onChange={(e) =>
                              onChangeBank((prev) => {
                                const list = [...(prev.bullet_variants[projKey]?.[focusKey] ?? [])];
                                list[bi] = e.target.value;
                                return {
                                  ...prev,
                                  bullet_variants: {
                                    ...prev.bullet_variants,
                                    [projKey]: {
                                      ...prev.bullet_variants[projKey],
                                      [focusKey]: list,
                                    },
                                  },
                                };
                              })
                            }
                          />
                          <button
                            type="button"
                            className="icon-btn icon-btn-danger"
                            onClick={() =>
                              onChangeBank((prev) => ({
                                ...prev,
                                bullet_variants: {
                                  ...prev.bullet_variants,
                                  [projKey]: {
                                    ...prev.bullet_variants[projKey],
                                    [focusKey]: (prev.bullet_variants[projKey]?.[focusKey] ?? []).filter(
                                      (_, j) => j !== bi,
                                    ),
                                  },
                                },
                              }))
                            }
                            aria-label="Delete bullet"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}

                      <div className="row-between mt-8">
                        <button
                          type="button"
                          className="btn btn-xs"
                          onClick={() =>
                            onChangeBank((prev) => ({
                              ...prev,
                              bullet_variants: {
                                ...prev.bullet_variants,
                                [projKey]: {
                                  ...prev.bullet_variants[projKey],
                                  [focusKey]: [...prev.bullet_variants[projKey][focusKey], ''],
                                },
                              },
                            }))
                          }
                        >
                          <Plus size={12} />
                          <span>Add bullet</span>
                        </button>

                        {targetOptions.length > 0 && (
                          <select
                            className="select"
                            style={{ width: 'auto', maxWidth: 230, fontSize: 12, padding: '4px 8px' }}
                            defaultValue=""
                            onChange={(e) => {
                              applyVariantToTarget(e.target.value, bullets);
                              e.target.value = '';
                            }}
                          >
                            <option value="">Apply to Experience…</option>
                            {targetOptions.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    </div>
                  )),
                )}
              </div>
            )}
          </div>
        )}

        {/* COURSEWORK */}
        {tab === 'coursework' && (
          <div>
            <div className="panel-intro">
              <h2 className="panel-title">Relevant Coursework</h2>
              <p className="panel-desc">
                Check the courses you want highlighted on your active resume — it automatically updates your <em>Relevant Coursework</em> line under Education.
              </p>
            </div>

            <div className="entry-block">
              <div className="sub-label">Completed Courses</div>
              <div className="check-list">
                {bank.relevant_coursework.completed.map((course, idx) => (
                  <label className="check-item" key={`${course}-${idx}`}>
                    <input
                      type="checkbox"
                      checked={activeCourseLower.has(course.toLowerCase())}
                      onChange={() => toggleCourseInResume(course)}
                    />
                    <span>{course}</span>
                    <button
                      type="button"
                      className="chip-remove"
                      onClick={(e) => {
                        e.preventDefault();
                        onChangeBank((prev) => ({
                          ...prev,
                          relevant_coursework: {
                            ...prev.relevant_coursework,
                            completed: prev.relevant_coursework.completed.filter((_, j) => j !== idx),
                          },
                        }));
                      }}
                      aria-label={`Delete ${course}`}
                    >
                      <X size={10} />
                    </button>
                  </label>
                ))}
              </div>
              <div className="inline-add-row">
                <input
                  className="input"
                  type="text"
                  value={newCourseDone}
                  onChange={(e) => setNewCourseDone(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && newCourseDone.trim()) {
                      onChangeBank((prev) => ({
                        ...prev,
                        relevant_coursework: {
                          ...prev.relevant_coursework,
                          completed: [...prev.relevant_coursework.completed, newCourseDone.trim()],
                        },
                      }));
                      setNewCourseDone('');
                    }
                  }}
                  placeholder="Add completed course..."
                />
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    if (!newCourseDone.trim()) return;
                    onChangeBank((prev) => ({
                      ...prev,
                      relevant_coursework: {
                        ...prev.relevant_coursework,
                        completed: [...prev.relevant_coursework.completed, newCourseDone.trim()],
                      },
                    }));
                    setNewCourseDone('');
                  }}
                >
                  Add
                </button>
              </div>
            </div>

            <div className="entry-block mt-12">
              <div className="sub-label">In Progress</div>
              <div className="check-list">
                {bank.relevant_coursework.in_progress.map((course, idx) => (
                  <label className="check-item" key={`${course}-${idx}`}>
                    <input
                      type="checkbox"
                      checked={activeCourseLower.has(course.toLowerCase())}
                      onChange={() => toggleCourseInResume(course)}
                    />
                    <span>{course}</span>
                    <button
                      type="button"
                      className="chip-remove"
                      onClick={(e) => {
                        e.preventDefault();
                        onChangeBank((prev) => ({
                          ...prev,
                          relevant_coursework: {
                            ...prev.relevant_coursework,
                            in_progress: prev.relevant_coursework.in_progress.filter((_, j) => j !== idx),
                          },
                        }));
                      }}
                      aria-label={`Delete ${course}`}
                    >
                      <X size={10} />
                    </button>
                  </label>
                ))}
              </div>
              <div className="inline-add-row">
                <input
                  className="input"
                  type="text"
                  value={newCourseProg}
                  onChange={(e) => setNewCourseProg(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && newCourseProg.trim()) {
                      onChangeBank((prev) => ({
                        ...prev,
                        relevant_coursework: {
                          ...prev.relevant_coursework,
                          in_progress: [...prev.relevant_coursework.in_progress, newCourseProg.trim()],
                        },
                      }));
                      setNewCourseProg('');
                    }
                  }}
                  placeholder="Add upcoming / in-progress course..."
                />
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    if (!newCourseProg.trim()) return;
                    onChangeBank((prev) => ({
                      ...prev,
                      relevant_coursework: {
                        ...prev.relevant_coursework,
                        in_progress: [...prev.relevant_coursework.in_progress, newCourseProg.trim()],
                      },
                    }));
                    setNewCourseProg('');
                  }}
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SPARE PROJECTS */}
        {tab === 'projects' && (
          <div>
            <div className="panel-intro row-between">
              <div>
                <h2 className="panel-title">Spare Projects</h2>
                <p className="panel-desc">
                  Store extra coursework or personal projects here and pull them in when relevant to a specific role.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() =>
                  onChangeBank((prev) => ({
                    ...prev,
                    optional_projects: [
                      ...prev.optional_projects,
                      { name: 'New Spare Project', tech: '', date: '', bullets: [''] },
                    ],
                  }))
                }
              >
                <Plus size={14} />
                <span>Add Spare Project</span>
              </button>
            </div>

            {bank.optional_projects.length === 0 ? (
              <div className="empty-state">
                <p>No spare projects stored yet.</p>
              </div>
            ) : (
              <div className="entry-list">
                {bank.optional_projects.map((proj, idx) => (
                  <div className="entry-block" key={idx}>
                    <div className="entry-header">
                      <span className="entry-title">{proj.name || `Project #${idx + 1}`}</span>
                      <div className="entry-actions">
                        <button
                          type="button"
                          className="btn btn-soft btn-xs"
                          onClick={() => {
                            onChangeDoc((prev) => ({
                              ...prev,
                              projects: [...prev.projects, structuredClone(proj)],
                            }));
                            onNotify(`Added "${proj.name}" to Resume Projects`);
                          }}
                        >
                          <Plus size={11} />
                          <span>Add to Resume</span>
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn-danger"
                          onClick={() =>
                            onChangeBank((prev) => ({
                              ...prev,
                              optional_projects: prev.optional_projects.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Delete spare project"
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
                          onChange={(e) =>
                            onChangeBank((prev) => ({
                              ...prev,
                              optional_projects: prev.optional_projects.map((p, i) =>
                                i === idx ? { ...p, name: e.target.value } : p,
                              ),
                            }))
                          }
                        />
                      </label>
                      <label className="field">
                        <span className="field-label">Tools / Tech</span>
                        <input
                          className="input"
                          type="text"
                          value={proj.tech ?? ''}
                          onChange={(e) =>
                            onChangeBank((prev) => ({
                              ...prev,
                              optional_projects: prev.optional_projects.map((p, i) =>
                                i === idx ? { ...p, tech: e.target.value } : p,
                              ),
                            }))
                          }
                        />
                      </label>
                      <label className="field">
                        <span className="field-label">Date</span>
                        <input
                          className="input"
                          type="text"
                          value={proj.date ?? ''}
                          onChange={(e) =>
                            onChangeBank((prev) => ({
                              ...prev,
                              optional_projects: prev.optional_projects.map((p, i) =>
                                i === idx ? { ...p, date: e.target.value } : p,
                              ),
                            }))
                          }
                        />
                      </label>
                    </div>

                    <div className="sub-divider">
                      {proj.bullets.map((b, bi) => (
                        <div className="bullet-row" key={bi}>
                          <textarea
                            className="textarea"
                            rows={2}
                            value={b}
                            onChange={(e) =>
                              onChangeBank((prev) => ({
                                ...prev,
                                optional_projects: prev.optional_projects.map((p, i) => {
                                  if (i !== idx) return p;
                                  const next = [...p.bullets];
                                  next[bi] = e.target.value;
                                  return { ...p, bullets: next };
                                }),
                              }))
                            }
                          />
                          <button
                            type="button"
                            className="icon-btn icon-btn-danger"
                            onClick={() =>
                              onChangeBank((prev) => ({
                                ...prev,
                                optional_projects: prev.optional_projects.map((p, i) =>
                                  i === idx
                                    ? { ...p, bullets: p.bullets.filter((_, j) => j !== bi) }
                                    : p,
                                ),
                              }))
                            }
                            aria-label="Delete spare bullet"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        className="btn btn-xs mt-8"
                        onClick={() =>
                          onChangeBank((prev) => ({
                            ...prev,
                            optional_projects: prev.optional_projects.map((p, i) =>
                              i === idx ? { ...p, bullets: [...p.bullets, ''] } : p,
                            ),
                          }))
                        }
                      >
                        <Plus size={12} />
                        <span>Add bullet</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
