import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import DishCard from '../components/DishCard.jsx'
import DishCardSkeleton from '../components/DishCardSkeleton.jsx'
import { Heart } from '../components/Icons.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useFavourites } from '../context/FavouritesContext.jsx'
import { useMenu } from '../context/MenuContext.jsx'

const sorters = {
  menu: { label: 'Menu order', compare: () => 0 },
  rating: { label: 'Best rated', compare: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) },
  low: { label: 'Price: low to high', compare: (a, b) => a.price - b.price },
  high: { label: 'Price: high to low', compare: (a, b) => b.price - a.price },
}

export default function Menu() {
  // The filter lives in the address, so links like /menu?show=3 work and Back restores it.
  // "show" is a category id, "saved" for favourites, or nothing for the whole menu.
  const [params, setParams] = useSearchParams()
  const show = params.get('show') ?? ''
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('menu')
  const { user } = useAuth()
  const { isFavourite } = useFavourites()
  const { categories, items: menuItems, loading, error, reload } = useMenu()

  const section = useRef(null)

  // The filters stay on screen while scrolling, so go back to the first dish after a new choice.
  function choose(value) {
    setParams(value ? { show: value } : {}, { replace: true })
    const top = section.current.offsetTop - 64
    if (window.scrollY > top) window.scrollTo(0, top)
  }

  const query = search.trim().toLowerCase()
  const visible = menuItems
    .filter((item) => {
      if (show === 'saved' && !isFavourite(item.id)) return false
      if (show && show !== 'saved' && item.categoryId !== Number(show)) return false
      return [item.name, item.nameAr ?? '', item.description].some((text) => text.toLowerCase().includes(query))
    })
    .sort(sorters[sort].compare)

  const chip = (value, content) => (
    <button
      key={value}
      type="button"
      aria-pressed={show === value}
      onClick={() => choose(value)}
      className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-lg px-4 text-sm font-medium ${
        show === value ? 'bg-thyme text-flour' : 'bg-white ring-1 ring-sesame hover:bg-sesame'
      }`}
    >
      {content}
    </button>
  )

  return (
    <>
      <PageHeader title="Menu" arabic="المنيو" subtitle="Everything is made to order." />

      <section ref={section} className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="sticky top-16 z-20 -mx-4 flex gap-2 overflow-x-auto bg-flour px-4 py-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          {chip('', 'All')}
          {categories.map((c) => chip(String(c.id), c.name))}
          {user && chip('saved', <><Heart filled className="h-4 w-4" /> Favourites</>)}
        </div>

        <div className="mt-4 flex gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search in English or Arabic"
            aria-label="Search dishes"
            className="h-11 min-w-0 flex-1 rounded-lg border border-ink/20 bg-white px-4 sm:max-w-sm"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort dishes"
            className="h-11 w-36 rounded-lg border border-ink/20 bg-white px-3 text-sm sm:ml-auto sm:w-auto"
          >
            {Object.entries(sorters).map(([value, s]) => (
              <option key={value} value={value}>{s.label}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div role="status" aria-label="Loading the menu" className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => <DishCardSkeleton key={n} />)}
          </div>
        ) : error && !menuItems.length ? (
          <div role="alert" className="py-16 text-center">
            <p className="text-sumac">{error}</p>
            <p className="mt-1 text-sm text-ink/70">The server may be waking up, which can take up to a minute.</p>
            <button type="button" onClick={reload} className="mt-4 rounded-lg bg-sumac px-6 py-3 font-semibold text-white">
              Try again
            </button>
          </div>
        ) : visible.length === 0 ? (
          <p className="py-16 text-center text-ink/70">
            {show === 'saved' && !query ? 'Tap the heart on a dish to save it here.' : 'No dishes match. Try another word or category.'}
          </p>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((dish) => <DishCard key={dish.id} dish={dish} />)}
          </div>
        )}
      </section>
    </>
  )
}
