import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'

function CartLink({ onClick }) {
  const { count } = useCart()
  return (
    <Link
      to="/cart"
      onClick={onClick}
      aria-label={`Cart, ${count} items`}
      data-cart
      className="relative rounded-full p-2 text-ink hover:text-sumac"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M6 7h12l-1 13H7L6 7z" />
        <path d="M9 7a3 3 0 0 1 6 0" />
      </svg>
      {count > 0 && (
        <span key={count} className="absolute -right-1 -top-1 grid h-5 min-w-5 animate-pop place-items-center rounded-full bg-sumac px-1 text-xs font-bold text-flour">
          {count}
        </span>
      )}
    </Link>
  )
}

const links = [
  { to: '/menu', label: 'Menu' },
  { to: '/book', label: 'Book a table' },
  { to: '/party-planner', label: 'Plan a party' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/contact', label: 'Contact' },
]

function linkClass({ isActive }) {
  return isActive ? 'text-sumac font-semibold' : 'text-ink/80 hover:text-sumac transition-colors'
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const close = () => setOpen(false)

  // Logged-in users get a link to their dashboard; admins to the admin area.
  const accountLink = user ? { to: isAdmin ? '/admin' : '/account', label: isAdmin ? 'Admin' : 'My account' } : null

  function handleLogout() {
    logout()
    close()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-sesame bg-flour">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" onClick={close} className="flex items-center gap-2">
          <img src="favicon.svg" alt="" className="h-10 w-10" />
          <span className="font-display text-3xl leading-none">Tannour</span>
          <span lang="ar" className="font-display text-2xl leading-none text-thyme">تنّور</span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-6 lg:flex">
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

          <div className="hidden items-center gap-3 lg:flex">
            {user ? (
              <>
                <NavLink to={accountLink.to} className={linkClass}>
                  {accountLink.label}
                </NavLink>
                <button type="button" onClick={handleLogout} className="text-sm text-ink/70 hover:text-sumac">
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={linkClass}>
                  Log in
                </NavLink>
                <Link
                  to="/signup"
                  className="rounded-lg bg-sumac px-5 py-2 text-sm font-semibold text-flour hover:bg-sumac-dark"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label="Toggle navigation"
            className="rounded-md p-2 lg:hidden"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile links */}
      {open && (
        <ul className="animate-drop space-y-1 border-t border-sesame px-4 pb-4 pt-2 lg:hidden">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} end={l.to === '/'} onClick={close} className={(s) => `block py-2 ${linkClass(s)}`}>
                {l.label}
              </NavLink>
            </li>
          ))}
          <li className="border-t border-sesame pt-2">
            {user ? (
              <div className="flex items-center justify-between">
                <NavLink to={accountLink.to} onClick={close} className={(s) => `block py-2 ${linkClass(s)}`}>
                  {accountLink.label}
                </NavLink>
                <button type="button" onClick={handleLogout} className="py-2 text-sm text-ink/70">
                  Log out
                </button>
              </div>
            ) : (
              <div className="flex gap-4">
                <NavLink to="/login" onClick={close} className={(s) => `block py-2 ${linkClass(s)}`}>
                  Log in
                </NavLink>
                <NavLink to="/signup" onClick={close} className={(s) => `block py-2 ${linkClass(s)}`}>
                  Sign up
                </NavLink>
              </div>
            )}
          </li>
        </ul>
      )}
    </header>
  )
}
