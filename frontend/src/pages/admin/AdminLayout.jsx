import { NavLink, Outlet } from 'react-router-dom'

const tabs = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/menu', label: 'Menu' },
  { to: '/admin/bookings', label: 'Bookings' },
  { to: '/admin/messages', label: 'Messages' },
]

// Frame for every admin page: title + tabs, then the selected page.
export default function AdminLayout() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav aria-label="Admin sections" className="flex gap-2 overflow-x-auto [scrollbar-width:none] overflow-y-hidden border-b border-sesame">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              `-mb-px whitespace-nowrap border-b-2 px-4 py-2 font-semibold ${
                isActive ? 'border-sumac text-sumac' : 'border-transparent text-ink/70 hover:text-ink'
              }`
            }
          >
            {t.label}
          </NavLink>
        ))}
      </nav>
      <div className="pt-8">
        <Outlet />
      </div>
    </section>
  )
}
