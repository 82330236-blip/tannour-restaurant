import { Router } from 'express'
import { z } from 'zod'
import { query, withTransaction } from '../db.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { HttpError } from '../utils/httpError.js'

const router = Router()

// Every route below needs a logged-in user.
router.use(requireAuth)

export const STATUSES = ['pending', 'preparing', 'ready', 'completed', 'cancelled']

// Which status can follow which. Admins move orders forward; nothing leaves completed/cancelled.
const NEXT_STATUS = {
  pending: ['preparing', 'cancelled'],
  preparing: ['ready', 'cancelled'],
  ready: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
}

const createOrderSchema = z
  .object({
    items: z
      .array(
        z.object({
          menuItemId: z.coerce.number().int().positive(),
          quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1').max(50, 'Maximum 50 per dish'),
        }),
      )
      .min(1, 'Your cart is empty')
      .max(30, 'Too many different dishes'),
    orderType: z.enum(['pickup', 'delivery']),
    phone: z.string().trim().regex(/^\+?[0-9 ()-]{7,20}$/, 'Enter a valid phone number'),
    address: z.string().trim().max(300).optional(),
    notes: z.string().trim().max(500).optional(),
  })
  .refine((o) => o.orderType === 'pickup' || (o.address && o.address.length >= 5), {
    path: ['address'],
    message: 'Delivery orders need an address',
  })

const statusSchema = z.object({ status: z.enum(STATUSES) })
const idSchema = z.object({ id: z.coerce.number().int().positive('Invalid id') })

// Loads orders with their lines and customer, in the API shape.
async function loadOrders(whereSql, params) {
  const { rows } = await query(
    `SELECT o.*, u.name AS customer_name, u.email AS customer_email,
       COALESCE(
         json_agg(json_build_object(
           'menuItemId', oi.menu_item_id, 'name', oi.item_name,
           'unitPrice', oi.unit_price, 'quantity', oi.quantity
         ) ORDER BY oi.id) FILTER (WHERE oi.id IS NOT NULL),
         '[]'
       ) AS items
     FROM orders o
     JOIN users u ON u.id = o.user_id
     LEFT JOIN order_items oi ON oi.order_id = o.id
     ${whereSql}
     GROUP BY o.id, u.id
     ORDER BY o.created_at DESC`,
    params,
  )
  return rows.map((r) => ({
    id: r.id,
    status: r.status,
    orderType: r.order_type,
    address: r.address,
    phone: r.phone,
    notes: r.notes,
    total: r.total,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    customer: { id: r.user_id, name: r.customer_name, email: r.customer_email },
    items: r.items.map((i) => ({ ...i, unitPrice: Number(i.unitPrice) })),
  }))
}

async function loadOrder(id) {
  const [order] = await loadOrders('WHERE o.id = $1', [id])
  if (!order) throw new HttpError(404, 'Order not found')
  return order
}

// POST /api/orders   -> place an order from the cart
router.post('/', validate(createOrderSchema), async (req, res) => {
  const { items, orderType, phone, address, notes } = req.body

  // Merge duplicate lines (same dish twice) into one.
  const quantities = new Map()
  for (const line of items) {
    quantities.set(line.menuItemId, (quantities.get(line.menuItemId) || 0) + line.quantity)
  }
  const ids = [...quantities.keys()]

  const orderId = await withTransaction(async (client) => {
    // Prices come from the database, never from the browser, so they can't be faked.
    const { rows: dishes } = await client.query(
      'SELECT id, name, price, is_available FROM menu_items WHERE id = ANY($1::int[])',
      [ids],
    )

    const missing = ids.filter((id) => !dishes.some((d) => d.id === id))
    if (missing.length) throw new HttpError(400, 'Some dishes in your cart no longer exist', { missing })

    const unavailable = dishes.filter((d) => !d.is_available).map((d) => d.name)
    if (unavailable.length) {
      throw new HttpError(400, `Not available right now: ${unavailable.join(', ')}`)
    }

    const total = dishes.reduce((sum, d) => sum + d.price * quantities.get(d.id), 0)

    const { rows } = await client.query(
      `INSERT INTO orders (user_id, order_type, phone, address, notes, total)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [req.user.id, orderType, phone, orderType === 'delivery' ? address : null, notes || null, total.toFixed(2)],
    )
    const newId = rows[0].id

    for (const d of dishes) {
      await client.query(
        `INSERT INTO order_items (order_id, menu_item_id, item_name, unit_price, quantity)
         VALUES ($1, $2, $3, $4, $5)`,
        [newId, d.id, d.name, d.price, quantities.get(d.id)],
      )
    }
    return newId
  })

  res.status(201).json({ order: await loadOrder(orderId) })
})

// GET /api/orders/mine   -> the logged-in customer's order history
router.get('/mine', async (req, res) => {
  res.json({ orders: await loadOrders('WHERE o.user_id = $1', [req.user.id]) })
})

// GET /api/orders?status=pending   (admin only) -> every order
router.get('/', requireRole('admin'), async (req, res) => {
  const status = req.query.status
  if (status && !STATUSES.includes(status)) throw new HttpError(400, 'Unknown status')
  const orders = status ? await loadOrders('WHERE o.status = $1', [status]) : await loadOrders('', [])
  res.json({ orders })
})

// GET /api/orders/:id   -> owner or admin
router.get('/:id', validate(idSchema, 'params'), async (req, res) => {
  const order = await loadOrder(req.valid.params.id)
  if (req.user.role !== 'admin' && order.customer.id !== req.user.id) {
    // 404 instead of 403 so customers can't discover other people's order ids
    throw new HttpError(404, 'Order not found')
  }
  res.json({ order })
})

// PATCH /api/orders/:id/status
//   admin    -> any allowed next status
//   customer -> may only cancel their own order while it is still pending
router.patch('/:id/status', validate(idSchema, 'params'), validate(statusSchema), async (req, res) => {
  const { id } = req.valid.params
  const { status } = req.body
  const order = await loadOrder(id)
  const isAdmin = req.user.role === 'admin'

  if (!isAdmin) {
    if (order.customer.id !== req.user.id) throw new HttpError(404, 'Order not found')
    if (status !== 'cancelled' || order.status !== 'pending') {
      throw new HttpError(403, 'You can only cancel an order while it is pending')
    }
  }

  if (!NEXT_STATUS[order.status].includes(status)) {
    throw new HttpError(409, `An order that is "${order.status}" can not become "${status}"`)
  }

  await query('UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2', [status, id])
  res.json({ order: await loadOrder(id) })
})

export default router
