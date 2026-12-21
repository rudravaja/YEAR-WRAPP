import React from 'react';

interface BrandLogoProps {
  size?: number;
  variant?: 'main' | 'gallery';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 30, variant = 'main' }) => {
  const isGallery = variant === 'gallery';
  const accent = isGallery ? '#A78BFA' : '#F76B26';
  const uid = isGallery ? 'g' : 'm';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="14"
        fill="#18181C"
        stroke="rgba(255, 255, 255, 0.14)"
        strokeWidth="1.5"
      />
      <path
        d="M16 44V21L26.5 34.5L32 27.5L37.5 34.5L48 21V44"
        stroke="#FFFFFF"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        id={`tri-${uid}`}
        d="M32 34L38.5 45H25.5L32 34Z"
        fill={accent}
      />
    </svg>
  );
};
