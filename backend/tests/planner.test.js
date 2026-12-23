// AI party planner tests. A small local server plays the role of Gemini,
// so the tests never use the real API key or its free quota.
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { createApp } from '../src/app.js'
import { config } from '../src/config.js'
import { pool } from '../src/db.js'

let server
let fakeGemini
let base
let token
let menu
let lastRequest // what our API sent to "Gemini"
let reply // how "Gemini" should answer next: { status, text }

const unique = `planner${Date.now()}`
const party = { occasion: 'birthday', adults: 8, children: 4, vegetarians: 2, appetite: 'normal', budget: null, drinks: true, desserts: true }

async function plan(body, auth = token) {
  const res = await fetch(`${base}/planner`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(auth ? { Authorization: `Bearer ${auth}` } : {}) },
    body: JSON.stringify(body),
  })
  return { status: res.status, body: await res.json() }
}

async function newCustomer(name) {
  const res = await fetch(`${base}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email: `${name.toLowerCase()}${unique}@tannour.test`, password: 'secret123' }),
  })
  return (await res.json()).token
}

before(async () => {
  fakeGemini = createServer(async (req, res) => {
    let body = ''
    for await (const chunk of req) body += chunk
    lastRequest = { url: req.url, key: req.headers['x-goog-api-key'], body: JSON.parse(body) }
    res.writeHead(reply.status ?? 200, { 'Content-Type': 'application/json' })
    res.end(
      JSON.stringify(
        reply.status
          ? { error: { code: reply.status, message: 'simulated error' } }
          : { id: 'test', status: 'completed', steps: [{ type: 'model_output', content: [{ type: 'text', text: reply.text }] }] },
      ),
    )
  }).listen(0)
  server = createApp().listen(0)
  await Promise.all([fakeGemini, server].map((s) => new Promise((resolve) => s.once('listening', resolve))))
  base = `http://localhost:${server.address().port}/api`
  process.env.GOOGLE_GEMINI_BASE_URL = `http://localhost:${fakeGemini.address().port}`
  config.geminiApiKey = 'test-key'

  token = await newCustomer('Planner')
  menu = (await (await fetch(`${base}/menu`)).json()).items
})

after(async () => {
  server.close()
  fakeGemini.close()
  await pool.query('DELETE FROM users WHERE email LIKE $1', [`%${unique}@tannour.test`])
  await pool.end()
})

test('planner needs a login and valid party details', async () => {
  assert.equal((await plan(party, null)).status, 401)
  const bad = await plan({ ...party, adults: 0 })
  assert.equal(bad.status, 400)
  assert.equal(bad.body.details[0].field, 'adults')
  assert.equal((await plan({ ...party, vegetarians: 13 })).body.details[0].field, 'vegetarians')
})

test('planner uses our prices and removes bad suggestions', async () => {
  const [a, b] = menu
  reply = {
    text: JSON.stringify({
      summary: 'A nice birthday table.',
      items: [
        { menuItemId: a.id, quantity: 6, reason: 'For everyone', price: 0.01 },
        { menuItemId: a.id, quantity: 3, reason: 'Repeated dish' },
        { menuItemId: 999999, quantity: 2, reason: 'Not on our menu' },
        { menuItemId: b.id, quantity: 500, reason: 'Far too many' },
      ],
    }),
  }
  const res = await plan(party)
  assert.equal(res.status, 200)
  assert.deepEqual(res.body.plan.items.map((i) => [i.menuItemId, i.quantity, i.price]), [[a.id, 6, a.price], [b.id, 50, b.price]])
  assert.equal(res.body.plan.total, a.price * 6 + b.price * 50)
})

test('planner sends the menu and party, but no personal data', async () => {
  reply = { text: JSON.stringify({ summary: 'ok', items: [{ menuItemId: menu[0].id, quantity: 1, reason: 'x' }] }) }
  await plan({ ...party, drinks: false, desserts: false, notes: 'no onions' })
  assert.equal(lastRequest.key, 'test-key')
  assert.equal(lastRequest.body.store, false)
  const sent = JSON.parse(lastRequest.body.input)
  assert.equal(sent.party.notes, 'no onions')
  assert.ok(sent.menu.length > 0)
  assert.ok(sent.menu.every((d) => !['Drinks', 'Desserts'].includes(d.category)))
  assert.ok(!JSON.stringify(lastRequest.body).includes('@tannour.test'))
})

test('planner turns AI failures into clear messages', async () => {
  const user = await newCustomer('Failures')
  reply = { status: 429 }
  assert.equal((await plan(party, user)).status, 503)
  reply = { status: 500 }
  assert.equal((await plan(party, user)).status, 502)
  reply = { text: 'this is not JSON' }
  assert.equal((await plan(party, user)).status, 502)
  reply = { text: '{"summary":"empty","items":[]}' }
  assert.equal((await plan(party, user)).status, 502)

  config.geminiApiKey = ''
  const off = await plan(party, user)
  config.geminiApiKey = 'test-key'
  assert.equal(off.status, 503)
  assert.match(off.body.error, /not set up/)
})

test('planner is limited to 10 requests per hour for each customer', async () => {
  const user = await newCustomer('Limited')
  reply = { text: JSON.stringify({ summary: 'ok', items: [{ menuItemId: menu[0].id, quantity: 1, reason: 'x' }] }) }
  for (let i = 0; i < 10; i++) assert.equal((await plan(party, user)).status, 200)
  assert.equal((await plan(party, user)).status, 429)
})
