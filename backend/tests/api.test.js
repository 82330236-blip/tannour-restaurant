// End-to-end API tests. They need a running database prepared with `npm run db:init`.
// Run with: npm test
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from '../src/app.js'
import { pool } from '../src/db.js'

let server
let base
let customerToken
let adminToken
let otherToken
const unique = Date.now()

async function api(method, path, { body, token } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await res.text()
  return { status: res.status, body: text ? JSON.parse(text) : null }
}

before(async () => {
  server = createApp().listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  base = `http://localhost:${server.address().port}/api`

  const admin = await api('POST', '/auth/login', {
    body: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD },
  })
  assert.equal(admin.status, 200, 'admin login (run npm run db:init first)')
  adminToken = admin.body.token
})

after(async () => {
  server.close()
  // Leave no test data behind.
  await pool.query('DELETE FROM users WHERE email IN ($1, $2)', [`customer${unique}@tannour.test`, `other${unique}@tannour.test`])
  await pool.query("DELETE FROM contact_messages WHERE email = 'visitor@tannour.test'")
  await pool.end()
})

test('health check reaches the database', async () => {
  const res = await api('GET', '/health')
  assert.equal(res.status, 200)
  assert.equal(res.body.status, 'ok')
})

test('public menu lists dishes with their category', async () => {
  const res = await api('GET', '/menu')
  assert.equal(res.status, 200)
  assert.ok(res.body.items.length >= 15)
  assert.equal(typeof res.body.items[0].price, 'number')
  assert.ok(res.body.items[0].category)

  const search = await api('GET', '/menu?search=hummus')
  assert.equal(search.body.items[0].name, 'Hummus')
})

test('signup validates input', async () => {
  const res = await api('POST', '/auth/signup', { body: { name: 'A', email: 'not-an-email', password: '123' } })
  assert.equal(res.status, 400)
  // One entry per broken rule ("123" is too short AND has no letter), so compare unique fields.
  const fields = [...new Set(res.body.details.map((d) => d.field))]
  assert.deepEqual(fields.sort(), ['email', 'name', 'password'])
})

test('signup, duplicate email and login', async () => {
  const email = `customer${unique}@tannour.test`
  const signup = await api('POST', '/auth/signup', { body: { name: 'Test Customer', email, password: 'secret123' } })
  assert.equal(signup.status, 201)
  assert.equal(signup.body.user.role, 'customer')
  assert.equal(signup.body.user.password_hash, undefined, 'hash must never be returned')
  customerToken = signup.body.token

  const again = await api('POST', '/auth/signup', { body: { name: 'Test Customer', email, password: 'secret123' } })
  assert.equal(again.status, 409)

  const wrong = await api('POST', '/auth/login', { body: { email, password: 'wrong-pass1' } })
  assert.equal(wrong.status, 401)

  const login = await api('POST', '/auth/login', { body: { email: email.toUpperCase(), password: 'secret123' } })
  assert.equal(login.status, 200)

  const me = await api('GET', '/auth/me', { token: login.body.token })
  assert.equal(me.body.user.email, email)

  const other = await api('POST', '/auth/signup', { body: { name: 'Other', email: `other${unique}@tannour.test`, password: 'secret123' } })
  otherToken = other.body.token
})

test('RBAC: only admins can change the menu', async () => {
  const dish = { categoryId: 3, name: 'Test Dish', description: 'Only for tests', price: 5 }

  assert.equal((await api('POST', '/menu', { body: dish })).status, 401)
  assert.equal((await api('POST', '/menu', { body: dish, token: customerToken })).status, 403)
  assert.equal((await api('GET', '/orders', { token: customerToken })).status, 403)
  assert.equal((await api('GET', '/admin/stats', { token: customerToken })).status, 403)
  assert.equal((await api('GET', '/menu', { token: 'garbage' })).status, 200, 'public route ignores tokens')
  assert.equal((await api('GET', '/orders/mine', { token: 'garbage' })).status, 401)
})

test('admin CRUD on a dish', async () => {
  const created = await api('POST', '/menu', {
    token: adminToken,
    body: { categoryId: 3, name: 'Test Dish', description: 'Only for tests', price: 5.5 },
  })
  assert.equal(created.status, 201)
  const id = created.body.item.id

  const bad = await api('PUT', `/menu/${id}`, { token: adminToken, body: { categoryId: 3, name: 'X', description: 'short', price: -1 } })
  assert.equal(bad.status, 400)

  const updated = await api('PUT', `/menu/${id}`, {
    token: adminToken,
    body: { categoryId: 3, name: 'Test Dish 2', description: 'Only for tests', price: 6, isAvailable: false },
  })
  assert.equal(updated.status, 200)
  assert.equal(updated.body.item.price, 6)
  assert.equal(updated.body.item.isAvailable, false)

  assert.equal((await api('DELETE', `/menu/${id}`, { token: adminToken })).status, 204)
  assert.equal((await api('GET', `/menu/${id}`)).status, 404)
})

test('orders: server computes the total and enforces rules', async () => {
  const menu = (await api('GET', '/menu')).body.items
  const hummus = menu.find((d) => d.name === 'Hummus')
  const taouk = menu.find((d) => d.name === 'Shish Taouk')

  const noAddress = await api('POST', '/orders', {
    token: customerToken,
    body: { items: [{ menuItemId: hummus.id, quantity: 1 }], orderType: 'delivery', phone: '+961 70 123456' },
  })
  assert.equal(noAddress.status, 400)

  // A price sent by the browser is ignored: only menuItemId + quantity are used.
  const placed = await api('POST', '/orders', {
    token: customerToken,
    body: {
      items: [{ menuItemId: hummus.id, quantity: 2, price: 0.01 }, { menuItemId: taouk.id, quantity: 1 }],
      orderType: 'pickup',
      phone: '+961 70 123456',
    },
  })
  assert.equal(placed.status, 201)
  const order = placed.body.order
  assert.equal(order.total, hummus.price * 2 + taouk.price)
  assert.equal(order.status, 'pending')
  assert.equal(order.items.length, 2)

  const mine = await api('GET', '/orders/mine', { token: customerToken })
  assert.ok(mine.body.orders.some((o) => o.id === order.id))

  // Another customer can not see it
  assert.equal((await api('GET', `/orders/${order.id}`, { token: otherToken })).status, 404)

  // A customer can't move it forward, the admin can
  assert.equal((await api('PATCH', `/orders/${order.id}/status`, { token: customerToken, body: { status: 'ready' } })).status, 403)
  const preparing = await api('PATCH', `/orders/${order.id}/status`, { token: adminToken, body: { status: 'preparing' } })
  assert.equal(preparing.body.order.status, 'preparing')

  // Not pending any more, so the customer can't cancel
  assert.equal((await api('PATCH', `/orders/${order.id}/status`, { token: customerToken, body: { status: 'cancelled' } })).status, 403)

  // Can't jump backwards
  assert.equal((await api('PATCH', `/orders/${order.id}/status`, { token: adminToken, body: { status: 'pending' } })).status, 409)

  const all = await api('GET', '/orders?status=preparing', { token: adminToken })
  assert.ok(all.body.orders.some((o) => o.id === order.id))
})

test('customer can cancel a pending order', async () => {
  const menu = (await api('GET', '/menu')).body.items
  const placed = await api('POST', '/orders', {
    token: customerToken,
    body: { items: [{ menuItemId: menu[0].id, quantity: 1 }], orderType: 'delivery', phone: '70123456', address: 'Hamra Street, Beirut' },
  })
  assert.equal(placed.status, 201)
  const cancelled = await api('PATCH', `/orders/${placed.body.order.id}/status`, { token: customerToken, body: { status: 'cancelled' } })
  assert.equal(cancelled.status, 200)
  assert.equal(cancelled.body.order.status, 'cancelled')
})

test('contact form and admin inbox', async () => {
  assert.equal((await api('POST', '/contact', { body: { name: 'Sami', email: 'bad', message: 'hi' } })).status, 400)
  const sent = await api('POST', '/contact', { body: { name: 'Visitor', email: 'visitor@tannour.test', message: 'Do you cater weddings?' } })
  assert.equal(sent.status, 201)

  assert.equal((await api('GET', '/contact', { token: customerToken })).status, 403)
  const inbox = await api('GET', '/contact', { token: adminToken })
  assert.ok(inbox.body.messages.some((m) => m.id === sent.body.message.id))
})

test('admin stats', async () => {
  const res = await api('GET', '/admin/stats', { token: adminToken })
  assert.equal(res.status, 200)
  assert.ok(res.body.orders >= 2)
  assert.ok(res.body.customers >= 2)
  assert.ok(Array.isArray(res.body.topDishes))
})

test('unknown route returns 404 JSON', async () => {
  const res = await api('GET', '/nope')
  assert.equal(res.status, 404)
  assert.ok(res.body.error)
})
