import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

// Wraps pages that need a logged-in user (and optionally a role).
// The backend checks the same rules again; this only keeps the UI tidy.
export default function RequireAuth({ role, children }) {
  const { user, checking } = useAuth()
  const location = useLocation()

  if (checking) {
    return <p className="py-24 text-center text-charcoal/60">Loading…</p>
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  if (role && user.role !== role) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-24 text-center sm:px-6">
        <h1 className="text-4xl font-bold">Access denied</h1>
        <p className="mt-3 text-charcoal/70">This page is only for {role}s.</p>
      </section>
    )
  }
  return children
}
