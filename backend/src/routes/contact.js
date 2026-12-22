import { Router } from 'express'
import { z } from 'zod'
import { query } from '../db.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { HttpError } from '../utils/httpError.js'

const router = Router()

const messageSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(100),
  email: z.email('Please enter a valid email').trim().toLowerCase(),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(2000),
})
const idSchema = z.object({ id: z.coerce.number().int().positive('Invalid id') })

const toMessage = (r) => ({ id: r.id, name: r.name, email: r.email, message: r.message, isRead: r.is_read, createdAt: r.created_at })

// POST /api/contact   (public) -> from the Contact page form
router.post('/', validate(messageSchema), async (req, res) => {
  const { name, email, message } = req.body
  const { rows } = await query(
    'INSERT INTO contact_messages (name, email, message) VALUES ($1, $2, $3) RETURNING *',
    [name, email, message],
  )
  res.status(201).json({ message: toMessage(rows[0]) })
})

// Everything below is for admins only.
router.use(requireAuth, requireRole('admin'))

// GET /api/contact
router.get('/', async (req, res) => {
  const { rows } = await query('SELECT * FROM contact_messages ORDER BY created_at DESC')
  res.json({ messages: rows.map(toMessage) })
})

// PATCH /api/contact/:id/read
router.patch('/:id/read', validate(idSchema, 'params'), async (req, res) => {
  const { rows } = await query('UPDATE contact_messages SET is_read = TRUE WHERE id = $1 RETURNING *', [req.valid.params.id])
  if (!rows[0]) throw new HttpError(404, 'Message not found')
  res.json({ message: toMessage(rows[0]) })
})

// DELETE /api/contact/:id
router.delete('/:id', validate(idSchema, 'params'), async (req, res) => {
  const { rowCount } = await query('DELETE FROM contact_messages WHERE id = $1', [req.valid.params.id])
  if (rowCount === 0) throw new HttpError(404, 'Message not found')
  res.status(204).end()
})

export default router
