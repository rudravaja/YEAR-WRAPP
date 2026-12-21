import React, { useState } from 'react';
import { PassportData } from '../../data/passportSchema';
import { PageFrame } from './PageFrame';

interface Props {
  data: PassportData;
  side: 'left' | 'right' | 'single';
}

export const ProjectsPage: React.FC<Props> = ({ data, side }) => {
  const [filter, setFilter] = useState<string>('All');
  const categories = ['All', ...Array.from(new Set(data.projects.map((p) => p.category)))];
  const visible =
    filter === 'All' ? data.projects : data.projects.filter((p) => p.category === filter);

  return (
    <PageFrame pageNumber={4} chapter="CHAPTER IV" title="PROJECT COLLECTION" year={data.year} side={side}>
      {/* Category Filter */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '10px' }}>
        {categories.map((cat) => {
          const active = cat === filter;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className="font-mono-code"
              style={{
                fontSize: '9px',
                padding: '3px 7px',
                border: `1px solid ${active ? '#8b703a' : 'rgba(139,112,58,0.25)'}`,
                background: active ? '#1f1b16' : 'transparent',
                color: active ? '#f6f1e6' : '#4c4338',
                cursor: 'pointer',
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {visible.map((proj) => (
          <div
            key={proj.id}
            style={{
              padding: '9px 11px',
              border: '1px solid rgba(139,112,58,0.22)',
              borderLeft: `3px solid ${proj.accentColor || '#8b703a'}`,
              background: 'rgba(255,255,255,0.48)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '6px' }}>
              <span className="font-editorial" style={{ fontSize: '1.05rem', fontWeight: 700, color: '#1f1b16' }}>
                {proj.name}
              </span>
              <span
                className="font-mono-code"
                style={{
                  fontSize: '9px',
                  padding: '1px 6px',
                  background: proj.status === 'Shipped' ? 'rgba(139,112,58,0.18)' : 'rgba(31,27,22,0.08)',
                  color: '#4c4338',
                }}
              >
                {proj.status}
              </span>
            </div>
            <p style={{ fontSize: '0.72rem', color: '#4c4338', margin: '4px 0 6px', lineHeight: 1.38 }}>
              {proj.description}
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                {proj.technologies.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className="font-mono-code"
                    style={{
                      fontSize: '9px',
                      color: '#786c5c',
                      border: '1px solid rgba(139,112,58,0.2)',
                      padding: '1px 5px',
                    }}
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <span className="font-mono-code" style={{ fontSize: '9px', color: '#8b703a' }}>
                {proj.createdAt}
              </span>
            </div>
          </div>
        ))}
      </div>
    </PageFrame>
  );
};
