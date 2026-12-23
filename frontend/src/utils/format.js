export function formatPrice(value) {
  return `$${Number(value).toFixed(2)}`
}

export function formatDate(value) {
  return new Date(value).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatDay(value) {
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

// Calendar days travel as "2027-01-03". They are handled in UTC so that the
// visitor's own time zone can never move them to the day before.
const asUtc = (date) => new Date(`${date}T00:00:00Z`)

export function formatCalendarDay(date) {
  return asUtc(date).toLocaleDateString('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' })
}

export function formatWeekday(date) {
  return asUtc(date).toLocaleDateString('en-GB', { timeZone: 'UTC', weekday: 'short' })
}

export function addDays(date, days) {
  const d = asUtc(date)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export function todayInBeirut() {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Beirut' })
}

// "19:30" -> "7:30 PM"
export function formatTime(time) {
  const [hours, minutes] = time.split(':')
  return `${Number(hours) % 12 || 12}:${minutes} ${Number(hours) < 12 ? 'AM' : 'PM'}`
}

export const BOOKING_LABELS = { confirmed: 'Confirmed', seated: 'Seated', cancelled: 'Cancelled' }

// Colour + label for each order status, shared by customer and admin pages.
export const STATUS_STYLES = {
  pending: { label: 'Pending', className: 'bg-amber-100 text-amber-800' },
  preparing: { label: 'Preparing', className: 'bg-sky-100 text-sky-800' },
  ready: { label: 'Ready', className: 'bg-lime-100 text-lime-800' },
  completed: { label: 'Completed', className: 'bg-thyme/15 text-thyme' },
  cancelled: { label: 'Cancelled', className: 'bg-ink/10 text-ink/70' },
}

export const STATUS_STEPS = ['pending', 'preparing', 'ready', 'completed']
