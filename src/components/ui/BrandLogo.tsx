import React from 'react';

interface BrandLogoProps {
  size?: number;
  variant?: 'main' | 'gallery';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 32, variant = 'main' }) => {
  const isGallery = variant === 'gallery';
  const accent = isGallery ? '#A78BFA' : '#F76B26';
  const accentLight = isGallery ? '#DDD6FE' : '#FF9E6D';
  const uid = isGallery ? 'g' : 'm';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{
        flexShrink: 0,
        filter: isGallery
          ? 'drop-shadow(0 2px 10px rgba(167, 139, 250, 0.28))'
          : 'drop-shadow(0 2px 10px rgba(247, 107, 38, 0.28))',
      }}
    >
      <defs>
        <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E1E24" />
          <stop offset="100%" stopColor="#0E0E11" />
        </linearGradient>
        <linearGradient id={`tri-${uid}`} x1="18" y1="16" x2="46" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={accentLight} />
          <stop offset="100%" stopColor={accent} />
        </linearGradient>
      </defs>

      {/* Dark obsidian badge with crisp accent hairline */}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="15"
        fill={`url(#bg-${uid})`}
        stroke={accent}
        strokeWidth="1.75"
        strokeOpacity="0.78"
      />
      <rect
        x="5.5"
        y="5.5"
        width="53"
        height="53"
        rx="12"
        stroke="#FFFFFF"
        strokeWidth="0.6"
        strokeOpacity="0.1"
      />

      {/* Clean architectural M + Meetanshi geometric triangle */}
      <path
        d="M16 44V21L26.5 34.5L32 27.5L37.5 34.5L48 21V44"
        stroke="#FFFFFF"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M32 34L38.5 45H25.5L32 34Z"
        fill={`url(#tri-${uid})`}
      />
    </svg>
  );
};
