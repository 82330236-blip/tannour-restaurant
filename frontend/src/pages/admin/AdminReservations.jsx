import { useCallback, useEffect, useState } from 'react'
import { api } from '../../api/client.js'
import { BOOKING_LABELS, formatCalendarDay, formatTime } from '../../utils/format.js'

export default function AdminReservations() {
  const [bookings, setBookings] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(
    () =>
      api('/reservations')
        .then((data) => {
          setBookings(data.reservations)
          setError('')
        })
        .catch((err) => setError(err.message)),
    [],
  )

  useEffect(() => {
    load()
    const timer = setInterval(load, 30000)
    return () => clearInterval(timer)
  }, [load])

  async function setStatus(booking, status) {
    if (status === 'cancelled' && !window.confirm(`Cancel the table of ${booking.customer.name}?`)) return
    try {
      const { reservation } = await api(`/reservations/${booking.id}/status`, { method: 'PATCH', body: { status } })
      setBookings((prev) => prev.map((b) => (b.id === reservation.id ? reservation : b)))
    } catch (err) {
      setError(err.message)
    }
  }

  // One list per day. The API already sorts by date and time.
  const days = [...new Set(bookings?.map((b) => b.date))]

  return (
    <div>
      <h1 className="text-5xl">Table bookings</h1>
      <p className="mt-1 text-ink/75">Today and later.</p>
      {error && <p role="alert" className="mt-6 rounded-lg bg-sumac/10 px-4 py-3 text-sumac">{error}</p>}
      {bookings === null && !error && <p className="py-16 text-center text-ink/70">Loading…</p>}
      {bookings?.length === 0 && <p className="py-16 text-center text-ink/70">No bookings yet.</p>}

      {days.map((day) => {
        const list = bookings.filter((b) => b.date === day)
        const guests = list.filter((b) => b.status !== 'cancelled').reduce((sum, b) => sum + b.guests, 0)
        return (
          <section key={day} className="mt-8">
            <h2 className="flex items-baseline justify-between text-2xl">
              {formatCalendarDay(day)}
              <span className="font-sans text-sm text-ink/75">{guests} {guests === 1 ? 'guest' : 'guests'}</span>
            </h2>
            <ul className="mt-3 divide-y divide-sesame rounded-xl bg-white ring-1 ring-sesame">
              {list.map((b) => (
                <li key={b.id} className={`flex flex-wrap items-center gap-x-5 gap-y-2 p-4 ${b.status === 'cancelled' ? 'text-ink/60' : ''}`}>
                  <span className="w-20 font-semibold">{formatTime(b.time)}</span>
                  <div className="min-w-40 flex-1">
                    <p className="font-semibold">{b.customer.name}, {b.guests} {b.guests === 1 ? 'guest' : 'guests'}</p>
                    <p className="text-sm text-ink/75">
                      {b.phone}
                      {b.notes && <>, note: {b.notes}</>}
                    </p>
                  </div>
                  {b.status === 'confirmed' ? (
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setStatus(b, 'seated')} className="rounded-lg bg-thyme px-4 py-2 text-sm font-semibold text-flour hover:bg-ink">
                        Mark seated
                      </button>
                      <button type="button" onClick={() => setStatus(b, 'cancelled')} className="rounded-lg px-4 py-2 text-sm font-semibold ring-1 ring-ink/20 hover:bg-sesame">
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <span className="text-sm font-semibold">{BOOKING_LABELS[b.status]}</span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
