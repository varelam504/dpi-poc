import type { FamilyId } from '../types';

export function TechnicalIcon({ familyId }: { familyId: FamilyId }) {
  switch (familyId) {
    case 'CBT':
    case 'CAM':
      return (
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <circle
            cx="40"
            cy="40"
            r="30"
            stroke="var(--on-surface)"
            strokeWidth="3"
            fill="var(--surface-container-low)"
          />
          <circle
            cx="40"
            cy="40"
            r="21"
            stroke="var(--primary)"
            strokeWidth="2.5"
            strokeDasharray="5 3"
          />
          <circle cx="32" cy="34" r="6" fill="var(--secondary)" />
          <circle cx="48" cy="34" r="6" fill="var(--primary)" />
          <circle cx="40" cy="49" r="6" fill="var(--on-surface)" />
        </svg>
      );
    case 'FER':
      return (
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <rect
            x="14"
            y="24"
            width="52"
            height="12"
            rx="4"
            stroke="var(--on-surface)"
            strokeWidth="2.5"
            fill="var(--surface-container-low)"
          />
          <rect
            x="14"
            y="44"
            width="52"
            height="12"
            rx="4"
            stroke="var(--primary)"
            strokeWidth="2.5"
            fill="var(--primary-container)"
          />
          <circle cx="24" cy="30" r="2.5" fill="var(--on-surface)" />
          <circle cx="56" cy="50" r="2.5" fill="var(--primary)" />
        </svg>
      );
    case 'FIB':
      return (
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <path
            d="M12 52 C28 52, 28 28, 44 28 C58 28, 58 46, 70 46"
            stroke="var(--primary)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M12 42 C28 42, 28 18, 44 18 C58 18, 58 36, 70 36"
            stroke="var(--secondary)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="3 4"
          />
          <circle cx="70" cy="46" r="4" fill="var(--primary)" />
          <circle cx="12" cy="52" r="4" fill="var(--on-surface)" />
        </svg>
      );
    case 'TAB':
      return (
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <rect
            x="18"
            y="14"
            width="44"
            height="52"
            rx="6"
            stroke="var(--on-surface)"
            strokeWidth="2.5"
            fill="var(--surface-container-low)"
          />
          <rect x="26" y="24" width="12" height="18" rx="2" fill="var(--primary)" />
          <rect x="42" y="24" width="12" height="18" rx="2" fill="var(--on-surface)" />
          <circle cx="32" cy="54" r="3.5" fill="var(--positive)" />
          <circle cx="48" cy="54" r="3.5" fill="var(--secondary)" />
        </svg>
      );
    case 'TIE':
      return (
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <line
            x1="40"
            y1="14"
            x2="40"
            y2="44"
            stroke="var(--secondary)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <line
            x1="20"
            y1="44"
            x2="60"
            y2="44"
            stroke="var(--on-surface)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <line
            x1="27"
            y1="53"
            x2="53"
            y2="53"
            stroke="var(--on-surface)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="34"
            y1="62"
            x2="46"
            y2="62"
            stroke="var(--on-surface)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'INS':
      return (
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <rect
            x="18"
            y="14"
            width="44"
            height="52"
            rx="8"
            stroke="var(--on-surface)"
            strokeWidth="2.5"
            fill="var(--surface-container-low)"
          />
          <rect
            x="25"
            y="21"
            width="30"
            height="18"
            rx="3"
            fill="var(--primary-container)"
            stroke="var(--primary)"
            strokeWidth="1.5"
          />
          <path
            d="M29 33 A11 11 0 0 1 51 33"
            stroke="var(--primary)"
            strokeWidth="2"
            fill="none"
          />
          <line
            x1="40"
            y1="34"
            x2="47"
            y2="26"
            stroke="var(--secondary)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="30" cy="50" r="3.5" fill="var(--on-surface)" />
          <circle cx="40" cy="50" r="3.5" fill="var(--primary)" />
          <circle cx="50" cy="50" r="3.5" fill="var(--on-surface)" />
        </svg>
      );
    case 'VEH':
      return (
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <path
            d="M12 48 L12 38 L24 38 L32 24 L56 24 L64 38 L68 38 L68 48 Z"
            stroke="var(--on-surface)"
            strokeWidth="2.5"
            fill="var(--surface-container-low)"
            strokeLinejoin="round"
          />
          <path
            d="M35 28 L52 28 L58 38 L31 38 Z"
            fill="var(--primary-container)"
            stroke="var(--primary)"
            strokeWidth="1.5"
          />
          <circle cx="25" cy="52" r="7" fill="var(--on-surface)" />
          <circle cx="25" cy="52" r="3" fill="var(--background)" />
          <circle cx="57" cy="52" r="7" fill="var(--on-surface)" />
          <circle cx="57" cy="52" r="3" fill="var(--background)" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <path
            d="M26 20 L34 28 L28 34 L20 26 A10 10 0 0 0 34 39 L48 53 A5 5 0 0 0 55 46 L41 32 A10 10 0 0 0 26 20 Z"
            stroke="var(--on-surface)"
            strokeWidth="2.5"
            fill="var(--primary-container)"
            strokeLinejoin="round"
          />
          <circle cx="54" cy="24" r="6" stroke="var(--secondary)" strokeWidth="2.5" />
        </svg>
      );
  }
}
