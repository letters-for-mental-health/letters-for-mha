/** Flat envelope, drawn to sit with the cranes. */
export function Envelope({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 40" className={className} aria-hidden="true">
      <rect x="1" y="1" width="58" height="38" rx="2" fill="#FBF7EE" />
      <path d="M2 3 L30 23 L58 3" fill="none" stroke="#22372A" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="30" cy="23" r="3.4" fill="#5D8E67" />
    </svg>
  );
}
