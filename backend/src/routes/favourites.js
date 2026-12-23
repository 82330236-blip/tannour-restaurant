import { Router } from 'express'
import { z } from 'zod'
import { query } from '../db.js'
import { requireAuth } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { HttpError } from '../utils/httpError.js'

const router = Router()
router.use(requireAuth)

const idSchema = z.object({ id: z.coerce.number().int().positive('Invalid id') })

// GET /api/favourites   -> ids of the dishes I saved
router.get('/', async (req, res) => {
  const { rows } = await query('SELECT menu_item_id FROM favourites WHERE user_id = $1 ORDER BY created_at DESC', [req.user.id])
  res.json({ dishIds: rows.map((r) => r.menu_item_id) })
})

// PUT /api/favourites/:id   -> save a dish. Saving it twice changes nothing.
router.put('/:id', validate(idSchema, 'params'), async (req, res) => {
  const { id } = req.valid.params
  const { rowCount } = await query('SELECT 1 FROM menu_items WHERE id = $1', [id])
  if (rowCount === 0) throw new HttpError(404, 'Dish not found')
  await query('INSERT INTO favourites (user_id, menu_item_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [req.user.id, id])
  res.status(204).end()
})

// DELETE /api/favourites/:id
router.delete('/:id', validate(idSchema, 'params'), async (req, res) => {
  await query('DELETE FROM favourites WHERE user_id = $1 AND menu_item_id = $2', [req.user.id, req.valid.params.id])
  res.status(204).end()
})

export default router
