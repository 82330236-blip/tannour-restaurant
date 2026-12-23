import { Link } from 'react-router-dom'

const highlights = [
  {
    title: 'Baked in a clay oven',
    text: 'Our bread comes out of the tannour minutes before it reaches you.',
  },
  {
    title: 'Order in a few taps',
    text: 'Pick your dishes, check out, and follow your order until it is ready.',
  },
  {
    title: 'Fresh every morning',
    text: 'Vegetables from local farms, meat marinated overnight, nothing frozen.',
  },
]

const steps = ['Browse the menu', 'Add to your cart', 'Place your order', 'Track it live']

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-charcoal text-cream">
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-ember/40 blur-3xl"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 sm:px-6 md:grid-cols-2 md:py-28">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-ember">
              Lebanese kitchen · Beirut
            </p>
            <h1 className="mt-4 text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              Warm bread, open fire, and food worth waiting for.
            </h1>
            <p className="mt-5 max-w-md text-cream/75">
              Manakish, grills and mezza made the way our grandparents made them. Order online
              and we will have it hot when you arrive.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/menu"
                className="rounded-full bg-ember px-6 py-3 font-semibold hover:bg-ember-dark"
              >
                See the menu
              </Link>
              <Link
                to="/about"
                className="rounded-full border border-cream/30 px-6 py-3 font-semibold hover:bg-cream/10"
              >
                Our story
              </Link>
            </div>
          </div>

          {/* Decorative "oven" made with CSS only */}
          <div className="mx-auto hidden aspect-square w-full max-w-sm place-items-center md:grid">
            <div className="grid h-full w-full place-items-center rounded-full border-8 border-sand/20 bg-gradient-to-br from-ember to-ember-dark shadow-2xl">
              <div className="grid h-2/3 w-2/3 place-items-center rounded-full bg-charcoal/80">
                <span className="font-display text-5xl font-bold text-sand">تنّور</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          {highlights.map((h) => (
            <article key={h.title} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-sand">
              <h2 className="text-xl font-bold">{h.title}</h2>
              <p className="mt-2 text-charcoal/70">{h.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* AI party planner */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-olive p-8 text-cream">
          <div className="max-w-xl">
            <h2 className="text-3xl font-bold">Having guests over?</h2>
            <p className="mt-2 text-cream/85">
              Tell our AI planner who is coming and what they like. It suggests the dishes and how many of each to order.
            </p>
          </div>
          <Link to="/party-planner" className="rounded-full bg-cream px-6 py-3 font-semibold text-charcoal hover:bg-sand">
            Plan a party
          </Link>
        </div>
      </section>

      {/* How ordering works */}
      <section className="bg-sand">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-bold">How ordering works</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s} className="flex items-center gap-4 rounded-xl bg-cream p-5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-olive font-bold text-cream">
                  {i + 1}
                </span>
                <span className="font-medium">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}
