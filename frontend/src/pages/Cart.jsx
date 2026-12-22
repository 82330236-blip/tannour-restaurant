import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import FormField from '../components/FormField.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../api/client.js'
import { formatPrice } from '../utils/format.js'

function validateCheckout(form) {
  const errors = {}
  if (!/^\+?[0-9 ()-]{7,20}$/.test(form.phone.trim())) errors.phone = 'Enter a valid phone number'
  if (form.orderType === 'delivery' && form.address.trim().length < 5) errors.address = 'Delivery orders need an address'
  return errors
}

export default function Cart() {
  const { items, total, updateQuantity, removeItem, clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ orderType: 'pickup', phone: user?.phone || '', address: '', notes: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function placeOrder(e) {
    e.preventDefault()
    setMessage('')
    const found = validateCheckout(form)
    setErrors(found)
    if (Object.keys(found).length) return

    setBusy(true)
    try {
      // Only ids and quantities are sent: the server looks up the real prices.
      const { order } = await api('/orders', {
        method: 'POST',
        body: {
          items: items.map((line) => ({ menuItemId: line.id, quantity: line.quantity })),
          orderType: form.orderType,
          phone: form.phone.trim(),
          ...(form.orderType === 'delivery' ? { address: form.address.trim() } : {}),
          ...(form.notes.trim() ? { notes: form.notes.trim() } : {}),
        },
      })
      clearCart()
      navigate('/account', { state: { placedOrderId: order.id } })
    } catch (err) {
      setErrors(err.fieldErrors?.() ?? {})
      setMessage(err.message)
    } finally {
      setBusy(false)
    }
  }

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
        <div className="space-y-3 lg:col-span-2">
          <ul className="divide-y divide-sand rounded-2xl bg-white ring-1 ring-sand">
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
                    onClick={() => updateQuantity(line.id, Math.min(50, line.quantity + 1))}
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
          <button type="button" onClick={clearCart} className="text-sm text-charcoal/60 hover:text-ember">
            Clear cart
          </button>
        </div>

        <aside className="h-fit space-y-4 rounded-2xl bg-white p-6 ring-1 ring-sand">
          <h2 className="text-xl font-bold">Checkout</h2>
          <div className="flex justify-between border-b border-sand pb-4">
            <span>Total</span>
            <span className="text-xl font-bold text-ember">{formatPrice(total)}</span>
          </div>

          {!user ? (
            <div className="space-y-3">
              <p className="text-sm text-charcoal/70">Log in or create an account to place your order.</p>
              <Link
                to="/login"
                state={{ from: '/cart' }}
                className="block rounded-full bg-ember px-6 py-3 text-center font-semibold text-cream hover:bg-ember-dark"
              >
                Log in to checkout
              </Link>
              <Link to="/signup" state={{ from: '/cart' }} className="block text-center text-sm font-semibold text-ember hover:underline">
                Create an account
              </Link>
            </div>
          ) : (
            <form onSubmit={placeOrder} noValidate className="space-y-4">
              {message && (
                <p role="alert" className="rounded-lg bg-ember/10 px-3 py-2 text-sm text-ember">
                  {message}
                </p>
              )}

              <fieldset>
                <legend className="text-sm font-medium">How do you want it?</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {['pickup', 'delivery'].map((type) => (
                    <label
                      key={type}
                      className={`cursor-pointer rounded-lg px-3 py-2 text-center text-sm font-semibold capitalize ring-1 ${
                        form.orderType === type ? 'bg-ember text-cream ring-ember' : 'ring-sand hover:bg-sand'
                      }`}
                    >
                      <input
                        type="radio"
                        name="orderType"
                        value={type}
                        checked={form.orderType === type}
                        onChange={handleChange}
                        className="sr-only"
                      />
                      {type}
                    </label>
                  ))}
                </div>
              </fieldset>

              <FormField label="Phone" name="phone" type="tel" value={form.phone} onChange={handleChange} error={errors.phone} />
              {form.orderType === 'delivery' && (
                <FormField label="Delivery address" name="address" value={form.address} onChange={handleChange} error={errors.address} />
              )}
              <FormField label="Notes (optional)" as="textarea" rows="2" name="notes" value={form.notes} onChange={handleChange} error={errors.notes} />

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-full bg-ember px-6 py-3 font-semibold text-cream hover:bg-ember-dark disabled:opacity-50"
              >
                {busy ? 'Placing order…' : `Place order · ${formatPrice(total)}`}
              </button>
              <p className="text-xs text-charcoal/50">Pay in cash on pickup or delivery.</p>
            </form>
          )}
        </aside>
      </section>
    </>
  )
}
