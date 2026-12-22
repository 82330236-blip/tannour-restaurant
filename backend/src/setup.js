import { readFile } from 'node:fs/promises'
import bcrypt from 'bcryptjs'
import { pool } from './db.js'

const readSql = (name) => readFile(new URL(`../db/${name}`, import.meta.url), 'utf8')

// Creates the tables, the starting menu and the admin account.
// DROPS existing tables first, so only call it on an empty database or on purpose.
export async function resetDatabase({ adminName, adminEmail, adminPassword }) {
  if (!adminEmail || !adminPassword || adminPassword.length < 8) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) first.')
  }
  await pool.query(await readSql('schema.sql'))
  await pool.query(await readSql('seed.sql'))
  const hash = await bcrypt.hash(adminPassword, 10)
  await pool.query("INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, 'admin')", [
    adminName || 'Tannour Admin',
    adminEmail.toLowerCase(),
    hash,
  ])
}

// Called when the server starts: if the database is brand new (no users table),
// set it up automatically. Useful on Render, where the free plan has no shell.
export async function ensureDatabase() {
  const { rows } = await pool.query("SELECT to_regclass('public.users') AS t")
  if (rows[0].t) return false
  await resetDatabase({
    adminName: process.env.ADMIN_NAME,
    adminEmail: process.env.ADMIN_EMAIL,
    adminPassword: process.env.ADMIN_PASSWORD,
  })
  return true
}
