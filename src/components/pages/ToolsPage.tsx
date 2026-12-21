import React from 'react';
import { Cpu, Code2, Layers, Palette, Terminal } from 'lucide-react';
import { PassportData, ToolCategory } from '../../data/passportSchema';
import { PageFrame } from './PageFrame';

interface Props {
  data: PassportData;
  side: 'left' | 'right' | 'single';
}

function getToolIcon(category: ToolCategory) {
  switch (category) {
    case 'AI Model':
      return <Cpu size={14} color="#8b703a" />;
    case 'Language':
      return <Code2 size={14} color="#8b703a" />;
    case 'Framework':
      return <Layers size={14} color="#8b703a" />;
    case 'Design':
      return <Palette size={14} color="#8b703a" />;
    default:
      return <Terminal size={14} color="#8b703a" />;
  }
}

export const ToolsPage: React.FC<Props> = ({ data, side }) => {
  return (
    <PageFrame pageNumber={8} chapter="CHAPTER VIII" title="YOUR FAVORITE TOOLS" year={data.year} side={side}>
      <p style={{ fontSize: '0.75rem', color: '#4c4338', marginBottom: '10px', lineHeight: 1.4 }}>
        The models, languages, and instruments that shaped your craft this year.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {data.tools.map((tool) => (
          <div
            key={tool.name}
            style={{
              padding: '8px 10px',
              border: '1px solid rgba(139,112,58,0.22)',
              background: 'rgba(255,255,255,0.45)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                {getToolIcon(tool.category)}
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#1f1b16' }}>{tool.name}</span>
              </div>
              <span className="font-mono-code" style={{ fontSize: '9px', color: '#8b703a' }}>
                {tool.projectsCount} projects · {tool.usageScore}%
              </span>
            </div>

            <div style={{ height: '4px', background: 'rgba(139,112,58,0.14)', marginBottom: '4px' }}>
              <div
                style={{
                  width: `${Math.min(100, Math.max(0, tool.usageScore))}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #8b703a, #d4af63)',
                }}
              />
            </div>

            <div style={{ fontSize: '0.69rem', color: '#786c5c' }}>{tool.note}</div>
          </div>
        ))}
      </div>
    </PageFrame>
  );
};
