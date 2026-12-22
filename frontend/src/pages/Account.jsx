import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import OrderCard from '../components/OrderCard.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../api/client.js'
import { formatPrice } from '../utils/format.js'

// User dashboard: profile, order history and live order status.
export default function Account() {
  const { user } = useAuth()
  const location = useLocation()
  const placedOrderId = location.state?.placedOrderId
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(
    () =>
      api('/orders/mine')
        .then((data) => {
          setOrders(data.orders)
          setError('')
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false)),
    [],
  )

  // Load now, then refresh every 20 seconds so status changes show up by themselves.
  useEffect(() => {
    load()
    const timer = setInterval(load, 20000)
    return () => clearInterval(timer)
  }, [load])

  async function cancel(order) {
    if (!window.confirm(`Cancel order #${order.id}?`)) return
    try {
      const { order: updated } = await api(`/orders/${order.id}/status`, { method: 'PATCH', body: { status: 'cancelled' } })
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)))
    } catch (err) {
      setError(err.message)
    }
  }

  const active = orders.filter((o) => !['completed', 'cancelled'].includes(o.status))
  const past = orders.filter((o) => ['completed', 'cancelled'].includes(o.status))
  const spent = orders.filter((o) => o.status !== 'cancelled').reduce((sum, o) => sum + o.total, 0)

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-wider text-olive">My account</p>
      <h1 className="text-4xl font-bold">Hello, {user.name.split(' ')[0]}</h1>

      {placedOrderId && (
        <p role="status" className="mt-6 rounded-lg bg-olive/10 px-4 py-3 text-olive">
          Thank you! Order #{placedOrderId} was placed. You can follow its status below.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-6 rounded-lg bg-ember/10 px-4 py-3 text-ember">
          {error}
        </p>
      )}

      <dl className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 ring-1 ring-sand">
          <dt className="text-sm text-charcoal/60">Orders placed</dt>
          <dd className="font-display text-3xl font-bold">{orders.length}</dd>
        </div>
        <div className="rounded-2xl bg-white p-5 ring-1 ring-sand">
          <dt className="text-sm text-charcoal/60">In progress</dt>
          <dd className="font-display text-3xl font-bold text-ember">{active.length}</dd>
        </div>
        <div className="rounded-2xl bg-white p-5 ring-1 ring-sand">
          <dt className="text-sm text-charcoal/60">Total spent</dt>
          <dd className="font-display text-3xl font-bold">{formatPrice(spent)}</dd>
        </div>
      </dl>

      <div className="mt-6 rounded-2xl bg-white p-5 text-sm ring-1 ring-sand">
        <p><span className="text-charcoal/60">Email:</span> {user.email}</p>
        {user.phone && <p><span className="text-charcoal/60">Phone:</span> {user.phone}</p>}
      </div>

      {loading ? (
        <p className="py-16 text-center text-charcoal/60">Loading your orders…</p>
      ) : orders.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-charcoal/70">You have not ordered yet.</p>
          <Link to="/menu" className="mt-4 inline-block rounded-full bg-ember px-6 py-3 font-semibold text-cream">
            Browse the menu
          </Link>
        </div>
      ) : (
        <>
          <h2 className="mt-10 text-2xl font-bold">Current orders</h2>
          {active.length === 0 ? (
            <p className="mt-2 text-charcoal/60">Nothing in progress.</p>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {active.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  highlight={order.id === placedOrderId}
                  actions={
                    order.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => cancel(order)}
                        className="rounded-full px-4 py-2 text-sm font-semibold text-ember ring-1 ring-ember/30 hover:bg-ember hover:text-cream"
                      >
                        Cancel order
                      </button>
                    )
                  }
                />
              ))}
            </div>
          )}

          {past.length > 0 && (
            <>
              <h2 className="mt-10 text-2xl font-bold">Past orders</h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {past.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </section>
  )
}
