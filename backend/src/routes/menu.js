import { Router } from 'express'
import { z } from 'zod'
import { query } from '../db.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { HttpError } from '../utils/httpError.js'

const router = Router()

// An image is either a path to a bundled photo ("images/x.jpg"), a web URL,
// or a photo uploaded by the admin as a base64 data URL (max ~1.5 MB).
const imageSchema = z
  .string()
  .max(2_000_000, 'Image is too large')
  .refine(
    (v) => /^data:image\/(jpeg|png|webp);base64,/.test(v) || /^https?:\/\//.test(v) || /^images\/[\w-]+\.(jpg|png|webp)$/.test(v),
    'Image must be an uploaded JPG/PNG/WebP or an image link',
  )
  .nullable()

const itemSchema = z.object({
  categoryId: z.coerce.number().int().positive('Choose a category'),
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  nameAr: z.string().trim().max(100).nullable().optional(),
  description: z.string().trim().min(5, 'Description must be at least 5 characters').max(1000),
  price: z.coerce.number().positive('Price must be above 0').max(1000, 'Price is too high'),
  imageUrl: imageSchema.optional(),
  isAvailable: z.boolean().optional(),
  photoCredit: z
    .object({
      author: z.string().max(120),
      licence: z.string().max(40),
      source: z.url().max(500),
    })
    .nullable()
    .optional(),
})

const idSchema = z.object({ id: z.coerce.number().int().positive('Invalid id') })

const SELECT_ITEMS = `
  SELECT m.*, c.name AS category_name, r.average AS rating, COALESCE(r.count, 0) AS review_count
  FROM menu_items m
  JOIN categories c ON c.id = m.category_id
  LEFT JOIN (
    SELECT menu_item_id, ROUND(AVG(rating), 1) AS average, COUNT(*)::int AS count
    FROM reviews GROUP BY menu_item_id
  ) r ON r.menu_item_id = m.id`

// DB row (snake_case) -> API shape (camelCase), same shape the React app uses.
function toDish(row) {
  return {
    id: row.id,
    categoryId: row.category_id,
    category: row.category_name,
    name: row.name,
    nameAr: row.name_ar,
    description: row.description,
    price: row.price,
    imageUrl: row.image_url,
    isAvailable: row.is_available,
    rating: row.rating, // average stars, null when nobody reviewed it yet
    reviewCount: row.review_count,
    photoCredit: row.photo_author
      ? { author: row.photo_author, licence: row.photo_licence, source: row.photo_source }
      : null,
  }
}

async function findDish(id) {
  const { rows } = await query(`${SELECT_ITEMS} WHERE m.id = $1`, [id])
  if (!rows[0]) throw new HttpError(404, 'Dish not found')
  return toDish(rows[0])
}

async function assertCategoryExists(categoryId) {
  const { rowCount } = await query('SELECT 1 FROM categories WHERE id = $1', [categoryId])
  if (rowCount === 0) throw new HttpError(400, 'Validation failed', [{ field: 'categoryId', message: 'Category does not exist' }])
}

// GET /api/menu?category=3&search=kafta   (public)
router.get('/', async (req, res) => {
  const conditions = []
  const params = []

  if (req.query.category) {
    params.push(Number(req.query.category))
    conditions.push(`m.category_id = $${params.length}`)
  }
  if (req.query.search) {
    params.push(`%${String(req.query.search).slice(0, 100)}%`)
    conditions.push(`(m.name ILIKE $${params.length} OR m.description ILIKE $${params.length})`)
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''
  const { rows } = await query(`${SELECT_ITEMS} ${where} ORDER BY c.sort_order, m.id`, params)
  res.json({ items: rows.map(toDish) })
})

// GET /api/menu/:id   (public)
router.get('/:id', validate(idSchema, 'params'), async (req, res) => {
  res.json({ item: await findDish(req.valid.params.id) })
})

// POST /api/menu   (admin only)
router.post('/', requireAuth, requireRole('admin'), validate(itemSchema), async (req, res) => {
  const d = req.body
  await assertCategoryExists(d.categoryId)
  const { rows } = await query(
    `INSERT INTO menu_items
       (category_id, name, description, price, image_url, is_available, photo_author, photo_licence, photo_source, name_ar)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING id`,
    [
      d.categoryId, d.name, d.description, d.price, d.imageUrl ?? null, d.isAvailable ?? true,
      d.photoCredit?.author ?? null, d.photoCredit?.licence ?? null, d.photoCredit?.source ?? null,
      d.nameAr || null,
    ],
  )
  res.status(201).json({ item: await findDish(rows[0].id) })
})

// PUT /api/menu/:id   (admin only) -> replaces the dish's details
router.put('/:id', requireAuth, requireRole('admin'), validate(idSchema, 'params'), validate(itemSchema), async (req, res) => {
  const { id } = req.valid.params
  const d = req.body
  await assertCategoryExists(d.categoryId)
  const { rowCount } = await query(
    `UPDATE menu_items
     SET category_id = $1, name = $2, description = $3, price = $4, image_url = $5,
         is_available = $6, photo_author = $7, photo_licence = $8, photo_source = $9,
         name_ar = $10, updated_at = NOW()
     WHERE id = $11`,
    [
      d.categoryId, d.name, d.description, d.price, d.imageUrl ?? null, d.isAvailable ?? true,
      d.photoCredit?.author ?? null, d.photoCredit?.licence ?? null, d.photoCredit?.source ?? null,
      d.nameAr || null, id,
    ],
  )
  if (rowCount === 0) throw new HttpError(404, 'Dish not found')
  res.json({ item: await findDish(id) })
})

// DELETE /api/menu/:id   (admin only)
// Past orders keep the dish name and price (order_items.item_name / unit_price).
router.delete('/:id', requireAuth, requireRole('admin'), validate(idSchema, 'params'), async (req, res) => {
  const { rowCount } = await query('DELETE FROM menu_items WHERE id = $1', [req.valid.params.id])
  if (rowCount === 0) throw new HttpError(404, 'Dish not found')
  res.status(204).end()
})

export default router
