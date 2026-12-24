import React from 'react';

/**
 * Geometric CampusIQ wordmark emblem (24x24 grid-aligned stroke mark).
 */
const BrandMark = ({ size = 22 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    style={{ flexShrink: 0 }}
  >
    <rect
      x="2"
      y="2"
      width="20"
      height="20"
      rx="5"
      fill="var(--brand-mark-bg, #18181B)"
    />
    <path
      d="M14.5 7.5H9.75C8.50736 7.5 7.5 8.50736 7.5 9.75V14.25C7.5 15.4926 8.50736 16.5 9.75 16.5H14.5"
      stroke="var(--brand-mark-fg, #FAFAFA)"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="15.75" cy="12" r="1.75" fill="#22C55E" />
  </svg>
);

export default BrandMark;
