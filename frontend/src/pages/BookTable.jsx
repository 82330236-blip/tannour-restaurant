import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import FormField, { inputClass } from '../components/FormField.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../api/client.js'
import { addDays, formatCalendarDay, formatTime, todayInBeirut } from '../utils/format.js'

export default function BookTable() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const today = todayInBeirut()
  const [form, setForm] = useState({ date: addDays(today, 1), guests: '2', time: '', phone: null, notes: '' })
  // Until the customer types, show the number saved in their profile (it can arrive after the page).
  const phone = form.phone ?? user?.phone ?? ''
  // The free times, together with the date and guests they were loaded for.
  const [loaded, setLoaded] = useState({ key: '', slots: [], error: '' })
  const [version, setVersion] = useState(0)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const key = `date=${form.date}&guests=${form.guests}`
  const loading = loaded.key !== key

  useEffect(() => {
    let current = true // ignore a slow answer for a date that is no longer selected
    api(`/reservations/availability?${key}`)
      .then((data) => current && setLoaded({ key, slots: data.slots, error: '' }))
      .catch((err) => current && setLoaded({ key, slots: [], error: err.fieldErrors().date ?? err.message }))
    return () => {
      current = false
    }
  }, [key, version])

  // A new date or party size can make the chosen time impossible, so it is cleared.
  const handleChange = (e) => {
    const { name, value } = e.target
    setForm({ ...form, [name]: value, ...(name === 'date' || name === 'guests' ? { time: '' } : {}) })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    setErrors({})
    if (!form.time) return setErrors({ time: 'Choose a time' })
    setBusy(true)
    try {
      const { reservation } = await api('/reservations', { method: 'POST', body: { ...form, phone, guests: Number(form.guests) } })
      navigate('/account?tab=bookings', { state: { bookedId: reservation.id } })
    } catch (err) {
      const fields = err.fieldErrors()
      setErrors(fields)
      if (!Object.keys(fields).length) setMessage(err.message)
      if (err.status === 409) {
        setForm((prev) => ({ ...prev, time: '' }))
        setVersion((v) => v + 1)
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader title="Book a table" arabic="احجز طاولة" subtitle="We keep your table for two hours. For more than 12 guests, send us a message." />
      <form onSubmit={handleSubmit} noValidate className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <div className="grid max-w-lg grid-cols-2 gap-4">
            <FormField label="Date" name="date" type="date" min={today} max={addDays(today, 60)} value={form.date} onChange={handleChange} error={errors.date} />
            <FormField label="Guests" error={errors.guests}>
              <select name="guests" value={form.guests} onChange={handleChange} className={inputClass}>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>{n} {n === 1 ? 'guest' : 'guests'}</option>
                ))}
              </select>
            </FormField>
          </div>

          <fieldset aria-busy={loading}>
            <legend className="text-sm font-medium">Time</legend>
            {loaded.error && !loading ? (
              <p role="alert" className="mt-2 text-sumac">{loaded.error}</p>
            ) : (
              <div className={`mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6 ${loading ? 'opacity-50' : ''}`}>
                {loaded.slots.map(({ time, available }) => (
                  <label
                    key={time}
                    className={`grid h-11 place-items-center rounded-lg text-sm font-semibold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${
                      !available
                        ? 'cursor-not-allowed bg-sesame/60 text-ink/60 line-through'
                        : form.time === time
                          ? 'bg-thyme text-flour'
                          : 'cursor-pointer bg-white ring-1 ring-ink/20 hover:bg-sesame'
                    }`}
                  >
                    <input
                      type="radio"
                      name="time"
                      value={time}
                      checked={form.time === time}
                      disabled={!available || loading}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    {formatTime(time)}
                    {!available && <span className="sr-only"> (not available)</span>}
                  </label>
                ))}
              </div>
            )}
            {errors.time && <p role="alert" className="mt-2 text-sm text-sumac">{errors.time}</p>}
            {!loading && loaded.slots.length > 0 && loaded.slots.every((s) => !s.available) && (
              <p className="mt-2">No free table that day. Try another date.</p>
            )}
          </fieldset>
        </div>

        <aside className="h-fit space-y-4 rounded-xl bg-white p-6 ring-1 ring-sesame">
          <h2 className="text-3xl">Your table</h2>
          <p>
            {form.guests} {form.guests === '1' ? 'guest' : 'guests'}
            {form.date && <>, {formatCalendarDay(form.date)}</>}
            {form.time && <> at {formatTime(form.time)}</>}
          </p>
          {user ? (
            <>
              <FormField label="Phone" name="phone" type="tel" value={phone} onChange={handleChange} error={errors.phone} />
              <FormField label="Notes (optional)" as="textarea" rows="2" maxLength="300" name="notes" value={form.notes} onChange={handleChange} error={errors.notes} />
              {message && <p role="alert" className="text-sm text-sumac">{message}</p>}
              <button type="submit" disabled={busy} className="w-full rounded-lg bg-sumac px-6 py-3 font-semibold text-white hover:bg-sumac-dark disabled:opacity-50">
                {busy ? 'Booking…' : 'Book table'}
              </button>
            </>
          ) : (
            <Link to="/login" state={{ from: '/book' }} className="block rounded-lg bg-sumac px-6 py-3 text-center font-semibold text-white hover:bg-sumac-dark">
              Log in to book
            </Link>
          )}
        </aside>
      </form>
    </>
  )
}
