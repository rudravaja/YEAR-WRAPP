import React, { useState } from 'react';
import { X, Share2, Copy, Download, FileJson, Check } from 'lucide-react';
import { PassportData, evaluateAchievements } from '../../data/passportSchema';

interface SharePanelProps {
  data: PassportData;
  onExportJson: () => void;
  onClose: () => void;
}

export function downloadSummaryImage(data: PassportData) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 675;
  const ctx = canvas.getContext('2d')!;

  // Luxury dark background
  const bg = ctx.createLinearGradient(0, 0, 1200, 675);
  bg.addColorStop(0, '#161310');
  bg.addColorStop(1, '#0b0a09');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 675);

  ctx.strokeStyle = 'rgba(212, 175, 99, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, 1128, 603);

  ctx.fillStyle = '#d4af63';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText(`BUILDER PASSPORT  ·  ${data.year} SUMMARY`, 72, 92);

  ctx.fillStyle = '#f6f1e6';
  ctx.font = '700 54px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(data.profile.name, 72, 162);

  ctx.fillStyle = '#ecd194';
  ctx.font = 'italic 400 28px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`${data.identity.personality}  —  “${data.identity.achievementTitle}”`, 72, 208);

  const stats = [
    ['APPS BUILT', String(data.stats.appsBuilt)],
    ['APPS SHIPPED', String(data.stats.appsShipped)],
    ['PROMPTS', data.stats.promptsWritten.toLocaleString()],
    ['DAYS ACTIVE', String(data.stats.daysActive)],
  ];

  stats.forEach(([label, val], idx) => {
    const x = 72 + idx * 268;
    const y = 278;
    ctx.fillStyle = 'rgba(212, 175, 99, 0.08)';
    ctx.fillRect(x, y, 240, 150);
    ctx.strokeStyle = 'rgba(212, 175, 99, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, 240, 150);

    ctx.fillStyle = '#d4af63';
    ctx.font = '600 15px "JetBrains Mono", monospace';
    ctx.fillText(label, x + 22, y + 42);

    ctx.fillStyle = '#f6f1e6';
    ctx.font = '700 52px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(val, x + 22, y + 112);
  });

  const earned = evaluateAchievements(data).filter((s) => s.earned).length;
  ctx.fillStyle = '#a89c88';
  ctx.font = '500 18px Inter, sans-serif';
  ctx.fillText(
    `Top Category: ${data.identity.topCategory}   ·   Stamps Earned: ${earned}/6   ·   ID: ${data.profile.passportId}`,
    72,
    515
  );

  ctx.fillStyle = '#d4af63';
  ctx.font = '600 22px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('THIS IS JUST THE BEGINNING.', 72, 585);

  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = `builder-passport-${data.year}-summary.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export const SharePanel: React.FC<SharePanelProps> = ({ data, onExportJson, onClose }) => {
  const [copied, setCopied] = useState(false);
  const earnedStamps = evaluateAchievements(data).filter((s) => s.earned);
  const topAchievement = earnedStamps[earnedStamps.length - 1]?.title || data.identity.achievementTitle;

  const summaryText = [
    `My ${data.year} Builder Passport — ${data.profile.name}`,
    `Archetype: ${data.identity.personality}`,
    `Apps Built: ${data.stats.appsBuilt} | Shipped: ${data.stats.appsShipped} | Prompts: ${data.stats.promptsWritten.toLocaleString()} | Days Active: ${data.stats.daysActive}`,
    `Highlight Achievement: ${topAchievement}`,
  ].join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${data.profile.name}'s ${data.year} Builder Passport`,
          text: summaryText,
        });
      } catch {
        // User cancelled
      }
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        background: 'rgba(6, 5, 4, 0.8)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        style={{
          width: 'min(540px, 100%)',
          background: '#181512',
          border: '1px solid rgba(212, 175, 99, 0.38)',
          borderRadius: '10px',
          padding: '22px',
          boxShadow: '0 28px 80px rgba(0,0,0,0.75)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <h2 className="font-editorial" style={{ fontSize: '1.5rem', color: '#ecd194' }}>
            Share Your {data.year} Passport
          </h2>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#ede4d1', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Personalized Summary Card */}
        <div
          style={{
            padding: '18px',
            border: '1px solid rgba(212, 175, 99, 0.4)',
            background: 'linear-gradient(145deg, #1f1b16, #110f0d)',
            marginBottom: '16px',
          }}
        >
          <div className="font-mono-code" style={{ fontSize: '10px', color: '#d4af63', letterSpacing: '0.14em' }}>
            {data.profile.passportId} · {data.year}
          </div>
          <div className="font-editorial" style={{ fontSize: '1.65rem', fontWeight: 700, color: '#f6f1e6', marginTop: '4px' }}>
            {data.profile.name}
          </div>
          <div style={{ fontSize: '12px', color: '#ecd194', marginBottom: '14px' }}>
            {data.identity.personality} · {topAchievement}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
            {[
              ['Built', data.stats.appsBuilt],
              ['Shipped', data.stats.appsShipped],
              ['Prompts', data.stats.promptsWritten.toLocaleString()],
              ['Days', data.stats.daysActive],
            ].map(([lbl, val]) => (
              <div
                key={String(lbl)}
                style={{
                  padding: '8px',
                  background: 'rgba(212,175,99,0.08)',
                  border: '1px solid rgba(212,175,99,0.2)',
                }}
              >
                <div className="font-mono-code" style={{ fontSize: '9px', color: '#a89c88' }}>{lbl}</div>
                <div className="font-editorial" style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f6f1e6' }}>{val}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          {'share' in navigator && (
            <button
              type="button"
              onClick={handleNativeShare}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '7px',
                padding: '10px',
                background: '#d4af63',
                color: '#14110f',
                border: 'none',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Share2 size={14} /> Native Share
            </button>
          )}

          <button
            type="button"
            onClick={handleCopy}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '7px',
              padding: '10px',
              background: 'rgba(212,175,99,0.16)',
              color: '#ecd194',
              border: '1px solid rgba(212,175,99,0.35)',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied Summary' : 'Copy Summary'}
          </button>

          <button
            type="button"
            onClick={() => downloadSummaryImage(data)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '7px',
              padding: '10px',
              background: 'rgba(212,175,99,0.16)',
              color: '#ecd194',
              border: '1px solid rgba(212,175,99,0.35)',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            <Download size={14} /> Download PNG Card
          </button>

          <button
            type="button"
            onClick={onExportJson}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '7px',
              padding: '10px',
              background: 'transparent',
              color: '#ede4d1',
              border: '1px solid rgba(212,175,99,0.25)',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            <FileJson size={14} /> Export JSON Data
          </button>
        </div>

        <p style={{ fontSize: '11px', color: '#786c5c', marginTop: '12px', textAlign: 'center' }}>
          All passport data stays local in your browser unless you choose to export or share it.
        </p>
      </div>
    </div>
  );
};
