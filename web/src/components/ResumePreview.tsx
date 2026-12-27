import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Minimize2 } from 'lucide-react';
import type { ResumeDocument } from '../types/resume';

interface ResumePreviewProps {
  doc: ResumeDocument;
  onAutoFit: (overflowRatio: number) => void;
}

const SHEET_WIDTH_PX = 8.5 * 96; // 816px
const SHEET_HEIGHT_PX = 11 * 96; // 1056px

function stripProtocol(url: string): string {
  return url.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
}

type ZoomMode = 'fit' | '0.75' | '1';

export function ResumePreview({ doc, onAutoFit }: ResumePreviewProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const [zoomMode, setZoomMode] = useState<ZoomMode>('fit');
  const [fitScale, setFitScale] = useState(0.76);
  const [contentHeightPx, setContentHeightPx] = useState(SHEET_HEIGHT_PX * 0.8);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const updateScale = () => {
      const available = stage.clientWidth - 48;
      if (available <= 0) return;
      const next = Math.min(Math.max(available / SHEET_WIDTH_PX, 0.32), 1.04);
      setFitScale(next);
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    const sheet = sheetRef.current;
    const inner = contentRef.current;
    if (!sheet || !inner) return;

    const measure = () => {
      const styles = window.getComputedStyle(sheet);
      const padTop = Number.parseFloat(styles.paddingTop) || 0;
      const padBottom = Number.parseFloat(styles.paddingBottom) || 0;
      setContentHeightPx(inner.scrollHeight + padTop + padBottom);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(inner);

    // Re-measure once webfonts finish loading
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }

    return () => ro.disconnect();
  }, [doc]);

  const activeScale = zoomMode === 'fit' ? fitScale : Number.parseFloat(zoomMode);
  const renderedHeight = Math.max(contentHeightPx, SHEET_HEIGHT_PX);
  const fillPct = Math.round((contentHeightPx / SHEET_HEIGHT_PX) * 100);
  const isOverflowing = contentHeightPx > SHEET_HEIGHT_PX + 2;
  const isTight = !isOverflowing && fillPct >= 95;
  const overflowInches = Math.max(0, (contentHeightPx - SHEET_HEIGHT_PX) / 96);

  const contactItems: Array<{ key: string; node: React.ReactNode }> = [];
  if (doc.basics.location?.trim()) {
    contactItems.push({ key: 'loc', node: <span>{doc.basics.location.trim()}</span> });
  }
  if (doc.basics.phone?.trim()) {
    contactItems.push({ key: 'phone', node: <span>{doc.basics.phone.trim()}</span> });
  }
  if (doc.basics.email?.trim()) {
    const email = doc.basics.email.trim();
    contactItems.push({
      key: 'email',
      node: <a href={`mailto:${email}`}>{email}</a>,
    });
  }
  if (doc.basics.linkedin_url?.trim()) {
    const url = doc.basics.linkedin_url.trim();
    const label = doc.basics.linkedin_label?.trim() || stripProtocol(url);
    contactItems.push({
      key: 'linkedin',
      node: (
        <a href={url} target="_blank" rel="noreferrer" className="r-link-underlined">
          {label}
        </a>
      ),
    });
  }
  if (doc.basics.github_url?.trim()) {
    const url = doc.basics.github_url.trim();
    const label = doc.basics.github_label?.trim() || stripProtocol(url);
    contactItems.push({
      key: 'github',
      node: (
        <a href={url} target="_blank" rel="noreferrer" className="r-link-underlined">
          {label}
        </a>
      ),
    });
  }
  if (doc.basics.website_url?.trim()) {
    const url = doc.basics.website_url.trim();
    const label = doc.basics.website_label?.trim() || stripProtocol(url);
    contactItems.push({
      key: 'website',
      node: (
        <a href={url} target="_blank" rel="noreferrer" className="r-link-underlined">
          {label}
        </a>
      ),
    });
  }

  const visibleSkills = doc.skills.filter((s) => s.items.some((i) => i.trim() !== ''));

  const sheetStyle = {
    '--resume-font-size': `${doc.layout.font_size_pt}pt`,
    '--resume-margin-x': `${doc.layout.margin_x_in}in`,
    '--resume-margin-y': `${doc.layout.margin_y_in}in`,
  } as React.CSSProperties;

  const meterColor = isOverflowing
    ? 'var(--status-overflow)'
    : isTight
      ? 'var(--status-caution)'
      : 'var(--status-fit)';

  return (
    <section className="preview-pane" aria-label="Live resume preview">
      <div className="preview-toolbar">
        <div className="fit-meter">
          <span
            id="fit-status-pill"
            className={`fit-pill ${
              isOverflowing
                ? 'fit-pill--overflow'
                : isTight
                  ? 'fit-pill--caution'
                  : 'fit-pill--fit'
            }`}
          >
            {isOverflowing ? <AlertTriangle size={13} /> : <CheckCircle2 size={13} />}
            {isOverflowing
              ? `Overflows (+${overflowInches.toFixed(1)} in)`
              : isTight
                ? `Tight fit (${fillPct}%)`
                : `Fits 1 page (${fillPct}%)`}
          </span>

          <div className="fit-bar" aria-hidden="true">
            <div
              className="fit-bar-fill"
              style={{
                width: `${Math.min(fillPct, 100)}%`,
                background: meterColor,
              }}
            />
          </div>

          {isOverflowing && (
            <button
              id="autofit-btn"
              type="button"
              className="btn btn-soft btn-xs"
              onClick={() => onAutoFit(contentHeightPx / SHEET_HEIGHT_PX)}
              title="Gently tighten font size and margins to fit on 1 page"
            >
              <Minimize2 size={12} />
              <span>Auto-Fit</span>
            </button>
          )}
        </div>

        <div className="zoom-group" role="group" aria-label="Preview zoom">
          {(['fit', '0.75', '1'] as ZoomMode[]).map((z) => (
            <button
              key={z}
              type="button"
              className={`zoom-btn ${zoomMode === z ? 'zoom-btn--active' : ''}`}
              onClick={() => setZoomMode(z)}
            >
              {z === 'fit' ? 'Fit' : z === '0.75' ? '75%' : '100%'}
            </button>
          ))}
        </div>
      </div>

      <div className="preview-stage" ref={stageRef}>
        <div
          className="resume-scale-box"
          style={{
            width: `${SHEET_WIDTH_PX * activeScale}px`,
            height: `${renderedHeight * activeScale}px`,
          }}
        >
          <div
            className="resume-print-root"
            style={{
              transform: `scale(${activeScale})`,
            }}
          >
            <article className="resume-sheet" ref={sheetRef} style={sheetStyle}>
              <div ref={contentRef}>
                {/* Header */}
                <header className="r-header">
                  <h1 className="r-name">{doc.basics.name?.trim() || 'Your Name'}</h1>
                  {contactItems.length > 0 && (
                    <div className="r-contact">
                      {contactItems.map((item, idx) => (
                        <span key={item.key}>
                          {idx > 0 && <span className="r-sep">|</span>}
                          {item.node}
                        </span>
                      ))}
                    </div>
                  )}
                </header>

                {/* Education */}
                {doc.education.length > 0 && (
                  <section className="r-section">
                    <h2 className="r-section-title">
                      {doc.section_titles.education?.trim() || 'Education'}
                    </h2>
                    {doc.education.map((edu, idx) => {
                      const bullets = edu.bullets.filter((b) => b.trim() !== '');
                      return (
                        <div className="r-entry" key={idx}>
                          <div className="r-row">
                            <span className="r-org">{edu.school}</span>
                            <span className="r-date">{edu.date}</span>
                          </div>
                          <div className="r-row r-role-row">
                            <span>{edu.degree}</span>
                            <span className="r-date">{edu.location}</span>
                          </div>
                          {edu.gpa?.trim() && <div className="r-gpa">GPA: {edu.gpa}</div>}
                          {bullets.length > 0 && (
                            <ul className="r-list">
                              {bullets.map((b, bi) => (
                                <li key={bi}>{b}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      );
                    })}
                  </section>
                )}

                {/* Skills */}
                {visibleSkills.length > 0 && (
                  <section className="r-section">
                    <h2 className="r-section-title">
                      {doc.section_titles.skills?.trim() || 'Technical Skills'}
                    </h2>
                    <ul className="r-skill-list">
                      {visibleSkills.map((skill, idx) => {
                        const cleanItems = skill.items.filter((i) => i.trim() !== '');
                        return (
                          <li key={idx}>
                            {skill.category.trim() && <strong>{skill.category}: </strong>}
                            {cleanItems.join(', ')}
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                )}

                {/* Experience */}
                {doc.experience.length > 0 && (
                  <section className="r-section">
                    <h2 className="r-section-title">
                      {doc.section_titles.experience?.trim() || 'Experience'}
                    </h2>
                    {doc.experience.map((exp, idx) => {
                      const subprojects = (exp.subprojects ?? []).filter(
                        (s) => s.name.trim() !== '' || s.bullets.some((b) => b.trim() !== ''),
                      );
                      const flatBullets = (exp.bullets ?? []).filter((b) => b.trim() !== '');
                      return (
                        <div className="r-entry" key={idx}>
                          <div className="r-row">
                            <span className="r-org">{exp.org}</span>
                            <span className="r-date">{exp.date}</span>
                          </div>
                          <div className="r-row r-role-row">
                            <span>{exp.role}</span>
                            <span className="r-date">{exp.location}</span>
                          </div>
                          {(subprojects.length > 0 || flatBullets.length > 0) && (
                            <ul className="r-list">
                              {subprojects.map((sub, si) => {
                                const subBullets = sub.bullets.filter((b) => b.trim() !== '');
                                return (
                                  <li key={`sub-${si}`}>
                                    <span className="r-subproject-name">{sub.name}</span>
                                    {subBullets.length > 0 && (
                                      <ul className="r-sublist">
                                        {subBullets.map((sb, sbi) => (
                                          <li key={sbi}>{sb}</li>
                                        ))}
                                      </ul>
                                    )}
                                  </li>
                                );
                              })}
                              {flatBullets.map((b, bi) => (
                                <li key={`bul-${bi}`}>{b}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      );
                    })}
                  </section>
                )}

                {/* Projects */}
                {doc.projects.length > 0 && (
                  <section className="r-section">
                    <h2 className="r-section-title">
                      {doc.section_titles.projects?.trim() || 'Projects'}
                    </h2>
                    {doc.projects.map((proj, idx) => {
                      const bullets = proj.bullets.filter((b) => b.trim() !== '');
                      return (
                        <div className="r-entry" key={idx}>
                          <div className="r-proj-head">
                            <span>
                              <strong>{proj.name}</strong>
                              {proj.tech?.trim() && (
                                <>
                                  {' | '}
                                  <em>{proj.tech}</em>
                                </>
                              )}
                            </span>
                            <span className="r-date">{proj.date}</span>
                          </div>
                          {bullets.length > 0 && (
                            <ul className="r-list">
                              {bullets.map((b, bi) => (
                                <li key={bi}>{b}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      );
                    })}
                  </section>
                )}
              </div>

              {isOverflowing && (
                <div className="resume-page-boundary" aria-hidden="true">
                  <span className="resume-page-boundary-label">1-page limit (11 in)</span>
                </div>
              )}
            </article>
          </div>
        </div>

        <div className="preview-tip">
          When exporting PDF: pick <strong>Save as PDF</strong>, paper size <strong>Letter</strong>, and uncheck <strong>Headers and footers</strong>.
        </div>
      </div>
    </section>
  );
}
