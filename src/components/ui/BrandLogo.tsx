import React from 'react';

interface BrandLogoProps {
  size?: number;
  variant?: 'main' | 'gallery';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 30, variant = 'main' }) => {
  const isGallery = variant === 'gallery';
  const accentPrimary = isGallery ? '#ddd6fe' : '#f7e7be';
  const accentMid = isGallery ? '#a78bfa' : '#d4af63';
  const accentDeep = isGallery ? '#6d28d9' : '#9e7832';
  const badgeBgStart = isGallery ? '#181424' : '#1d1814';
  const badgeBgEnd = isGallery ? '#0c0a12' : '#0d0b09';
  const uid = isGallery ? 'gallery' : 'main';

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
          ? 'drop-shadow(0 2px 10px rgba(167, 139, 250, 0.25))'
          : 'drop-shadow(0 2px 10px rgba(212, 175, 99, 0.22))',
      }}
    >
      <defs>
        <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={badgeBgStart} />
          <stop offset="100%" stopColor={badgeBgEnd} />
        </linearGradient>
        <linearGradient id={`gold-${uid}`} x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={accentPrimary} />
          <stop offset="50%" stopColor={accentMid} />
          <stop offset="100%" stopColor={accentDeep} />
        </linearGradient>
        <linearGradient id={`soft-${uid}`} x1="16" y1="16" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={accentPrimary} stopOpacity="0.9" />
          <stop offset="100%" stopColor={accentMid} stopOpacity="0.35" />
        </linearGradient>
      </defs>

      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="15"
        fill={`url(#bg-${uid})`}
        stroke={`url(#gold-${uid})`}
        strokeWidth="1.6"
        strokeOpacity="0.72"
      />
      <rect
        x="5.5"
        y="5.5"
        width="53"
        height="53"
        rx="12"
        stroke={accentMid}
        strokeWidth="0.65"
        strokeOpacity="0.24"
      />

      <path
        d="M32 20.5C27.5 17.6 21.2 17.2 15.5 19.2C14.7 19.5 14.2 20.2 14.2 21V44.2C14.2 45.2 15.1 45.9 16.1 45.6C21.4 43.9 27.3 44.3 32 47"
        stroke={`url(#gold-${uid})`}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M32 20.5C36.5 17.6 42.8 17.2 48.5 19.2C49.3 19.5 49.8 20.2 49.8 21V44.2C49.8 45.2 48.9 45.9 47.9 45.6C42.6 43.9 36.7 44.3 32 47"
        stroke={`url(#gold-${uid})`}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <line
        x1="32"
        y1="20.5"
        x2="32"
        y2="47"
        stroke={`url(#soft-${uid})`}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <ellipse cx="32" cy="25.5" rx="3.2" ry="1.35" stroke={accentPrimary} strokeWidth="1.3" />
      <ellipse cx="32" cy="33.5" rx="3.2" ry="1.35" stroke={accentMid} strokeWidth="1.3" />
      <ellipse cx="32" cy="41.5" rx="3.2" ry="1.35" stroke={accentDeep} strokeWidth="1.3" />

      <line
        x1="18.5"
        y1="26"
        x2="26.5"
        y2="26.6"
        stroke={accentMid}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />
      <line
        x1="18.5"
        y1="31.5"
        x2="25.5"
        y2="32"
        stroke={accentMid}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.35"
      />
      <line
        x1="37.5"
        y1="26.6"
        x2="45.5"
        y2="26"
        stroke={accentMid}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />

      <path
        d="M42.5 31.5L43.4 34.1L46 35L43.4 35.9L42.5 38.5L41.6 35.9L39 35L41.6 34.1L42.5 31.5Z"
        fill={accentPrimary}
      />
    </svg>
  );
};
