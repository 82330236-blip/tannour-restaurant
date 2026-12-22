import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client.js'
import { formatPrice, STATUS_STYLES } from '../../utils/format.js'

function Stat({ label, value, accent }) {
  return (
    <div className="rounded-2xl bg-white p-5 ring-1 ring-sand">
      <dt className="text-sm text-charcoal/60">{label}</dt>
      <dd className={`mt-1 font-display text-3xl font-bold ${accent ? 'text-ember' : ''}`}>{value}</dd>
    </div>
  )
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/admin/stats')
      .then(setStats)
      .catch((err) => setError(err.message))
  }, [])

  if (error) return <p role="alert" className="rounded-lg bg-ember/10 px-4 py-3 text-ember">{error}</p>
  if (!stats) return <p className="py-16 text-center text-charcoal/60">Loading…</p>

  const waiting = (stats.ordersByStatus.pending || 0) + (stats.ordersByStatus.preparing || 0)
  const maxTop = Math.max(1, ...stats.topDishes.map((d) => d.quantity))

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-bold">Dashboard</h1>

      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Orders today" value={stats.ordersToday} />
        <Stat label="Revenue today" value={formatPrice(stats.revenueToday)} accent />
        <Stat label="All orders" value={stats.orders} />
        <Stat label="Total revenue" value={formatPrice(stats.revenue)} />
        <Stat label="Waiting to be prepared" value={waiting} accent={waiting > 0} />
        <Stat label="Customers" value={stats.customers} />
        <Stat label="Unread messages" value={stats.unreadMessages} accent={stats.unreadMessages > 0} />
      </dl>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl bg-white p-6 ring-1 ring-sand">
          <h2 className="text-xl font-bold">Orders by status</h2>
          <ul className="mt-4 space-y-2">
            {Object.entries(STATUS_STYLES).map(([status, s]) => (
              <li key={status} className="flex items-center justify-between">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${s.className}`}>{s.label}</span>
                <span className="font-semibold">{stats.ordersByStatus[status] || 0}</span>
              </li>
            ))}
          </ul>
          <Link to="/admin/orders" className="mt-4 inline-block font-semibold text-ember hover:underline">
            Manage orders →
          </Link>
        </section>

        <section className="rounded-2xl bg-white p-6 ring-1 ring-sand">
          <h2 className="text-xl font-bold">Most ordered dishes</h2>
          {stats.topDishes.length === 0 ? (
            <p className="mt-4 text-charcoal/60">No orders yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {stats.topDishes.map((d) => (
                <li key={d.name}>
                  <div className="flex justify-between text-sm">
                    <span>{d.name}</span>
                    <span className="font-semibold">{d.quantity}</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-sand">
                    <div className="h-2 rounded-full bg-ember" style={{ width: `${(d.quantity / maxTop) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
