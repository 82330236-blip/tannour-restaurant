import { useSearchParams } from 'react-router-dom'
import MyBookings from '../components/account/MyBookings.jsx'
import MyOrders from '../components/account/MyOrders.jsx'
import MyProfile from '../components/account/MyProfile.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const tabs = [
  { id: 'orders', label: 'Orders', Panel: MyOrders },
  { id: 'bookings', label: 'Table bookings', Panel: MyBookings },
  { id: 'profile', label: 'Profile', Panel: MyProfile },
]

// Customer dashboard.
export default function Account() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const active = tabs.find((t) => t.id === params.get('tab')) ?? tabs[0]

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-5xl sm:text-6xl">Hello, {user.name.split(' ')[0]}</h1>
      <nav aria-label="My account" className="mt-5 flex gap-1 overflow-x-auto overflow-y-hidden border-b border-ink/15 [scrollbar-width:none]">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-current={t === active ? 'page' : undefined}
            onClick={() => setParams({ tab: t.id })}
            className={`-mb-px whitespace-nowrap border-b-3 px-4 py-3 font-semibold ${
              t === active ? 'border-sumac text-sumac' : 'border-transparent text-ink/70 hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>
      <div className="pt-8">
        <active.Panel />
      </div>
    </section>
  )
}
