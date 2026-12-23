// Tests for reviews, favourites, table bookings and the customer's profile.
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from '../src/app.js'
import { pool } from '../src/db.js'
import { SEATS } from '../src/routes/reservations.js'

let server
let base
let admin
let customer
let dish
const unique = `features${Date.now()}`

async function api(method, path, { body, token } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await res.text()
  return { status: res.status, body: text ? JSON.parse(text) : null }
}

async function newCustomer(name) {
  const email = `${name.toLowerCase()}.${unique}@tannour.test`
  const res = await api('POST', '/auth/signup', { body: { name: `${name} Tester`, email, password: 'secret123' } })
  return { ...res.body.user, token: res.body.token }
}

const daysFromNow = (n) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10)

before(async () => {
  server = createApp().listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  base = `http://localhost:${server.address().port}/api`
  const login = await api('POST', '/auth/login', { body: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD } })
  admin = login.body.token
  customer = await newCustomer('Rana')
  dish = (await api('GET', '/menu')).body.items.find((d) => d.name === 'Hummus')
})

after(async () => {
  server.close()
  // Deleting the test customers also deletes their orders, reviews and bookings.
  await pool.query('DELETE FROM users WHERE email LIKE $1', [`%.${unique}@tannour.test`])
  await pool.end()
})

test('a dish can be reviewed only after a completed order, once per customer', async () => {
  const path = `/menu/${dish.id}/reviews`
  const review = { rating: 4, comment: 'Smooth and lemony' }
  assert.equal((await api('PUT', `${path}/mine`, { body: review })).status, 401)
  assert.equal((await api('PUT', `${path}/mine`, { body: review, token: customer.token })).status, 403)

  const { order } = (
    await api('POST', '/orders', {
      token: customer.token,
      body: { items: [{ menuItemId: dish.id, quantity: 1 }], orderType: 'pickup', phone: '70123456' },
    })
  ).body
  for (const status of ['preparing', 'ready', 'completed']) {
    await api('PATCH', `/orders/${order.id}/status`, { token: admin, body: { status } })
  }

  assert.equal((await api('GET', `${path}/mine`, { token: customer.token })).body.canReview, true)
  assert.equal((await api('PUT', `${path}/mine`, { body: { rating: 6 }, token: customer.token })).status, 400)
  const saved = await api('PUT', `${path}/mine`, { body: review, token: customer.token })
  assert.equal(saved.status, 200)
  assert.equal(saved.body.review.author, 'Rana', 'only the first name is public')

  // A second review replaces the first one
  await api('PUT', `${path}/mine`, { body: { rating: 5 }, token: customer.token })
  const mine = (await api('GET', path)).body.reviews.filter((r) => r.id === saved.body.review.id)
  assert.equal(mine.length, 1)
  assert.equal(mine[0].rating, 5)

  const listed = (await api('GET', `/menu/${dish.id}`)).body.item
  assert.equal(listed.reviewCount, dish.reviewCount + 1)
  assert.equal(typeof listed.rating, 'number')

  assert.equal((await api('DELETE', `${path}/${saved.body.review.id}`, { token: customer.token })).status, 403)
  assert.equal((await api('DELETE', `${path}/${saved.body.review.id}`, { token: admin })).status, 204)
})

test('favourites are saved per customer', async () => {
  assert.equal((await api('GET', '/favourites')).status, 401)
  assert.equal((await api('PUT', '/favourites/999999', { token: customer.token })).status, 404)
  await api('PUT', `/favourites/${dish.id}`, { token: customer.token })
  assert.equal((await api('PUT', `/favourites/${dish.id}`, { token: customer.token })).status, 204, 'saving twice is fine')
  assert.deepEqual((await api('GET', '/favourites', { token: customer.token })).body.dishIds, [dish.id])
  await api('DELETE', `/favourites/${dish.id}`, { token: customer.token })
  assert.deepEqual((await api('GET', '/favourites', { token: customer.token })).body.dishIds, [])
})

test('table booking: validation, ownership and cancelling', async () => {
  const booking = { date: daysFromNow(20), time: '19:30', guests: 4, phone: '70123456' }
  assert.equal((await api('POST', '/reservations', { body: booking })).status, 401)
  for (const bad of [{ date: daysFromNow(-2) }, { date: daysFromNow(90) }, { time: '03:00' }, { guests: 13 }]) {
    const res = await api('POST', '/reservations', { token: customer.token, body: { ...booking, ...bad } })
    assert.equal(res.status, 400)
    assert.equal(res.body.details[0].field, Object.keys(bad)[0])
  }

  const made = await api('POST', '/reservations', { token: customer.token, body: booking })
  assert.equal(made.status, 201)
  const { id, date, time, status } = made.body.reservation
  assert.deepEqual({ date, time, status }, { date: booking.date, time: '19:30', status: 'confirmed' })

  const other = await newCustomer('Omar')
  const path = `/reservations/${id}/status`
  assert.equal((await api('PATCH', path, { token: other.token, body: { status: 'cancelled' } })).status, 404)
  assert.equal((await api('PATCH', path, { token: customer.token, body: { status: 'seated' } })).status, 403)
  assert.equal((await api('GET', '/reservations', { token: customer.token })).status, 403)
  assert.ok((await api('GET', '/reservations', { token: admin })).body.reservations.some((r) => r.id === id))

  assert.equal((await api('PATCH', path, { token: customer.token, body: { status: 'cancelled' } })).status, 200)
  assert.equal((await api('PATCH', path, { token: admin, body: { status: 'seated' } })).status, 409)
})

test('table booking: a full room is refused, even when customers book together', async () => {
  const date = daysFromNow(55)
  const free = await api('GET', `/reservations/availability?date=${date}&guests=2`)
  assert.equal(free.status, 200)
  assert.ok(free.body.slots.every((s) => s.available), 'test day starts empty')

  // Leave exactly 4 seats around 20:00
  const host = await newCustomer('Host')
  for (const guests of [12, 12, 12, 12, SEATS - 52]) {
    await pool.query(
      "INSERT INTO reservations (user_id, reserved_date, reserved_time, guests, phone) VALUES ($1, $2, '20:00', $3, '70123456')",
      [host.id, date, guests],
    )
  }
  const { slots } = (await api('GET', `/reservations/availability?date=${date}&guests=5`)).body
  const open = (time) => slots.find((s) => s.time === time).available
  assert.deepEqual([open('18:00'), open('18:30'), open('20:00')], [true, false, false])

  // Two customers want the last 4 seats at the same moment: only one gets them
  const [a, b] = [await newCustomer('First'), await newCustomer('Second')]
  const body = { date, time: '20:00', guests: 4, phone: '70123456' }
  const results = await Promise.all([a, b].map((c) => api('POST', '/reservations', { token: c.token, body })))
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409])
})

test('a customer can change their profile and password', async () => {
  const bad = await api('PATCH', '/auth/me', { token: customer.token, body: { name: 'R', phone: 'abc' } })
  assert.deepEqual(bad.body.details.map((d) => d.field).sort(), ['name', 'phone'])
  const saved = await api('PATCH', '/auth/me', { token: customer.token, body: { name: 'Rana Khoury', phone: '+961 70 111222' } })
  assert.equal(saved.body.user.name, 'Rana Khoury')

  const wrong = await api('PUT', '/auth/password', { token: customer.token, body: { currentPassword: 'nope', newPassword: 'newsecret1' } })
  assert.equal(wrong.body.details[0].field, 'currentPassword')
  const changed = await api('PUT', '/auth/password', { token: customer.token, body: { currentPassword: 'secret123', newPassword: 'newsecret1' } })
  assert.equal(changed.status, 204)
  const login = (password) => api('POST', '/auth/login', { body: { email: customer.email, password } })
  assert.equal((await login('secret123')).status, 401)
  assert.equal((await login('newsecret1')).status, 200)
})

test('admin stats include the last 7 days', async () => {
  const { daily, upcomingReservations } = (await api('GET', '/admin/stats', { token: admin })).body
  assert.equal(daily.length, 7)
  assert.ok(daily.every((d) => typeof d.revenue === 'number'))
  assert.equal(typeof upcomingReservations, 'number')
})
