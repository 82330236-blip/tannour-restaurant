import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { formatPrice } from '../utils/format.js'

// Stays at the bottom while the customer is choosing food, so checkout is always one tap away.
export default function CartBar() {
  const { count, total } = useCart()
  const { pathname } = useLocation()
  if (!count || !(pathname === '/' || pathname.startsWith('/menu'))) return null

  return (
    <div className="pointer-events-none sticky bottom-0 z-30 px-4 pb-4">
      <Link
        to="/cart"
        className="pointer-events-auto mx-auto flex max-w-md animate-rise items-center justify-between rounded-xl bg-ink px-5 py-3.5 font-semibold text-flour shadow-lg hover:bg-thyme"
      >
        <span>
          {count} {count === 1 ? 'item' : 'items'} · <span key={total} className="inline-block animate-pop">{formatPrice(total)}</span>
        </span>
        <span className="text-lemon">View cart →</span>
      </Link>
    </div>
  )
}
