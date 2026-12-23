import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { api } from '../../api/client.js'
import { BOOKING_LABELS, formatCalendarDay, formatTime, todayInBeirut } from '../../utils/format.js'

export default function MyBookings() {
  const bookedId = useLocation().state?.bookedId
  const [bookings, setBookings] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/reservations/mine')
      .then((data) => setBookings(data.reservations))
      .catch((err) => setError(err.message))
  }, [])

  async function cancel(booking) {
    if (!window.confirm(`Cancel your table on ${formatCalendarDay(booking.date)}?`)) return
    try {
      const { reservation } = await api(`/reservations/${booking.id}/status`, { method: 'PATCH', body: { status: 'cancelled' } })
      setBookings((prev) => prev.map((b) => (b.id === reservation.id ? reservation : b)))
    } catch (err) {
      setError(err.message)
    }
  }

  const today = todayInBeirut()

  return (
    <div className="space-y-6">
      {bookings?.some((b) => b.id === bookedId && b.status === 'confirmed') && <p role="status" className="rounded-lg bg-lemon px-4 py-3 font-medium">Your table is booked. See you soon!</p>}
      {error && <p role="alert" className="rounded-lg bg-sumac/10 px-4 py-3 text-sumac">{error}</p>}
      {bookings?.length === 0 && <p>You have no table bookings.</p>}
      {bookings?.length > 0 && (
        <ul className="divide-y divide-sesame rounded-xl bg-white ring-1 ring-sesame">
          {bookings.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 p-5">
              <div className="min-w-48 flex-1">
                <p className="font-semibold">{formatCalendarDay(b.date)} at {formatTime(b.time)}</p>
                <p className="text-sm text-ink/75">
                  {b.guests} {b.guests === 1 ? 'guest' : 'guests'}
                  {b.notes && <>, note: {b.notes}</>}
                </p>
              </div>
              <span className="text-sm font-semibold">{BOOKING_LABELS[b.status]}</span>
              {b.status === 'confirmed' && b.date >= today && (
                <button type="button" onClick={() => cancel(b)} className="rounded-lg px-4 py-2 text-sm font-semibold ring-1 ring-ink/20 hover:bg-sesame">
                  Cancel booking
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <Link to="/book" className="inline-block rounded-lg bg-sumac px-6 py-3 font-semibold text-white hover:bg-sumac-dark">Book a table</Link>
    </div>
  )
}
