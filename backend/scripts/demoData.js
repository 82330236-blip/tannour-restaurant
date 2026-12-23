// Adds SAMPLE customers, orders, reviews and bookings, so the dashboards are not empty in a demo.
// None of these people are real. Running it again replaces the old sample data.
// Usage: set DEMO_PASSWORD in .env, then: npm run db:demo
import bcrypt from 'bcryptjs'
import { pool, withTransaction } from '../src/db.js'

const customers = ['Maya Haddad', 'Karim Saad', 'Lina Mansour', 'Jad Khalil']

// customer, days ago, status, type, dishes
const orders = [
  [0, 6, 'completed', 'pickup', { Hummus: 2, 'Shish Taouk': 2, 'Fresh Lemonade': 2 }],
  [1, 5, 'completed', 'delivery', { 'Mixed Grill': 2, Fattoush: 1, Ayran: 3 }],
  [2, 4, 'completed', 'pickup', { "Za'atar Manousheh": 4, 'Cheese Manousheh': 2 }],
  [3, 3, 'completed', 'delivery', { 'Kafta Skewers': 3, Moutabal: 2, Tabbouleh: 2, Knefeh: 3 }],
  [0, 2, 'completed', 'delivery', { Hummus: 1, Fattoush: 2, 'Mixed Grill': 1 }],
  [1, 2, 'cancelled', 'pickup', { 'Lahm bi Ajeen': 3 }],
  [2, 1, 'completed', 'pickup', { 'Shish Taouk': 3, Hummus: 2, Mouhalabieh: 3 }],
  [3, 0, 'ready', 'pickup', { "Za'atar Manousheh": 3, Ayran: 3 }],
  [1, 0, 'preparing', 'delivery', { 'Shish Taouk': 2, Tabbouleh: 1, Hummus: 1 }],
  [0, 0, 'pending', 'pickup', { 'Mixed Grill': 1, Knefeh: 2 }],
]

// customer, dish, stars, comment
const reviews = [
  [0, 'Hummus', 5, 'Smooth, with plenty of lemon.'],
  [2, 'Hummus', 4, 'Very good. I would like it a bit warmer.'],
  [0, 'Shish Taouk', 5, 'The garlic sauce is the best part.'],
  [2, 'Shish Taouk', 4, null],
  [1, 'Mixed Grill', 5, 'Enough for two hungry people.'],
  [1, 'Fattoush', 4, 'Fresh, and the bread stays crunchy.'],
  [2, "Za'atar Manousheh", 5, 'طيبة كتير وسخنة'],
  [3, 'Knefeh', 5, 'Ask for extra syrup.'],
  [3, 'Kafta Skewers', 3, 'Good taste, but a little dry this time.'],
]

// customer, days from now, time, guests, notes
const bookings = [
  [0, 1, '13:30', 4, 'High chair, please'],
  [1, 1, '20:00', 2, null],
  [2, 3, '19:30', 8, 'Birthday'],
]

try {
  const password = process.env.DEMO_PASSWORD
  if (!password || password.length < 8) throw new Error('Set DEMO_PASSWORD (8+ characters) first.')
  const hash = await bcrypt.hash(password, 10)

  await withTransaction(async (db) => {
    await db.query("DELETE FROM users WHERE email LIKE '%@example.com' AND role = 'customer'")
    const { rows: menu } = await db.query('SELECT id, name, price FROM menu_items')
    const dish = (name) => {
      const found = menu.find((d) => d.name === name)
      if (!found) throw new Error(`"${name}" is not on the menu any more`)
      return found
    }

    const ids = []
    for (const [i, name] of customers.entries()) {
      const email = `${name.split(' ')[0].toLowerCase()}@example.com`
      const { rows } = await db.query(
        'INSERT INTO users (name, email, password_hash, phone) VALUES ($1, $2, $3, $4) RETURNING id',
        [name, email, hash, `+961 70 00000${i + 1}`],
      )
      ids.push(rows[0].id)
    }

    for (const [who, daysAgo, status, type, lines] of orders) {
      const items = Object.entries(lines).map(([name, quantity]) => ({ ...dish(name), quantity }))
      const total = items.reduce((sum, d) => sum + d.price * d.quantity, 0)
      const { rows } = await db.query(
        `INSERT INTO orders (user_id, status, order_type, phone, address, total, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, NOW() - $7 * INTERVAL '1 day') RETURNING id`,
        [ids[who], status, type, `+961 70 00000${who + 1}`, type === 'delivery' ? 'Hamra Street, Beirut' : null, total, daysAgo],
      )
      for (const d of items) {
        await db.query(
          'INSERT INTO order_items (order_id, menu_item_id, item_name, unit_price, quantity) VALUES ($1, $2, $3, $4, $5)',
          [rows[0].id, d.id, d.name, d.price, d.quantity],
        )
      }
    }

    for (const [who, name, rating, comment] of reviews) {
      await db.query('INSERT INTO reviews (user_id, menu_item_id, rating, comment) VALUES ($1, $2, $3, $4)', [
        ids[who], dish(name).id, rating, comment,
      ])
    }

    for (const [who, inDays, time, guests, notes] of bookings) {
      await db.query(
        `INSERT INTO reservations (user_id, reserved_date, reserved_time, guests, phone, notes)
         VALUES ($1, CURRENT_DATE + $2::int, $3, $4, $5, $6)`,
        [ids[who], inDays, time, guests, `+961 70 00000${who + 1}`, notes],
      )
    }
  })
  console.log('✓ sample data added. Log in as maya@example.com with your DEMO_PASSWORD.')
} catch (err) {
  console.error('Sample data failed:', err.message)
  process.exitCode = 1
} finally {
  await pool.end()
}
