import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import DishArt from '../components/DishArt.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useMenu } from '../context/MenuContext.jsx'
import { formatPrice } from '../utils/format.js'

export default function Menu() {
  const [activeCategory, setActiveCategory] = useState(0) // 0 = all
  const [search, setSearch] = useState('')
  const { addItem } = useCart()
  const { categories, items: menuItems, getCategoryName, loading, error, reload } = useMenu()

  const query = search.trim().toLowerCase()
  const visible = menuItems.filter((item) => {
    const inCategory = activeCategory === 0 || item.categoryId === activeCategory
    const matches =
      item.name.toLowerCase().includes(query) || item.description.toLowerCase().includes(query)
    return inCategory && matches
  })

  const chip = (selected) =>
    `whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${
      selected ? 'bg-ember text-cream' : 'bg-white ring-1 ring-sand hover:bg-sand'
    }`

  return (
    <>
      <PageHeader title="Menu" subtitle="Everything is made to order. Tap a dish for details." />

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="-mx-4 flex gap-2 overflow-x-auto [scrollbar-width:none] px-4 pb-1 md:mx-0 md:px-0">
            <button type="button" className={chip(activeCategory === 0)} onClick={() => setActiveCategory(0)}>
              All
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                className={chip(activeCategory === c.id)}
                onClick={() => setActiveCategory(c.id)}
              >
                {c.name}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dishes…"
            aria-label="Search dishes"
            className="w-full rounded-full border border-sand bg-white px-4 py-2 outline-none focus:border-ember md:w-64"
          />
        </div>

        {loading ? (
          <p className="py-16 text-center text-charcoal/60">Loading the menu…</p>
        ) : error ? (
          <div role="alert" className="py-16 text-center">
            <p className="text-ember">{error}</p>
            <p className="mt-1 text-sm text-charcoal/60">The server may be waking up, which can take up to a minute.</p>
            <button type="button" onClick={reload} className="mt-4 rounded-full bg-ember px-6 py-2 font-semibold text-cream">
              Try again
            </button>
          </div>
        ) : visible.length === 0 ? (
          <p className="py-16 text-center text-charcoal/60">No dishes match your search.</p>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item) => {
              const category = getCategoryName(item.categoryId)
              return (
                <article key={item.id} className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-sand">
                  <Link to={`/menu/${item.id}`}>
                    <DishArt name={item.name} category={category} imageUrl={item.imageUrl} className="h-48" />
                  </Link>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-olive">{category}</p>
                    <div className="mt-1 flex items-start justify-between gap-3">
                      <Link to={`/menu/${item.id}`} className="text-lg font-bold hover:text-ember">
                        {item.name}
                      </Link>
                      <span className="font-semibold text-ember">{formatPrice(item.price)}</span>
                    </div>
                    <p className="mt-2 flex-1 text-sm text-charcoal/70">{item.description}</p>
                    <button
                      type="button"
                      onClick={() => addItem(item)}
                      disabled={!item.isAvailable}
                      className="mt-4 rounded-full bg-charcoal px-4 py-2 text-sm font-semibold text-cream hover:bg-ember disabled:cursor-not-allowed disabled:bg-charcoal/30"
                    >
                      {item.isAvailable ? 'Add to cart' : 'Not available today'}
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </>
  )
}
