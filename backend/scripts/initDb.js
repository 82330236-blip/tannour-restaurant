// Creates all tables, loads the starting menu and creates the admin account.
// Usage: npm run db:init
// WARNING: drops existing tables, so every order and user is deleted.

import { pool } from '../src/db.js'
import { resetDatabase } from '../src/setup.js'

try {
  await resetDatabase({
    adminName: process.env.ADMIN_NAME,
    adminEmail: process.env.ADMIN_EMAIL,
    adminPassword: process.env.ADMIN_PASSWORD,
  })
  console.log(`✓ tables created, menu loaded, admin account: ${process.env.ADMIN_EMAIL}`)
} catch (err) {
  console.error('Database setup failed:', err.message)
  process.exitCode = 1
} finally {
  await pool.end()
}
