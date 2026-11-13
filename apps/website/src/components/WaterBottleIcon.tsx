import React from 'react';

/** Blue water bottle sign: used on the waiter panel (requests) and the customer's peeking bottle. */
export const WaterBottleIcon: React.FC<{ className?: string; capColor?: string }> = ({ className, capColor = '#0369a1' }) => (
  <svg viewBox="0 0 44 64" className={className} aria-hidden>
    <defs>
      <linearGradient id="wbiWater" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#7dd3fc" />
        <stop offset="100%" stopColor="#0284c7" />
      </linearGradient>
    </defs>
    <rect x="16" y="1" width="12" height="7" rx="2" fill={capColor} />
    <rect x="17" y="8" width="10" height="5" rx="1.5" fill="#e0f2fe" stroke="#bae6fd" />
    <path d="M17 13 C8 17 6 22 6 30 V54 C6 59 9 62 14 62 H30 C35 62 38 59 38 54 V30 C38 22 36 17 27 13 Z" fill="#f0f9ff" stroke="#7dd3fc" strokeWidth="1.2" />
    <path d="M7 31 C13 28 18 34 23 31 C28 28 33 33 37 30 V54 C37 58.5 34.5 61 30 61 H14 C9.5 61 7 58.5 7 54 Z" fill="url(#wbiWater)" opacity="0.95" />
    <rect x="9" y="38" width="26" height="11" rx="3" fill="#fff" opacity="0.92" />
    <text x="22" y="46.2" textAnchor="middle" fontSize="6.4" fontWeight="800" fill="#0369a1" fontFamily="ui-sans-serif, system-ui, sans-serif">WATER</text>
    <path d="M11 24 V50" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
  </svg>
);
