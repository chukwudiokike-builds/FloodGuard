export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="var(--primary-foreground)" />
      <path
        d="M16 5.5c3.6 4.4 6.5 8 6.5 11.7a6.5 6.5 0 0 1-13 0c0-3.7 2.9-7.3 6.5-11.7Z"
        fill="var(--primary)"
      />
      <path
        d="M8 25.5h16"
        stroke="var(--primary)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
