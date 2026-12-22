import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'

const values = [
  { title: 'Bread first', text: 'Every meal starts with dough made that morning and baked on the clay walls of the tannour.' },
  { title: 'Local produce', text: 'We buy vegetables, herbs and labneh from farms in the Bekaa and the mountains.' },
  { title: 'Honest prices', text: 'Generous plates at prices that let you come back every week.' },
]

const stats = [
  { value: '2014', label: 'Year we opened' },
  { value: '40+', label: 'Dishes on the menu' },
  { value: '350', label: 'Orders a day' },
]

export default function About() {
  return (
    <>
      <PageHeader
        title="About us"
        subtitle="A small family kitchen that grew around one clay oven."
      />

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-2">
        <div className="space-y-4 text-charcoal/80">
          <h2 className="text-3xl font-bold text-charcoal">Our story</h2>
          <p>
            Tannour started as a bakery corner in Beirut where neighbours came for hot manakish
            before work. The oven never really cooled down, and soon we were grilling, making
            mezza and feeding whole families at lunch.
          </p>
          <p>
            Today we cook the same recipes, and we added online ordering so you can skip the queue:
            order from your phone, follow the status, and pick it up hot or have it delivered.
          </p>
          <Link to="/menu" className="inline-block font-semibold text-ember hover:underline">
            Browse the menu →
          </Link>
        </div>

        <dl className="grid grid-cols-3 gap-4 self-center">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl bg-white p-5 text-center ring-1 ring-sand">
              <dt className="text-xs text-charcoal/60">{s.label}</dt>
              <dd className="mt-1 font-display text-2xl font-bold text-ember sm:text-3xl">{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-sand">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-bold">What we care about</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {values.map((v) => (
              <article key={v.title} className="rounded-2xl bg-cream p-6">
                <h3 className="text-xl font-bold">{v.title}</h3>
                <p className="mt-2 text-charcoal/70">{v.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
