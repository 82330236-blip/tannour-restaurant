import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import OrderCard from '../OrderCard.jsx'
import { api } from '../../api/client.js'
import { useCart } from '../../context/CartContext.jsx'
import { useMenu } from '../../context/MenuContext.jsx'

const outlineButton = 'rounded-lg px-4 py-2 text-sm font-semibold ring-1 ring-ink/20 hover:bg-sesame'

export default function MyOrders() {
  const placedOrderId = useLocation().state?.placedOrderId
  const navigate = useNavigate()
  const { addItem } = useCart()
  const { getItem } = useMenu()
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

  // Puts the dishes of an old order in the cart, at today's prices.
  function orderAgain(order) {
    const skipped = []
    for (const line of order.items) {
      const dish = getItem(line.menuItemId)
      if (dish?.isAvailable) addItem(dish, line.quantity)
      else skipped.push(line.name)
    }
    if (skipped.length === order.items.length) return setError('None of these dishes are available today.')
    navigate('/cart', { state: { skipped } })
  }

  if (loading) return <p className="py-16 text-center text-ink/70">Loading your orders…</p>

  const isPast = (o) => ['completed', 'cancelled'].includes(o.status)
  const active = orders.filter((o) => !isPast(o))
  const past = orders.filter(isPast)

  return (
    <div className="space-y-10">
      {placedOrderId && (
        <p role="status" className="rounded-lg bg-lemon px-4 py-3 font-medium">
          Thank you! Order #{placedOrderId} was placed. You can follow it below.
        </p>
      )}
      {error && <p role="alert" className="rounded-lg bg-sumac/10 px-4 py-3 text-sumac">{error}</p>}

      {orders.length === 0 && !error && (
        <div className="py-12 text-center">
          <p>You have not ordered yet.</p>
          <Link to="/menu" className="mt-4 inline-block rounded-lg bg-sumac px-6 py-3 font-semibold text-white hover:bg-sumac-dark">
            Browse the menu
          </Link>
        </div>
      )}

      {active.length > 0 && (
        <section>
          <h2 className="text-3xl">In progress</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {active.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                highlight={order.id === placedOrderId}
                actions={
                  order.status === 'pending' && (
                    <button type="button" onClick={() => cancel(order)} className={outlineButton}>Cancel order</button>
                  )
                }
              />
            ))}
          </div>
        </section>
      )}

      {past.length > 0 && (
        <section>
          <h2 className="text-3xl">Past orders</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {past.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                linkDishes={order.status === 'completed'}
                actions={<button type="button" onClick={() => orderAgain(order)} className={outlineButton}>Order again</button>}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
