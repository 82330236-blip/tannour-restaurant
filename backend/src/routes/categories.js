import { Router } from 'express'
import { z } from 'zod'
import { query } from '../db.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { HttpError } from '../utils/httpError.js'

const router = Router()

const categorySchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  sortOrder: z.coerce.number().int().min(0).max(1000).optional(),
})
const idSchema = z.object({ id: z.coerce.number().int().positive('Invalid id') })

const toCategory = (row) => ({ id: row.id, name: row.name, sortOrder: row.sort_order, itemCount: row.item_count })

// GET /api/categories   (public) -> each category with how many dishes it has
router.get('/', async (req, res) => {
  const { rows } = await query(`
    SELECT c.*, COUNT(m.id)::int AS item_count
    FROM categories c
    LEFT JOIN menu_items m ON m.category_id = c.id
    GROUP BY c.id
    ORDER BY c.sort_order, c.id`)
  res.json({ categories: rows.map(toCategory) })
})

// POST /api/categories   (admin only)
router.post('/', requireAuth, requireRole('admin'), validate(categorySchema), async (req, res) => {
  const { rows } = await query(
    'INSERT INTO categories (name, sort_order) VALUES ($1, $2) RETURNING *, 0 AS item_count',
    [req.body.name, req.body.sortOrder ?? 0],
  )
  res.status(201).json({ category: toCategory(rows[0]) })
})

// PUT /api/categories/:id   (admin only)
router.put('/:id', requireAuth, requireRole('admin'), validate(idSchema, 'params'), validate(categorySchema), async (req, res) => {
  const { rows } = await query(
    `UPDATE categories SET name = $1, sort_order = COALESCE($2, sort_order) WHERE id = $3
     RETURNING *, (SELECT COUNT(*)::int FROM menu_items WHERE category_id = $3) AS item_count`,
    [req.body.name, req.body.sortOrder ?? null, req.valid.params.id],
  )
  if (!rows[0]) throw new HttpError(404, 'Category not found')
  res.json({ category: toCategory(rows[0]) })
})

// DELETE /api/categories/:id   (admin only) -> refused while dishes still use it
router.delete('/:id', requireAuth, requireRole('admin'), validate(idSchema, 'params'), async (req, res) => {
  const { id } = req.valid.params
  const { rows } = await query('SELECT COUNT(*)::int AS n FROM menu_items WHERE category_id = $1', [id])
  if (rows[0].n > 0) throw new HttpError(409, `Move or delete the ${rows[0].n} dishes in this category first`)

  const { rowCount } = await query('DELETE FROM categories WHERE id = $1', [id])
  if (rowCount === 0) throw new HttpError(404, 'Category not found')
  res.status(204).end()
})

export default router
