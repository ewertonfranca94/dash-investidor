export function InfoIcon({ title }: { title: string }) {
  return (
    <span className="inline-flex items-center ml-1 text-gray-400" title={title} aria-label={title}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
        <line x1="12" y1="10" x2="12" y2="16" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="12" cy="7" r="1" fill="currentColor" />
      </svg>
    </span>
  )
}
