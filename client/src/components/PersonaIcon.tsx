import type { ReactNode } from "react";
import type { PersonaCode } from "../types";

const PATHS: Record<PersonaCode, ReactNode> = {
  ADV: (
    <>
      <path d="M3 19 L9.5 7 L13 13 L15.5 9 L21 19 Z" />
      <path d="M13 13 L15 13.6" />
      <circle cx="17.2" cy="6.4" r="1.1" fill="currentColor" stroke="none" />
    </>
  ),
  RLX: (
    <>
      <circle cx="12" cy="9" r="3.4" />
      <path d="M3 18c1.6-1.6 3.2-1.6 4.8 0s3.2 1.6 4.8 0 3.2-1.6 4.8 0 3.2 1.6 4.8 0" />
    </>
  ),
  CUL: (
    <>
      <path d="M3 9 L12 4 L21 9 Z" />
      <path d="M4.5 9V18M9 9V18M15 9V18M19.5 9V18" />
      <path d="M2.5 19.5h19" />
    </>
  ),
  FOD: (
    <>
      <path d="M6 3v7a2 2 0 0 0 4 0V3M8 10v11" />
      <path d="M16 3c-1.4 0-2.5 1.8-2.5 5s1.1 4.3 2.5 4.3V21" />
    </>
  ),
  LUX: (
    <>
      <path d="M4 9 L8 4h8l4 5-8 11Z" />
      <path d="M4 9h16M8 4l4 5-4 11M16 4l-4 5 4 11" />
    </>
  ),
  BKP: (
    <>
      <path d="M8 8V6a4 4 0 0 1 8 0v2" />
      <path d="M6 8h12a1.5 1.5 0 0 1 1.5 1.5V19A1.5 1.5 0 0 1 18 20.5H6A1.5 1.5 0 0 1 4.5 19V9.5A1.5 1.5 0 0 1 6 8Z" />
      <path d="M9.5 12h5M9.5 15.5h5" />
    </>
  )
};

interface PersonaIconProps {
  code: PersonaCode;
  className?: string;
}

export default function PersonaIcon({ code, className }: PersonaIconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[code] ?? null}
    </svg>
  );
}
