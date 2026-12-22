import { formatDate, formatPrice, STATUS_STEPS, STATUS_STYLES } from '../utils/format.js'

export function StatusBadge({ status }) {
  const s = STATUS_STYLES[status] ?? STATUS_STYLES.pending
  return <span className={`rounded-full px-3 py-1 text-xs font-semibold ${s.className}`}>{s.label}</span>
}

// Progress bar pending -> preparing -> ready -> completed
function StatusTracker({ status }) {
  if (status === 'cancelled') return null
  const current = STATUS_STEPS.indexOf(status)
  return (
    <ol className="mt-4 grid grid-cols-4 gap-1 text-center text-xs">
      {STATUS_STEPS.map((step, i) => (
        <li key={step}>
          <div className={`h-1.5 rounded-full ${i <= current ? 'bg-ember' : 'bg-sand'}`} />
          <span className={`mt-1 block ${i <= current ? 'font-semibold text-charcoal' : 'text-charcoal/50'}`}>
            {STATUS_STYLES[step].label}
          </span>
        </li>
      ))}
    </ol>
  )
}

// One order: lines, total, status. `actions` lets each page add its own buttons.
export default function OrderCard({ order, showCustomer = false, actions, highlight = false }) {
  return (
    <article className={`rounded-2xl bg-white p-5 ring-1 ${highlight ? 'ring-2 ring-ember' : 'ring-sand'}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold">Order #{order.id}</h3>
          <p className="text-sm text-charcoal/60">
            {formatDate(order.createdAt)} · <span className="capitalize">{order.orderType}</span>
          </p>
          {showCustomer && (
            <p className="mt-1 text-sm">
              <span className="font-semibold">{order.customer.name}</span>{' '}
              <span className="text-charcoal/60">· {order.phone}</span>
            </p>
          )}
          {order.address && <p className="text-sm text-charcoal/70">📍 {order.address}</p>}
        </div>
        <StatusBadge status={order.status} />
      </div>

      <ul className="mt-4 space-y-1 text-sm">
        {order.items.map((line, i) => (
          <li key={i} className="flex justify-between gap-4">
            <span>
              {line.quantity} × {line.name}
            </span>
            <span className="text-charcoal/70">{formatPrice(line.unitPrice * line.quantity)}</span>
          </li>
        ))}
      </ul>
      {order.notes && <p className="mt-2 rounded-lg bg-sand/60 px-3 py-2 text-sm">Note: {order.notes}</p>}

      <div className="mt-3 flex items-center justify-between border-t border-sand pt-3">
        <span className="font-semibold">Total</span>
        <span className="font-bold text-ember">{formatPrice(order.total)}</span>
      </div>

      <StatusTracker status={order.status} />
      {actions && <div className="mt-4 flex flex-wrap gap-2">{actions}</div>}
    </article>
  )
}
