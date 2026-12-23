import { Link } from 'react-router-dom'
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
          <div className={`h-1.5 rounded-full ${i <= current ? 'bg-sumac' : 'bg-sesame'} ${i === current && status !== 'completed' ? 'animate-pulse' : ''}`} />
          <span className={`mt-1 block ${i <= current ? 'font-semibold text-ink' : 'text-ink/70'}`}>
            {STATUS_STYLES[step].label}
          </span>
        </li>
      ))}
    </ol>
  )
}

// One order: lines, total, status. `linkDishes` adds a link to review each dish. `actions` lets each page add its own buttons.
export default function OrderCard({ order, showCustomer = false, linkDishes = false, actions, highlight = false }) {
  return (
    <article className={`rounded-xl bg-white p-5 ring-1 ${highlight ? 'ring-2 ring-sumac' : 'ring-sesame'}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold">Order #{order.id}</h3>
          <p className="text-sm text-ink/70">
            {formatDate(order.createdAt)} · <span className="capitalize">{order.orderType}</span>
          </p>
          {showCustomer && (
            <p className="mt-1 text-sm">
              <span className="font-semibold">{order.customer.name}</span>{' '}
              <span className="text-ink/70">· {order.phone}</span>
            </p>
          )}
          {order.address && <p className="text-sm text-ink/70">Deliver to: {order.address}</p>}
        </div>
        <StatusBadge status={order.status} />
      </div>

      <ul className="mt-4 space-y-1 text-sm">
        {order.items.map((line, i) => (
          <li key={i} className="flex justify-between gap-4">
            <span>
              {line.quantity} × {line.name}
              {linkDishes && line.menuItemId && (
                <Link to={`/menu/${line.menuItemId}`} className="ml-3 font-semibold text-sumac hover:underline">Review</Link>
              )}
            </span>
            <span className="text-ink/70">{formatPrice(line.unitPrice * line.quantity)}</span>
          </li>
        ))}
      </ul>
      {order.notes && <p className="mt-2 rounded-lg bg-sesame/60 px-3 py-2 text-sm">Note: {order.notes}</p>}

      <div className="mt-3 flex items-center justify-between border-t border-sesame pt-3">
        <span className="font-semibold">Total</span>
        <span className="font-bold text-sumac">{formatPrice(order.total)}</span>
      </div>

      <StatusTracker status={order.status} />
      {actions && <div className="mt-4 flex flex-wrap gap-2">{actions}</div>}
    </article>
  )
}
