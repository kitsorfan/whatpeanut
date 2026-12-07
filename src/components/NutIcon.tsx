import type { ReactNode } from 'react';
import type { NutId } from '../lib/nuts';

const INK = '#2b3d22';

/** Tiny flat nut drawings for the picker chips (there is no emoji for most nuts). */
export function NutIcon({ type, size = 28 }: { type: NutId; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true" className="nut-icon">
      {ICONS[type]}
    </svg>
  );
}

const ICONS: Record<NutId, ReactNode> = {
  peanut: (
    <g transform="rotate(-35 14 14)">
      <circle cx="14" cy="8.5" r="6.4" fill={INK} />
      <circle cx="14" cy="19" r="7" fill={INK} />
      <circle cx="14" cy="8.5" r="5" fill="#dcb179" />
      <circle cx="14" cy="19" r="5.6" fill="#dcb179" />
      <path d="M11 7.5h6M10.5 18h7M10.5 21h7" stroke="#b98a52" strokeWidth="1.1" strokeLinecap="round" />
    </g>
  ),
  pistachio: (
    <g transform="rotate(20 14 14)">
      <ellipse cx="14" cy="15" rx="7.5" ry="10.5" fill="#efe0bf" stroke={INK} strokeWidth="1.5" />
      <ellipse cx="14" cy="11" rx="3.2" ry="6.5" fill="#8cc152" stroke={INK} strokeWidth="1.2" />
      <path d="M12.6 8.5c.8.6 1.6.6 2.6-.2" stroke="#7b4a5a" strokeWidth="1.4" strokeLinecap="round" fill="none" />
    </g>
  ),
  almond: (
    <g transform="rotate(25 14 14)">
      <path d="M14 2.5C20.5 9 22 17.5 14 25.5 6 17.5 7.5 9 14 2.5Z" fill="#c88a55" stroke={INK} strokeWidth="1.5" />
      <path d="M14 6c-1 4-1 10 0 16" stroke="#a5683a" strokeWidth="1.1" fill="none" strokeLinecap="round" />
    </g>
  ),
  walnut: (
    <g>
      <circle cx="14" cy="14" r="10.5" fill="#b88a5a" stroke={INK} strokeWidth="1.5" />
      <path d="M14 3.5v21" stroke={INK} strokeWidth="1.3" />
      <path
        d="M7 9c2 1 2 3 0 4s0 3 2 4M21 9c-2 1-2 3 0 4s0 3-2 4M9.5 20c1 1.5 3 1.5 3 0M18.5 7c-1-1.5-3-1.5-3 0"
        stroke="#7a5530"
        strokeWidth="1.2"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  ),
  hazelnut: (
    <g>
      <path d="M14 3c7 4.5 9.5 12 8.5 18H5.5C4.5 15 7 7.5 14 3Z" fill="#8d552d" stroke={INK} strokeWidth="1.5" />
      <path d="M5.3 20.5h17.4a8.7 4.5 0 0 1-17.4 0Z" fill="#dcc097" stroke={INK} strokeWidth="1.5" />
      <path d="M11 7c-1.5 3-2 7-1.5 10M16 6.5c1.3 3 1.8 7 1.5 10.5" stroke="#6e3f1f" strokeWidth="1" fill="none" />
    </g>
  ),
  custom: (
    <g>
      <rect x="3" y="3" width="22" height="22" rx="7" fill="#c7e59f" stroke={INK} strokeWidth="1.5" />
      <path
        d="M10.8 11a3.2 3.2 0 1 1 4.6 2.9c-.9.5-1.4 1.1-1.4 2.1v.6"
        stroke={INK}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="14" cy="20.3" r="1.3" fill={INK} />
    </g>
  ),
};
