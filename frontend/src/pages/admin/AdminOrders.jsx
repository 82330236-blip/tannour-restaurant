import { useCallback, useEffect, useState } from 'react'
import OrderCard from '../../components/OrderCard.jsx'
import { api } from '../../api/client.js'
import { STATUS_STYLES } from '../../utils/format.js'

// The next step for each status, shown as the main button on the order.
const NEXT = {
  pending: { status: 'preparing', label: 'Start preparing' },
  preparing: { status: 'ready', label: 'Mark ready' },
  ready: { status: 'completed', label: 'Complete' },
}

const filters = ['active', 'all', ...Object.keys(STATUS_STYLES)]

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [filter, setFilter] = useState('active')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(
    () =>
      api('/orders')
        .then((data) => {
          setOrders(data.orders)
          setError('')
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false)),
    [],
  )

  // Refresh every 15 seconds so new orders appear without reloading.
  useEffect(() => {
    load()
    const timer = setInterval(load, 15000)
    return () => clearInterval(timer)
  }, [load])

  async function setStatus(order, status) {
    if (status === 'cancelled' && !window.confirm(`Cancel order #${order.id}?`)) return
    setBusyId(order.id)
    try {
      const { order: updated } = await api(`/orders/${order.id}/status`, { method: 'PATCH', body: { status } })
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const visible = orders.filter((o) => {
    if (filter === 'all') return true
    if (filter === 'active') return ['pending', 'preparing', 'ready'].includes(o.status)
    return o.status === filter
  })

  const chip = (selected) =>
    `whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium capitalize ${
      selected ? 'bg-ember text-cream' : 'bg-white ring-1 ring-sand hover:bg-sand'
    }`

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-4xl font-bold">Orders</h1>
        <button type="button" onClick={load} className="text-sm font-semibold text-ember hover:underline">
          Refresh
        </button>
      </div>

      <div className="-mx-4 mt-6 flex gap-2 overflow-x-auto [scrollbar-width:none] px-4 pb-1 sm:mx-0 sm:px-0">
        {filters.map((f) => (
          <button key={f} type="button" onClick={() => setFilter(f)} className={chip(filter === f)}>
            {f}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mt-6 rounded-lg bg-ember/10 px-4 py-3 text-ember">{error}</p>}

      {loading ? (
        <p className="py-16 text-center text-charcoal/60">Loading orders…</p>
      ) : visible.length === 0 ? (
        <p className="py-16 text-center text-charcoal/60">No orders here.</p>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {visible.map((order) => {
            const next = NEXT[order.status]
            const busy = busyId === order.id
            return (
              <OrderCard
                key={order.id}
                order={order}
                showCustomer
                actions={
                  next && (
                    <>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setStatus(order, next.status)}
                        className="rounded-full bg-ember px-4 py-2 text-sm font-semibold text-cream hover:bg-ember-dark disabled:opacity-50"
                      >
                        {next.label}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setStatus(order, 'cancelled')}
                        className="rounded-full px-4 py-2 text-sm font-semibold text-charcoal/70 ring-1 ring-sand hover:bg-sand disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </>
                  )
                }
              />
            )
          })}
        </div>
      )}
    </div>
  )
}
