import React from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { PassportData } from '../../data/passportSchema';
import { PHOTO_STORY_DATA } from '../../data/photoStoryData';
import { PageFrame } from './PageFrame';

interface PhotoStoryPageProps {
  data: PassportData;
  onOpenGallery?: () => void;
}

export const PhotoStoryPage: React.FC<PhotoStoryPageProps> = ({ data, onOpenGallery }) => {
  const featured =
    PHOTO_STORY_DATA.photos.find((p) => p.id === PHOTO_STORY_DATA.featuredPhotoId) ||
    PHOTO_STORY_DATA.photos[0];

  return (
    <PageFrame
      pageNumber={12}
      chapter={PHOTO_STORY_DATA.chapter}
      title={PHOTO_STORY_DATA.title}
      side="right"
      year={data.year}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: '100%' }}>
        <div>
          <span
            style={{
              display: 'inline-block',
              padding: '4px 10px',
              borderRadius: '999px',
              background: 'rgba(167, 139, 250, 0.16)',
              color: '#5B3CC4',
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '0.1em',
            }}
          >
            {PHOTO_STORY_DATA.subtitle}
          </span>
          <h2 style={{ margin: '8px 0 6px', fontSize: '24px', color: '#24232B' }}>
            {PHOTO_STORY_DATA.title}
          </h2>
          <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.5, color: '#5A5A6B' }}>
            {PHOTO_STORY_DATA.description}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenGallery}
          style={{
            position: 'relative',
            border: '1px solid rgba(167, 139, 250, 0.4)',
            borderRadius: '14px',
            padding: '8px',
            background: '#FFFDF8',
            cursor: 'pointer',
            textAlign: 'left',
            boxShadow: '0 10px 26px rgba(36, 35, 43, 0.08)',
          }}
        >
          <img
            src={featured.src}
            alt={featured.title}
            style={{
              width: '100%',
              aspectRatio: '1200 / 840',
              objectFit: 'cover',
              borderRadius: '10px',
              display: 'block',
            }}
          />
          <div
            style={{
              marginTop: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '11px',
              color: '#24232B',
              fontWeight: 600,
            }}
          >
            <span>{featured.title}</span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '3px 9px',
                borderRadius: '999px',
                background: 'rgba(167, 139, 250, 0.16)',
                color: '#5B3CC4',
              }}
            >
              <Sparkles size={11} />
              Explore Gallery
              <ArrowUpRight size={12} />
            </span>
          </div>
        </button>

        <blockquote
          style={{
            margin: 0,
            padding: '10px 14px',
            borderLeft: '3px solid #A78BFA',
            background: 'rgba(255, 240, 194, 0.45)',
            borderRadius: '0 10px 10px 0',
            fontSize: '12px',
            fontStyle: 'italic',
            color: '#24232B',
          }}
        >
          “{PHOTO_STORY_DATA.quote}”
        </blockquote>
      </div>
    </PageFrame>
  );
};
