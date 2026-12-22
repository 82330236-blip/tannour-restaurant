import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import { useCart } from '../context/CartContext.jsx'
import { formatPrice } from '../data/menu.js'

export default function Cart() {
  const { items, total, updateQuantity, removeItem, clearCart } = useCart()

  if (items.length === 0) {
    return (
      <>
        <PageHeader title="Your cart" />
        <section className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6">
          <p className="text-charcoal/70">Your cart is empty.</p>
          <Link
            to="/menu"
            className="mt-6 inline-block rounded-full bg-ember px-6 py-3 font-semibold text-cream hover:bg-ember-dark"
          >
            Browse the menu
          </Link>
        </section>
      </>
    )
  }

  return (
    <>
      <PageHeader title="Your cart" />
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-3">
        <ul className="divide-y divide-sand rounded-2xl bg-white ring-1 ring-sand lg:col-span-2">
          {items.map((line) => (
            <li key={line.id} className="flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap">
              <div className="min-w-0 flex-1">
                <Link to={`/menu/${line.id}`} className="font-semibold hover:text-ember">
                  {line.name}
                </Link>
                <p className="text-sm text-charcoal/60">{formatPrice(line.price)} each</p>
              </div>

              <div className="flex items-center rounded-full ring-1 ring-sand">
                <button
                  type="button"
                  aria-label={`Decrease ${line.name}`}
                  onClick={() => updateQuantity(line.id, line.quantity - 1)}
                  className="h-9 w-9"
                >
                  −
                </button>
                <span className="w-6 text-center text-sm font-semibold">{line.quantity}</span>
                <button
                  type="button"
                  aria-label={`Increase ${line.name}`}
                  onClick={() => updateQuantity(line.id, line.quantity + 1)}
                  className="h-9 w-9"
                >
                  +
                </button>
              </div>

              <span className="w-20 text-right font-semibold">{formatPrice(line.price * line.quantity)}</span>

              <button
                type="button"
                onClick={() => removeItem(line.id)}
                className="text-sm text-charcoal/50 hover:text-ember"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>

        <aside className="h-fit space-y-4 rounded-2xl bg-white p-6 ring-1 ring-sand">
          <h2 className="text-xl font-bold">Summary</h2>
          <div className="flex justify-between">
            <span>Total</span>
            <span className="text-xl font-bold text-ember">{formatPrice(total)}</span>
          </div>
          {/* Phase 2: checkout sends the cart to POST /api/orders (login required). */}
          <button
            type="button"
            disabled
            className="w-full cursor-not-allowed rounded-full bg-ember/50 px-6 py-3 font-semibold text-cream"
            title="Checkout is added with the backend in Phase 2"
          >
            Checkout (coming soon)
          </button>
          <button type="button" onClick={clearCart} className="w-full text-sm text-charcoal/60 hover:text-ember">
            Clear cart
          </button>
        </aside>
      </section>
    </>
  )
}
