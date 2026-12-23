import { Router } from 'express'
import { query } from '../db.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth, requireRole('admin'))

// GET /api/admin/stats   -> numbers for the admin dashboard
router.get('/stats', async (req, res) => {
  const [totals, byStatus, topDishes, customers, unread, daily, bookings] = await Promise.all([
    query(`
      SELECT
        COUNT(*)::int AS orders,
        COALESCE(SUM(total) FILTER (WHERE status <> 'cancelled'), 0) AS revenue,
        COUNT(*) FILTER (WHERE created_at::date = CURRENT_DATE)::int AS orders_today,
        COALESCE(SUM(total) FILTER (WHERE status <> 'cancelled' AND created_at::date = CURRENT_DATE), 0) AS revenue_today
      FROM orders`),
    query('SELECT status, COUNT(*)::int AS count FROM orders GROUP BY status'),
    query(`
      SELECT oi.item_name AS name, SUM(oi.quantity)::int AS quantity
      FROM order_items oi
      JOIN orders o ON o.id = oi.order_id AND o.status <> 'cancelled'
      GROUP BY oi.item_name
      ORDER BY quantity DESC
      LIMIT 5`),
    query("SELECT COUNT(*)::int AS count FROM users WHERE role = 'customer'"),
    query('SELECT COUNT(*)::int AS count FROM contact_messages WHERE is_read = FALSE'),
    // One row per day for the last 7 days, including days without orders.
    query(`
      SELECT to_char(d, 'YYYY-MM-DD') AS date, COUNT(o.id)::int AS orders, COALESCE(SUM(o.total), 0) AS revenue
      FROM generate_series(CURRENT_DATE - 6, CURRENT_DATE, INTERVAL '1 day') d
      LEFT JOIN orders o ON o.created_at::date = d::date AND o.status <> 'cancelled'
      GROUP BY d
      ORDER BY d`),
    query("SELECT COUNT(*)::int AS count FROM reservations WHERE status = 'confirmed' AND reserved_date >= CURRENT_DATE"),
  ])

  const t = totals.rows[0]
  res.json({
    orders: t.orders,
    revenue: t.revenue,
    ordersToday: t.orders_today,
    revenueToday: t.revenue_today,
    ordersByStatus: Object.fromEntries(byStatus.rows.map((r) => [r.status, r.count])),
    topDishes: topDishes.rows,
    customers: customers.rows[0].count,
    unreadMessages: unread.rows[0].count,
    daily: daily.rows,
    upcomingReservations: bookings.rows[0].count,
  })
})

export default router
