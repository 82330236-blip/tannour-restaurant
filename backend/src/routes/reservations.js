import { Router } from 'express'
import { z } from 'zod'
import { query, withTransaction } from '../db.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { HttpError } from '../utils/httpError.js'

const router = Router()

export const SEATS = 60
const STAY_MINUTES = 120 // a table is kept for two hours
const DAYS_AHEAD = 60
const MAX_UPCOMING = 3 // open bookings per customer

// Every half hour from 11:00 to 21:00 (we close at 23:00).
export const SLOTS = Array.from({ length: 21 }, (_, i) => {
  const minutes = 11 * 60 + i * 30
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
})
const toMinutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5))

// Date and time in Beirut, wherever the server runs.
function beirutNow() {
  const text = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Beirut' }) // "2027-01-03 14:05:00"
  return { date: text.slice(0, 10), time: text.slice(11, 16) }
}

function addDays(date, days) {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

const dateSchema = z.iso.date('Choose a date').refine((d) => {
  const today = beirutNow().date
  return d >= today && d <= addDays(today, DAYS_AHEAD)
}, `Choose a date within the next ${DAYS_AHEAD} days`)

const guestsSchema = z.coerce.number().int().min(1, 'At least 1 guest').max(12, 'For more than 12 guests, please contact us')

const bookingSchema = z.object({
  date: dateSchema,
  time: z.enum(SLOTS, 'Choose a time'),
  guests: guestsSchema,
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{7,20}$/, 'Enter a valid phone number'),
  notes: z.string().trim().max(300).optional(),
})
const availabilitySchema = z.object({ date: dateSchema, guests: guestsSchema })
const statusSchema = z.object({ status: z.enum(['seated', 'cancelled']) })
const idSchema = z.object({ id: z.coerce.number().int().positive('Invalid id') })

const SELECT_BOOKINGS = `
  SELECT r.id, r.user_id, r.guests, r.phone, r.notes, r.status, u.name AS customer_name,
         to_char(r.reserved_date, 'YYYY-MM-DD') AS date, to_char(r.reserved_time, 'HH24:MI') AS time
  FROM reservations r
  JOIN users u ON u.id = r.user_id`

const toBooking = (row) => ({
  id: row.id,
  date: row.date,
  time: row.time,
  guests: row.guests,
  phone: row.phone,
  notes: row.notes,
  status: row.status,
  customer: { id: row.user_id, name: row.customer_name },
})

async function findBooking(id) {
  const { rows } = await query(`${SELECT_BOOKINGS} WHERE r.id = $1`, [id])
  if (!rows[0]) throw new HttpError(404, 'Booking not found')
  return toBooking(rows[0])
}

// Seats left for each slot of a day. Two bookings share the room when they start
// less than two hours apart. `run` is query() or a transaction client.
async function seatsLeft(run, date) {
  const { rows } = await run(
    `SELECT to_char(reserved_time, 'HH24:MI') AS time, SUM(guests)::int AS guests
     FROM reservations
     WHERE reserved_date = $1 AND status <> 'cancelled'
     GROUP BY reserved_time`,
    [date],
  )
  const now = beirutNow()
  return new Map(
    SLOTS.map((slot) => {
      if (date === now.date && slot <= now.time) return [slot, 0]
      const taken = rows
        .filter((r) => Math.abs(toMinutes(r.time) - toMinutes(slot)) < STAY_MINUTES)
        .reduce((sum, r) => sum + r.guests, 0)
      return [slot, Math.max(0, SEATS - taken)]
    }),
  )
}

// GET /api/reservations/availability?date=2027-01-10&guests=4   (public)
router.get('/availability', validate(availabilitySchema, 'query'), async (req, res) => {
  const { date, guests } = req.valid.query
  const left = await seatsLeft(query, date)
  res.json({ slots: SLOTS.map((time) => ({ time, available: left.get(time) >= guests })) })
})

router.use(requireAuth)

// POST /api/reservations   -> book a table
router.post('/', validate(bookingSchema), async (req, res) => {
  const { date, time, guests, phone, notes } = req.body

  const id = await withTransaction(async (client) => {
    // One booking at a time, so two customers can't both take the last seats.
    await client.query("SELECT pg_advisory_xact_lock(hashtext('reservations'))")

    const { rows: mine } = await client.query(
      `SELECT COUNT(*)::int AS n FROM reservations
       WHERE user_id = $1 AND status = 'confirmed' AND reserved_date >= $2`,
      [req.user.id, beirutNow().date],
    )
    if (mine[0].n >= MAX_UPCOMING) throw new HttpError(409, `You already have ${MAX_UPCOMING} upcoming bookings`)

    const left = await seatsLeft((text, params) => client.query(text, params), date)
    if (left.get(time) < guests) throw new HttpError(409, 'That time is no longer available. Please choose another one')

    const { rows } = await client.query(
      `INSERT INTO reservations (user_id, reserved_date, reserved_time, guests, phone, notes)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [req.user.id, date, time, guests, phone, notes || null],
    )
    return rows[0].id
  })

  res.status(201).json({ reservation: await findBooking(id) })
})

// GET /api/reservations/mine
router.get('/mine', async (req, res) => {
  const { rows } = await query(
    `${SELECT_BOOKINGS} WHERE r.user_id = $1 ORDER BY r.reserved_date DESC, r.reserved_time DESC LIMIT 50`,
    [req.user.id],
  )
  res.json({ reservations: rows.map(toBooking) })
})

// GET /api/reservations   (admin only) -> today and later, soonest first
router.get('/', requireRole('admin'), async (req, res) => {
  const { rows } = await query(
    `${SELECT_BOOKINGS} WHERE r.reserved_date >= $1 ORDER BY r.reserved_date, r.reserved_time, r.id`,
    [beirutNow().date],
  )
  res.json({ reservations: rows.map(toBooking) })
})

// PATCH /api/reservations/:id/status
//   admin    -> seated or cancelled
//   customer -> may only cancel their own booking
router.patch('/:id/status', validate(idSchema, 'params'), validate(statusSchema), async (req, res) => {
  const { id } = req.valid.params
  const { status } = req.body
  const booking = await findBooking(id)

  if (req.user.role !== 'admin') {
    if (booking.customer.id !== req.user.id) throw new HttpError(404, 'Booking not found')
    if (status !== 'cancelled') throw new HttpError(403, 'You can only cancel a booking')
  }
  if (booking.status !== 'confirmed') throw new HttpError(409, `This booking is already ${booking.status}`)

  await query('UPDATE reservations SET status = $1 WHERE id = $2', [status, id])
  res.json({ reservation: { ...booking, status } })
})

export default router
