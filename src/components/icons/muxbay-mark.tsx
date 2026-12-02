import { useId } from 'react';
import { cn } from '@/lib/utils';

interface IMuxbayMarkProps {
  size?: number;
  className?: string;
}

const MuxbayMark = ({ size = 20, className }: IMuxbayMarkProps) => {
  const uid = useId().replace(/:/g, '');
  const borderGradId = `mb-border-${uid}`;
  const bgGradId = `mb-bg-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('shrink-0', className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgGradId} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0a1220" />
          <stop offset="100%" stopColor="#101d30" />
        </linearGradient>
        <linearGradient id={borderGradId} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="55%" stopColor="#0ea5e9" />
          <stop offset="100%" stopColor="#2dd4bf" />
        </linearGradient>
      </defs>

      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="7.5"
        fill={`url(#${bgGradId})`}
        stroke={`url(#${borderGradId})`}
        strokeWidth="1.5"
      />

      {/* Left primary pane */}
      <rect
        x="5"
        y="5.5"
        width="10.5"
        height="21"
        rx="2.5"
        fill="#0ea5e9"
        fillOpacity="0.16"
        stroke="#38bdf8"
        strokeOpacity="0.65"
        strokeWidth="1"
      />

      {/* Top-right pane */}
      <rect
        x="17.5"
        y="5.5"
        width="9.5"
        height="9.5"
        rx="2.5"
        fill="#22d3ee"
        fillOpacity="0.24"
        stroke="#22d3ee"
        strokeOpacity="0.85"
        strokeWidth="1"
      />

      {/* Bottom-right pane */}
      <rect
        x="17.5"
        y="17"
        width="9.5"
        height="9.5"
        rx="2.5"
        fill="#2dd4bf"
        fillOpacity="0.18"
        stroke="#2dd4bf"
        strokeOpacity="0.7"
        strokeWidth="1"
      />

      {/* Prompt chevron & cursor in left pane */}
      <path
        d="M7.6 13.4L10.3 15.8L7.6 18.2"
        stroke="#e0f7ff"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        x1="11.1"
        y1="18.2"
        x2="13.4"
        y2="18.2"
        stroke="#22d3ee"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
};

export default MuxbayMark;
