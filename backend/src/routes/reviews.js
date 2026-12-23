import { Router } from 'express'
import { z } from 'zod'
import { query } from '../db.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { HttpError } from '../utils/httpError.js'

// Mounted at /api/menu/:id/reviews, so mergeParams gives access to the dish id.
const router = Router({ mergeParams: true })

const dishSchema = z.object({ id: z.coerce.number().int().positive('Invalid id') })
const reviewIdSchema = dishSchema.extend({ reviewId: z.coerce.number().int().positive('Invalid id') })
const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, 'Choose 1 to 5 stars').max(5, 'Choose 1 to 5 stars'),
  comment: z.string().trim().max(500, 'Comment must be 500 characters or less').optional(),
})

const SELECT_REVIEWS = `
  SELECT r.id, r.rating, r.comment, r.updated_at, u.name AS author
  FROM reviews r
  JOIN users u ON u.id = r.user_id`

const toReview = (row) => ({
  id: row.id,
  rating: row.rating,
  comment: row.comment,
  // First name only: reviews are public.
  author: row.author.split(' ')[0],
  updatedAt: row.updated_at,
})

// A customer may review a dish only after an order with it was completed.
async function hasEaten(userId, dishId) {
  const { rowCount } = await query(
    `SELECT 1
     FROM order_items oi
     JOIN orders o ON o.id = oi.order_id
     WHERE o.user_id = $1 AND oi.menu_item_id = $2 AND o.status = 'completed'
     LIMIT 1`,
    [userId, dishId],
  )
  return rowCount > 0
}

// GET /api/menu/:id/reviews   (public)
router.get('/', validate(dishSchema, 'params'), async (req, res) => {
  const { rows } = await query(`${SELECT_REVIEWS} WHERE r.menu_item_id = $1 ORDER BY r.updated_at DESC LIMIT 50`, [
    req.valid.params.id,
  ])
  res.json({ reviews: rows.map(toReview) })
})

// GET /api/menu/:id/reviews/mine   -> may I review this dish, and what did I write before?
router.get('/mine', requireAuth, validate(dishSchema, 'params'), async (req, res) => {
  const { id } = req.valid.params
  const { rows } = await query(`${SELECT_REVIEWS} WHERE r.menu_item_id = $1 AND r.user_id = $2`, [id, req.user.id])
  res.json({ canReview: await hasEaten(req.user.id, id), review: rows[0] ? toReview(rows[0]) : null })
})

// PUT /api/menu/:id/reviews/mine   -> write or change my review (one per dish)
router.put('/mine', requireAuth, validate(dishSchema, 'params'), validate(reviewSchema), async (req, res) => {
  const { id } = req.valid.params
  if (!(await hasEaten(req.user.id, id))) {
    throw new HttpError(403, 'You can review a dish after your order with it is completed')
  }
  await query(
    `INSERT INTO reviews (user_id, menu_item_id, rating, comment)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id, menu_item_id)
     DO UPDATE SET rating = EXCLUDED.rating, comment = EXCLUDED.comment, updated_at = NOW()`,
    [req.user.id, id, req.body.rating, req.body.comment || null],
  )
  const { rows } = await query(`${SELECT_REVIEWS} WHERE r.menu_item_id = $1 AND r.user_id = $2`, [id, req.user.id])
  res.json({ review: toReview(rows[0]) })
})

// DELETE /api/menu/:id/reviews/:reviewId   (admin only) -> remove an offensive review
router.delete('/:reviewId', requireAuth, requireRole('admin'), validate(reviewIdSchema, 'params'), async (req, res) => {
  const { id, reviewId } = req.valid.params
  const { rowCount } = await query('DELETE FROM reviews WHERE id = $1 AND menu_item_id = $2', [reviewId, id])
  if (rowCount === 0) throw new HttpError(404, 'Review not found')
  res.status(204).end()
})

export default router
