// Small inline icons, coloured by the text colour around them.
export function Star({ filled, className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill={filled ? 'var(--color-lemon)' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z" />
    </svg>
  )
}

export function Heart({ filled, className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M12 20s-7.5-4.6-9-9.2C2 7.500 4.200 5 7 5c2 0 3.800 1 5 3 1.200-2 3-3 5-3 2.800 0 5 2.500 4 5.800C19.500 15.400 12 20 12 20z" />
    </svg>
  )
}
