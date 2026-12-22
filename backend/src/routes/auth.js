import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { query } from '../db.js'
import { signToken, requireAuth } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { HttpError } from '../utils/httpError.js'

const router = Router()

const signupSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.email('Enter a valid email').trim().toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password is too long')
    .regex(/[A-Za-z]/, 'Password must contain a letter')
    .regex(/[0-9]/, 'Password must contain a number'),
  phone: z.string().trim().max(30).optional(),
})

const loginSchema = z.object({
  email: z.email('Enter a valid email').trim().toLowerCase(),
  password: z.string().min(1, 'Password is required'),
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

export default router
