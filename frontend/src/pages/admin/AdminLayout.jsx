import { NavLink, Outlet } from 'react-router-dom'

const tabs = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/menu', label: 'Menu' },
  { to: '/admin/messages', label: 'Messages' },
]

// Frame for every admin page: title + tabs, then the selected page.
export default function AdminLayout() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-wider text-olive">Admin</p>
      <nav aria-label="Admin sections" className="mt-3 flex gap-2 overflow-x-auto [scrollbar-width:none] overflow-y-hidden border-b border-sand">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              `-mb-px whitespace-nowrap border-b-2 px-4 py-2 font-semibold ${
                isActive ? 'border-ember text-ember' : 'border-transparent text-charcoal/60 hover:text-charcoal'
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
