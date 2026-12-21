import React, { useState } from 'react';
import { X, Download, Upload, RotateCcw, Plus, Trash2, Check } from 'lucide-react';
import { PassportData, ProjectStatus } from '../../data/passportSchema';

interface DataEditorProps {
  data: PassportData;
  onUpdate: (next: PassportData) => void;
  onResetToDemo: () => void;
  onImportJson: (raw: string) => { ok: true } | { ok: false; errors: string[] };
  onExportJson: () => void;
  onClose: () => void;
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 10px',
  background: '#12100e',
  border: '1px solid rgba(212, 175, 99, 0.25)',
  borderRadius: '5px',
  color: '#f6f1e6',
  fontSize: '13px',
  fontFamily: 'inherit',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '11px',
  color: '#d4af63',
  fontFamily: 'var(--font-mono)',
  marginBottom: '4px',
  letterSpacing: '0.08em',
};

export const DataEditor: React.FC<DataEditorProps> = ({
  data,
  onUpdate,
  onResetToDemo,
  onImportJson,
  onExportJson,
  onClose,
}) => {
  const [tab, setTab] = useState<'internship' | 'profile' | 'stats' | 'projects' | 'json'>('internship');
  const [jsonText, setJsonText] = useState(() => JSON.stringify(data, null, 2));
  const [errors, setErrors] = useState<string[]>([]);
  const [statusMsg, setStatusMsg] = useState<string>('');

  const handleProfileChange = (field: keyof PassportData['profile'], value: string) => {
    onUpdate({
      ...data,
      isDemo: false,
      profile: { ...data.profile, [field]: value },
    });
  };

  const handleStatChange = (field: keyof PassportData['stats'], value: string) => {
    const num = Math.max(0, Number(value) || 0);
    onUpdate({
      ...data,
      isDemo: false,
      stats: { ...data.stats, [field]: num },
    });
  };

  const handleAddProject = () => {
    const nextProj = {
      id: `proj-${Date.now()}`,
      name: 'New Creation',
      description: 'Describe what you built and what problem it solves.',
      category: 'Creative Tools',
      createdAt: `Dec ${data.year}`,
      status: 'Shipped' as ProjectStatus,
      technologies: ['TypeScript', 'React'],
      accentColor: '#d4af63',
    };
    onUpdate({
      ...data,
      isDemo: false,
      projects: [nextProj, ...data.projects],
    });
  };

  const handleDeleteProject = (id: string) => {
    onUpdate({
      ...data,
      isDemo: false,
      projects: data.projects.filter((p) => p.id !== id),
    });
  };

  const handleApplyJson = () => {
    const res = onImportJson(jsonText);
    if (res.ok) {
      setErrors([]);
      setStatusMsg('JSON imported and validated successfully.');
    } else {
      setStatusMsg('');
      setErrors(res.errors);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      setJsonText(content);
      const res = onImportJson(content);
      if (res.ok) {
        setErrors([]);
        setStatusMsg(`Imported ${file.name} successfully.`);
      } else {
        setStatusMsg('');
        setErrors(res.errors);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        background: 'rgba(6, 5, 4, 0.78)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        style={{
          width: 'min(760px, 100%)',
          maxHeight: '88vh',
          background: '#181512',
          border: '1px solid rgba(212, 175, 99, 0.35)',
          borderRadius: '10px',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 28px 80px rgba(0,0,0,0.75)',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid rgba(212, 175, 99, 0.18)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <h2 className="font-editorial" style={{ fontSize: '1.45rem', color: '#ecd194' }}>
              Passport Data Studio
            </h2>
            <p style={{ fontSize: '12px', color: '#a89c88' }}>
              Changes save automatically to local storage and update all 3D book pages live.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#ede4d1', cursor: 'pointer', padding: '4px' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: 'flex',
            gap: '6px',
            padding: '10px 20px',
            borderBottom: '1px solid rgba(212, 175, 99, 0.14)',
            background: '#14110f',
            flexWrap: 'wrap',
          }}
        >
          {(['internship', 'profile', 'stats', 'projects', 'json'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTab(t);
                if (t === 'json') setJsonText(JSON.stringify(data, null, 2));
              }}
              className="font-mono-code"
              style={{
                padding: '6px 12px',
                borderRadius: '5px',
                border: '1px solid rgba(212, 175, 99, 0.25)',
                background: tab === t ? '#d4af63' : 'transparent',
                color: tab === t ? '#14110f' : '#ede4d1',
                fontSize: '11px',
                fontWeight: 600,
                textTransform: 'uppercase',
                cursor: 'pointer',
              }}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="custom-scroll" style={{ flex: 1, overflowY: 'auto', padding: '18px 20px' }}>
          {tab === 'internship' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
              <div>
                <label style={labelStyle}>INTERN NAME</label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  style={inputStyle}
                  value={data.internship?.internName || ''}
                  onChange={(e) =>
                    onUpdate({
                      ...data,
                      isDemo: false,
                      internship: {
                        internName: e.target.value,
                        internshipRole: data.internship?.internshipRole || '',
                        startDate: data.internship?.startDate || '',
                        skillsLearned: data.internship?.skillsLearned || [],
                        technologiesExplored: data.internship?.technologiesExplored || [],
                        tasksCompleted: data.internship?.tasksCompleted || [],
                        projectsWorkedOn: data.internship?.projectsWorkedOn || [],
                        memorableMoments: data.internship?.memorableMoments || '',
                        keyTakeaways: data.internship?.keyTakeaways || '',
                      },
                    })
                  }
                />
              </div>
              <div>
                <label style={labelStyle}>INTERNSHIP ROLE</label>
                <input
                  type="text"
                  placeholder="e.g. Magento / Shopify Intern"
                  style={inputStyle}
                  value={data.internship?.internshipRole || ''}
                  onChange={(e) =>
                    onUpdate({
                      ...data,
                      isDemo: false,
                      internship: {
                        ...(data.internship || {
                          internName: '',
                          internshipRole: '',
                          startDate: '',
                          skillsLearned: [],
                          technologiesExplored: [],
                          tasksCompleted: [],
                          projectsWorkedOn: [],
                          memorableMoments: '',
                          keyTakeaways: '',
                        }),
                        internshipRole: e.target.value,
                      },
                    })
                  }
                />
              </div>
              <div>
                <label style={labelStyle}>INTERNSHIP START DATE</label>
                <input
                  type="text"
                  placeholder="e.g. Jan 2026"
                  style={inputStyle}
                  value={data.internship?.startDate || ''}
                  onChange={(e) =>
                    onUpdate({
                      ...data,
                      isDemo: false,
                      internship: {
                        ...(data.internship || {
                          internName: '',
                          internshipRole: '',
                          startDate: '',
                          skillsLearned: [],
                          technologiesExplored: [],
                          tasksCompleted: [],
                          projectsWorkedOn: [],
                          memorableMoments: '',
                          keyTakeaways: '',
                        }),
                        startDate: e.target.value,
                      },
                    })
                  }
                />
              </div>
              <div>
                <label style={labelStyle}>SKILLS LEARNED (COMMA-SEPARATED)</label>
                <input
                  type="text"
                  placeholder="e.g. Debugging, Git workflow, Code review"
                  style={inputStyle}
                  value={(data.internship?.skillsLearned || []).join(', ')}
                  onChange={(e) =>
                    onUpdate({
                      ...data,
                      isDemo: false,
                      internship: {
                        ...(data.internship || {
                          internName: '',
                          internshipRole: '',
                          startDate: '',
                          skillsLearned: [],
                          technologiesExplored: [],
                          tasksCompleted: [],
                          projectsWorkedOn: [],
                          memorableMoments: '',
                          keyTakeaways: '',
                        }),
                        skillsLearned: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                      },
                    })
                  }
                />
              </div>
              <div>
                <label style={labelStyle}>TECHNOLOGIES EXPLORED (COMMA-SEPARATED)</label>
                <input
                  type="text"
                  placeholder="e.g. Magento 2, Shopify, React"
                  style={inputStyle}
                  value={(data.internship?.technologiesExplored || []).join(', ')}
                  onChange={(e) =>
                    onUpdate({
                      ...data,
                      isDemo: false,
                      internship: {
                        ...(data.internship || {
                          internName: '',
                          internshipRole: '',
                          startDate: '',
                          skillsLearned: [],
                          technologiesExplored: [],
                          tasksCompleted: [],
                          projectsWorkedOn: [],
                          memorableMoments: '',
                          keyTakeaways: '',
                        }),
                        technologiesExplored: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                      },
                    })
                  }
                />
              </div>
              <div>
                <label style={labelStyle}>TASKS COMPLETED (COMMA-SEPARATED)</label>
                <input
                  type="text"
                  placeholder="e.g. UI fixes, Extension testing"
                  style={inputStyle}
                  value={(data.internship?.tasksCompleted || []).join(', ')}
                  onChange={(e) =>
                    onUpdate({
                      ...data,
                      isDemo: false,
                      internship: {
                        ...(data.internship || {
                          internName: '',
                          internshipRole: '',
                          startDate: '',
                          skillsLearned: [],
                          technologiesExplored: [],
                          tasksCompleted: [],
                          projectsWorkedOn: [],
                          memorableMoments: '',
                          keyTakeaways: '',
                        }),
                        tasksCompleted: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                      },
                    })
                  }
                />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>PROJECTS WORKED ON (COMMA-SEPARATED)</label>
                <input
                  type="text"
                  placeholder="List projects you contributed to"
                  style={inputStyle}
                  value={(data.internship?.projectsWorkedOn || []).join(', ')}
                  onChange={(e) =>
                    onUpdate({
                      ...data,
                      isDemo: false,
                      internship: {
                        ...(data.internship || {
                          internName: '',
                          internshipRole: '',
                          startDate: '',
                          skillsLearned: [],
                          technologiesExplored: [],
                          tasksCompleted: [],
                          projectsWorkedOn: [],
                          memorableMoments: '',
                          keyTakeaways: '',
                        }),
                        projectsWorkedOn: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                      },
                    })
                  }
                />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>MEMORABLE MOMENTS</label>
                <textarea
                  rows={2}
                  placeholder="Share your favorite team moments at Meetanshi"
                  style={inputStyle}
                  value={data.internship?.memorableMoments || ''}
                  onChange={(e) =>
                    onUpdate({
                      ...data,
                      isDemo: false,
                      internship: {
                        ...(data.internship || {
                          internName: '',
                          internshipRole: '',
                          startDate: '',
                          skillsLearned: [],
                          technologiesExplored: [],
                          tasksCompleted: [],
                          projectsWorkedOn: [],
                          memorableMoments: '',
                          keyTakeaways: '',
                        }),
                        memorableMoments: e.target.value,
                      },
                    })
                  }
                />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>KEY TAKEAWAYS</label>
                <textarea
                  rows={2}
                  placeholder="Summarize your biggest learnings"
                  style={inputStyle}
                  value={data.internship?.keyTakeaways || ''}
                  onChange={(e) =>
                    onUpdate({
                      ...data,
                      isDemo: false,
                      internship: {
                        ...(data.internship || {
                          internName: '',
                          internshipRole: '',
                          startDate: '',
                          skillsLearned: [],
                          technologiesExplored: [],
                          tasksCompleted: [],
                          projectsWorkedOn: [],
                          memorableMoments: '',
                          keyTakeaways: '',
                        }),
                        keyTakeaways: e.target.value,
                      },
                    })
                  }
                />
              </div>
            </div>
          )}

          {tab === 'profile' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
              <div>
                <label style={labelStyle}>YEAR</label>
                <input
                  type="number"
                  style={inputStyle}
                  value={data.year}
                  onChange={(e) => onUpdate({ ...data, isDemo: false, year: Number(e.target.value) || 2026 })}
                />
              </div>
              <div>
                <label style={labelStyle}>BEARER NAME</label>
                <input
                  type="text"
                  style={inputStyle}
                  value={data.profile.name}
                  onChange={(e) => handleProfileChange('name', e.target.value)}
                />
              </div>
              <div>
                <label style={labelStyle}>HANDLE</label>
                <input
                  type="text"
                  style={inputStyle}
                  value={data.profile.handle}
                  onChange={(e) => handleProfileChange('handle', e.target.value)}
                />
              </div>
              <div>
                <label style={labelStyle}>ROLE</label>
                <input
                  type="text"
                  style={inputStyle}
                  value={data.profile.role}
                  onChange={(e) => handleProfileChange('role', e.target.value)}
                />
              </div>
              <div>
                <label style={labelStyle}>LOCATION</label>
                <input
                  type="text"
                  style={inputStyle}
                  value={data.profile.location}
                  onChange={(e) => handleProfileChange('location', e.target.value)}
                />
              </div>
              <div>
                <label style={labelStyle}>BUILDER PERSONALITY</label>
                <input
                  type="text"
                  style={inputStyle}
                  value={data.identity.personality}
                  onChange={(e) =>
                    onUpdate({
                      ...data,
                      isDemo: false,
                      identity: { ...data.identity, personality: e.target.value },
                    })
                  }
                />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>CLOSING NOTE</label>
                <textarea
                  rows={2}
                  style={inputStyle}
                  value={data.closingNote}
                  onChange={(e) => onUpdate({ ...data, isDemo: false, closingNote: e.target.value })}
                />
              </div>
            </div>
          )}

          {tab === 'stats' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
              {(
                [
                  ['appsBuilt', 'APPS BUILT'],
                  ['appsShipped', 'APPS SHIPPED'],
                  ['promptsWritten', 'PROMPTS WRITTEN'],
                  ['tokensGenerated', 'TOKENS GENERATED'],
                  ['projectsCompleted', 'PROJECTS COMPLETED'],
                  ['daysActive', 'DAYS ACTIVE'],
                  ['longestStreak', 'LONGEST STREAK (DAYS)'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label style={labelStyle}>{label}</label>
                  <input
                    type="number"
                    min={0}
                    style={inputStyle}
                    value={data.stats[key]}
                    onChange={(e) => handleStatChange(key, e.target.value)}
                  />
                </div>
              ))}
            </div>
          )}

          {tab === 'projects' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', color: '#a89c88' }}>{data.projects.length} projects recorded</span>
                <button
                  type="button"
                  onClick={handleAddProject}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    background: '#d4af63',
                    color: '#14110f',
                    border: 'none',
                    borderRadius: '5px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <Plus size={14} /> Add Project
                </button>
              </div>

              {data.projects.map((proj, idx) => (
                <div
                  key={proj.id}
                  style={{
                    padding: '12px',
                    background: '#12100e',
                    border: '1px solid rgba(212, 175, 99, 0.2)',
                    borderRadius: '6px',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr auto',
                    gap: '8px',
                    alignItems: 'center',
                  }}
                >
                  <input
                    type="text"
                    style={inputStyle}
                    value={proj.name}
                    onChange={(e) => {
                      const next = [...data.projects];
                      next[idx] = { ...proj, name: e.target.value };
                      onUpdate({ ...data, isDemo: false, projects: next });
                    }}
                  />
                  <select
                    style={inputStyle}
                    value={proj.status}
                    onChange={(e) => {
                      const next = [...data.projects];
                      next[idx] = { ...proj, status: e.target.value as ProjectStatus };
                      onUpdate({ ...data, isDemo: false, projects: next });
                    }}
                  >
                    <option value="Shipped">Shipped</option>
                    <option value="Completed">Completed</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Prototype">Prototype</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleDeleteProject(proj.id)}
                    style={{
                      background: 'rgba(180, 60, 60, 0.2)',
                      border: '1px solid rgba(180, 60, 60, 0.4)',
                      color: '#f2a2a2',
                      borderRadius: '5px',
                      padding: '8px',
                      cursor: 'pointer',
                    }}
                    title="Remove project"
                  >
                    <Trash2 size={14} />
                  </button>
                  <input
                    type="text"
                    style={{ ...inputStyle, gridColumn: '1 / -1' }}
                    value={proj.description}
                    onChange={(e) => {
                      const next = [...data.projects];
                      next[idx] = { ...proj, description: e.target.value };
                      onUpdate({ ...data, isDemo: false, projects: next });
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {tab === 'json' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '7px 12px',
                    background: 'rgba(212,175,99,0.16)',
                    border: '1px solid rgba(212,175,99,0.35)',
                    borderRadius: '5px',
                    color: '#ecd194',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  <Upload size={14} /> Upload JSON File
                  <input type="file" accept=".json,application/json" onChange={handleFileUpload} style={{ display: 'none' }} />
                </label>

                <button
                  type="button"
                  onClick={handleApplyJson}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '7px 12px',
                    background: '#d4af63',
                    border: 'none',
                    borderRadius: '5px',
                    color: '#14110f',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <Check size={14} /> Validate & Apply JSON
                </button>
              </div>

              {errors.length > 0 && (
                <div
                  style={{
                    padding: '10px',
                    background: 'rgba(180, 50, 50, 0.18)',
                    border: '1px solid rgba(220, 90, 90, 0.4)',
                    borderRadius: '6px',
                    color: '#f5b5b5',
                    fontSize: '12px',
                  }}
                >
                  {errors.map((err, i) => (
                    <div key={i}>• {err}</div>
                  ))}
                </div>
              )}

              {statusMsg && (
                <div
                  style={{
                    padding: '10px',
                    background: 'rgba(80, 150, 100, 0.18)',
                    border: '1px solid rgba(110, 190, 130, 0.4)',
                    borderRadius: '6px',
                    color: '#b7e6c4',
                    fontSize: '12px',
                  }}
                >
                  {statusMsg}
                </div>
              )}

              <textarea
                rows={13}
                className="font-mono-code"
                style={{ ...inputStyle, fontSize: '11px', lineHeight: 1.45 }}
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '12px 20px',
            borderTop: '1px solid rgba(212, 175, 99, 0.18)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
            background: '#14110f',
          }}
        >
          <button
            type="button"
            onClick={() => {
              onResetToDemo();
              setStatusMsg('Restored demo dataset.');
              setErrors([]);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 12px',
              background: 'transparent',
              border: '1px solid rgba(212, 175, 99, 0.28)',
              borderRadius: '5px',
              color: '#d4af63',
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            <RotateCcw size={13} /> Reset to Demo Data
          </button>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={onExportJson}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 12px',
                background: 'rgba(212, 175, 99, 0.16)',
                border: '1px solid rgba(212, 175, 99, 0.35)',
                borderRadius: '5px',
                color: '#ecd194',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              <Download size={13} /> Export JSON
            </button>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '7px 16px',
                background: '#d4af63',
                border: 'none',
                borderRadius: '5px',
                color: '#14110f',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
