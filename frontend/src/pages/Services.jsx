import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'

const services = [
  {
    title: 'Online ordering',
    text: 'Order from the menu, pay on pickup or delivery, and follow every step from "pending" to "ready".',
    cta: { to: '/menu', label: 'Start an order' },
  },
  {
    title: 'Delivery',
    text: 'We deliver within 5 km of the restaurant. Most orders arrive in 30 to 45 minutes.',
  },
  {
    title: 'Takeaway',
    text: 'Order ahead and pick it up at the counter, no waiting in line.',
  },
  {
    title: 'Dine-in',
    text: 'Sixty seats around the open kitchen, so you can watch the bread go into the oven.',
  },
  {
    title: 'Party planner',
    text: 'Having guests? Our AI planner suggests the dishes and quantities for your table. For very large events, contact us for a quote.',
    cta: { to: '/party-planner', label: 'Plan a party' },
  },
  {
    title: 'Order tracking',
    text: 'Your account keeps your order history, so you can see past orders and reorder your favourites.',
  },
]

export default function Services() {
  return (
    <>
      <PageHeader
        title="Services"
        subtitle="However you want to eat with us, we have a way to make it easy."
      />

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <article
              key={s.title}
              className="flex flex-col rounded-2xl bg-white p-6 shadow-sm ring-1 ring-sand"
            >
              <span className="font-display text-sm font-bold text-ember">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h2 className="mt-2 text-xl font-bold">{s.title}</h2>
              <p className="mt-2 flex-1 text-charcoal/70">{s.text}</p>
              {s.cta && (
                <Link to={s.cta.to} className="mt-4 font-semibold text-ember hover:underline">
                  {s.cta.label} →
                </Link>
              )}
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
