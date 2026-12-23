// − 2 +   used on dish cards, the dish page, the cart and the party plan.
export default function QuantityStepper({ name, value, onChange, max = 50, className = '' }) {
  const button = 'grid h-11 w-11 place-items-center text-xl hover:text-sumac disabled:opacity-30'
  return (
    <div className={`flex items-center justify-between rounded-lg bg-white ring-1 ring-ink/20 ${className}`}>
      <button type="button" aria-label={`Decrease ${name}`} onClick={() => onChange(value - 1)} className={button}>
        −
      </button>
      <span aria-live="polite" className="min-w-8 text-center font-semibold">
        <span key={value} className="inline-block animate-pop">{value}</span>
      </span>
      <button type="button" aria-label={`Increase ${name}`} disabled={value >= max} onClick={() => onChange(value + 1)} className={button}>
        +
      </button>
    </div>
  )
}
