import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'

const services = [
  { title: 'Online ordering', text: 'Order from the menu and follow every step until your food is ready.', cta: { to: '/menu', label: 'Order food' } },
  { title: 'Pickup and delivery', text: 'Collect your order at the counter, or have it delivered within 5 km of the restaurant. You pay in cash.', cta: { to: '/menu', label: 'See the menu' } },
  { title: 'Eating here', text: 'Sixty seats around the open kitchen. Choose a day and time, and see at once which tables are free.', cta: { to: '/book', label: 'Book a table' } },
  { title: 'Party planner', text: 'Having guests? Our AI planner suggests the dishes and quantities for your table.', cta: { to: '/party-planner', label: 'Plan a party' } },
  { title: 'Your account', text: 'See your past orders, order them again in one tap, and review the dishes you tried.', cta: { to: '/account', label: 'Open my account' } },
  { title: 'Large events', text: 'For weddings, office lunches or more than 12 guests at the restaurant, ask us for a quote.', cta: { to: '/contact', label: 'Contact us' } },
]

export default function Services() {
  return (
    <>
      <PageHeader title="Services" arabic="خدماتنا" subtitle="Eat at home, at your party or with us." />

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <article key={s.title} className="flex flex-col border-t-4 border-thyme pt-4">
              <h2 className="text-3xl">{s.title}</h2>
              <p className="mt-2 flex-1 text-ink/80">{s.text}</p>
              <Link to={s.cta.to} className="mt-4 w-fit py-1 font-semibold text-sumac underline underline-offset-4 hover:text-sumac-dark">
                {s.cta.label}
              </Link>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
