import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'

function CartLink({ onClick }) {
  const { count } = useCart()
  return (
    <Link
      to="/cart"
      onClick={onClick}
      aria-label={`Cart, ${count} items`}
      className="relative rounded-full p-2 text-charcoal hover:text-ember"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M6 7h12l-1 13H7L6 7z" />
        <path d="M9 7a3 3 0 0 1 6 0" />
      </svg>
      {count > 0 && (
        <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-ember px-1 text-xs font-bold text-cream">
          {count}
        </span>
      )}
    </Link>
  )
}

const links = [
  { to: '/', label: 'Home' },
  { to: '/menu', label: 'Menu' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/contact', label: 'Contact' },
]

function linkClass({ isActive }) {
  return isActive
    ? 'text-ember font-semibold'
    : 'text-charcoal/80 hover:text-ember transition-colors'
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className="sticky top-0 z-40 border-b border-sand bg-cream/95 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" onClick={close} className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-ember font-display text-lg font-bold text-cream">
            T
          </span>
          <span className="font-display text-2xl font-bold tracking-tight">Tannour</span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} end={l.to === '/'} className={linkClass}>
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <CartLink onClick={close} />
          <Link
            to="/menu"
            className="hidden rounded-full bg-ember px-5 py-2 text-sm font-semibold text-cream hover:bg-ember-dark md:inline-block"
          >
            Order now
          </Link>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label="Toggle navigation"
          className="rounded-md p-2 md:hidden"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
        </div>
      </nav>

      {/* Mobile links */}
      {open && (
        <ul className="space-y-1 border-t border-sand px-4 pb-4 pt-2 md:hidden">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} end={l.to === '/'} onClick={close} className={(s) => `block py-2 ${linkClass(s)}`}>
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
      )}
    </header>
  )
}
