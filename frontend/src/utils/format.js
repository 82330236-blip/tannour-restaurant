export function formatPrice(value) {
  return `$${Number(value).toFixed(2)}`
}

export function formatDate(value) {
  return new Date(value).toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Colour + label for each order status, shared by customer and admin pages.
export const STATUS_STYLES = {
  pending: { label: 'Pending', className: 'bg-amber-100 text-amber-800' },
  preparing: { label: 'Preparing', className: 'bg-sky-100 text-sky-800' },
  ready: { label: 'Ready', className: 'bg-lime-100 text-lime-800' },
  completed: { label: 'Completed', className: 'bg-olive/15 text-olive' },
  cancelled: { label: 'Cancelled', className: 'bg-charcoal/10 text-charcoal/60' },
}

export const STATUS_STEPS = ['pending', 'preparing', 'ready', 'completed']
