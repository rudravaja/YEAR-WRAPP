import React from 'react';

interface BrandLogoProps {
  size?: number;
  variant?: 'main' | 'gallery';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 22, variant = 'main' }) => {
  const accent = variant === 'gallery' ? '#A78BFA' : '#F76B26';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      {/* Clean UI/UX Layers + Design Node Icon (no outer box) */}
      <path
        d="M12 2.5L21 7.2L12 11.9L3 7.2L12 2.5Z"
        stroke={accent}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3 12L12 16.7L21 12"
        stroke="#FFFFFF"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3 16.8L12 21.5L21 16.8"
        stroke="rgba(255, 255, 255, 0.65)"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
