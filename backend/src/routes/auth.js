import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { query } from '../db.js'
import { signToken, requireAuth } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { HttpError } from '../utils/httpError.js'

const router = Router()

const nameSchema = z.string().trim().min(2, 'Name must be at least 2 characters').max(100)
const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password is too long')
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/[0-9]/, 'Password must contain a number')

const signupSchema = z.object({
  name: nameSchema,
  email: z.email('Enter a valid email').trim().toLowerCase(),
  password: passwordSchema,
  phone: z.string().trim().max(30).optional(),
})

const loginSchema = z.object({
  email: z.email('Enter a valid email').trim().toLowerCase(),
  password: z.string().min(1, 'Password is required'),
})

const profileSchema = z.object({
  name: nameSchema,
  phone: z.union([z.literal(''), z.string().trim().regex(/^\+?[0-9 ()-]{7,20}$/, 'Enter a valid phone number')], 'Enter a valid phone number'),
})

const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password'),
  newPassword: passwordSchema,
})

// Never send password_hash back to the browser.
function publicUser(row) {
  return { id: row.id, name: row.name, email: row.email, phone: row.phone, role: row.role }
}

// POST /api/auth/signup  -> creates a customer account and logs them in
router.post('/signup', validate(signupSchema), async (req, res) => {
  const { name, email, password, phone } = req.body

  const existing = await query('SELECT id FROM users WHERE email = $1', [email])
  if (existing.rowCount > 0) throw new HttpError(409, 'An account with this email already exists')

  // bcrypt stores a salted, slow hash: the real password is never saved.
  const passwordHash = await bcrypt.hash(password, 10)

  // Everyone who signs up is a customer; admins are only created by the seed script.
  const { rows } = await query(
    `INSERT INTO users (name, email, password_hash, phone, role)
     VALUES ($1, $2, $3, $4, 'customer')
     RETURNING id, name, email, phone, role`,
    [name, email, passwordHash, phone || null],
  )

  const user = rows[0]
  res.status(201).json({ token: signToken(user), user: publicUser(user) })
})

// POST /api/auth/login
router.post('/login', validate(loginSchema), async (req, res) => {
  const { email, password } = req.body
  const { rows } = await query('SELECT * FROM users WHERE email = $1', [email])
  const user = rows[0]

  // Same message for "no such email" and "wrong password", so attackers can't probe emails.
  const ok = user && (await bcrypt.compare(password, user.password_hash))
  if (!ok) throw new HttpError(401, 'Email or password is incorrect')

  res.json({ token: signToken(user), user: publicUser(user) })
})

// GET /api/auth/me  -> the logged-in user's profile
router.get('/me', requireAuth, async (req, res) => {
  const { rows } = await query('SELECT * FROM users WHERE id = $1', [req.user.id])
  if (!rows[0]) throw new HttpError(404, 'User not found')
  res.json({ user: publicUser(rows[0]) })
})

// PATCH /api/auth/me  -> change my name and phone
router.patch('/me', requireAuth, validate(profileSchema), async (req, res) => {
  const { rows } = await query('UPDATE users SET name = $1, phone = $2 WHERE id = $3 RETURNING *', [
    req.body.name, req.body.phone || null, req.user.id,
  ])
  if (!rows[0]) throw new HttpError(404, 'User not found')
  res.json({ user: publicUser(rows[0]) })
})

// PUT /api/auth/password  -> needs the current password, so an open laptop is not enough
router.put('/password', requireAuth, validate(passwordChangeSchema), async (req, res) => {
  const { currentPassword, newPassword } = req.body
  const { rows } = await query('SELECT password_hash FROM users WHERE id = $1', [req.user.id])
  if (!rows[0]) throw new HttpError(404, 'User not found')
  if (!(await bcrypt.compare(currentPassword, rows[0].password_hash))) {
    throw new HttpError(400, 'Validation failed', [{ field: 'currentPassword', message: 'Current password is incorrect' }])
  }
  await query('UPDATE users SET password_hash = $1 WHERE id = $2', [await bcrypt.hash(newPassword, 10), req.user.id])
  res.status(204).end()
})

export default router
