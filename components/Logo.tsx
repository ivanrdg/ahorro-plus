/** Cuadro mandarina con un «+»: la marca de Ahorro+. */
export default function Logo({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <rect width="32" height="32" rx="9" fill="var(--color-acento)" />
      <path d="M16 9.5v13M9.5 16h13" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}
