import { preload } from 'react-dom'
import { Link } from 'react-router-dom'
import { useMenu } from '../context/MenuContext.jsx'
import { formatPrice } from '../utils/format.js'

// Where each plate sits on the table (percent of the table), and how to crop
// its photo so that the real plate fills the circle.
const plates = [
  { photo: 'fattoush', size: 40, left: 30, top: 27, zoom: 1.15 },
  { photo: 'moutabal', size: 29, left: 3, top: 14, zoom: 1.12 },
  { photo: 'hummus', size: 31, left: 61, top: 4, zoom: 1.05 },
  { photo: 'shish-taouk', size: 34, left: 62, top: 57, zoom: 1.2 },
  { photo: 'cheese-manousheh', size: 34, left: 9, top: 62, zoom: 1.02 },
]

const arabicNames = { Manakish: 'مناقيش', Mezza: 'مازة', Grills: 'مشاوي', Desserts: 'حلويات', Drinks: 'مشروبات' }

const steps = [
  { title: 'Fill your cart', text: 'Pick dishes from the menu, or let the party planner do it.' },
  { title: 'Choose pickup or delivery', text: 'You pay in cash when you get your food.' },
  { title: 'Follow your order', text: 'My account shows when it is being prepared and when it is ready.' },
]

// The restaurant's table seen from above. Every plate is a real dish and opens its page.
function Table() {
  const { items } = useMenu()
  // Start the photos right away instead of waiting for the menu to arrive.
  plates.forEach((plate) => preload(`images/${plate.photo}.jpg`, { as: 'image' }))
  return (
    <div className="relative mx-auto aspect-square w-full max-w-xl rounded-full bg-lemon">
      {plates.map((plate, i) => {
        const dish = items.find((d) => d.imageUrl === `images/${plate.photo}.jpg`)
        if (!dish) return null
        return (
          <Link
            key={plate.photo}
            to={`/menu/${dish.id}`}
            className="group absolute animate-serve rounded-full hover:z-10 focus-visible:z-10"
            style={{ width: `${plate.size}%`, left: `${plate.left}%`, top: `${plate.top}%`, animationDelay: `${i * 110}ms` }}
          >
            <span className="block aspect-square overflow-hidden rounded-full shadow-[0_10px_18px_-6px_rgb(23_33_27/0.55)] transition-transform duration-300 group-hover:scale-105">
              <img src={dish.imageUrl} alt="" className="h-full w-full object-cover" style={{ transform: `scale(${plate.zoom})` }} />
            </span>
            <span className="absolute left-1/2 top-full -translate-x-1/2 -translate-y-5 whitespace-nowrap rounded-md bg-ink px-3 py-1 text-sm text-flour opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              {dish.name}, {formatPrice(dish.price)}
            </span>
          </Link>
        )
      })}
    </div>
  )
}

export default function Home() {
  const { categories, items } = useMenu()

  return (
    <>
      <section className="overflow-hidden bg-thyme text-flour">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-10 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:py-12">
          <div>
            <p lang="ar" dir="rtl" className="w-fit animate-rise font-display text-6xl text-lemon sm:text-8xl">
              السفرة جاهزة
            </p>
            <h1 className="mt-1 text-5xl text-balance sm:text-7xl">The table is ready.</h1>
            <p className="mt-4 max-w-md text-lg text-flour/85">
              Manakish, mezza and grills from a clay oven in Beirut. Order online, or book a table and eat them here.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/menu" className="rounded-lg bg-lemon px-6 py-3 font-semibold text-ink hover:bg-white">
                Order food
              </Link>
              <Link to="/book" className="rounded-lg px-6 py-3 font-semibold ring-2 ring-flour/50 ring-inset hover:bg-flour/10">
                Book a table
              </Link>
            </div>
          </div>
          <div className="-mb-[22%] sm:-mb-24 lg:-mr-16 lg:mb-0">
            <Table />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-4xl sm:text-5xl">What are you hungry for?</h2>
        <ul className="mt-6 border-t border-ink/15">
          {categories.map((c) => {
            const dishes = items.filter((d) => d.categoryId === c.id)
            return (
              <li key={c.id} className="reveal border-b border-ink/15">
                <Link to={`/menu?show=${c.id}`} className="group flex items-center gap-4 py-4 hover:text-sumac sm:gap-6">
                  <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-4">
                    <span className="font-display text-3xl sm:text-4xl">{c.name}</span>
                    {arabicNames[c.name] && (
                      <span lang="ar" dir="rtl" className="font-display text-2xl text-thyme/70 sm:text-3xl">{arabicNames[c.name]}</span>
                    )}
                  </span>
                  <span className="flex -space-x-4">
                    {dishes.filter((d) => d.imageUrl).slice(0, 3).map((d) => (
                      <img key={d.id} src={d.imageUrl} alt="" loading="lazy" className="h-14 w-14 rounded-full object-cover ring-4 ring-flour transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-6 sm:h-20 sm:w-20" />
                    ))}
                  </span>
                  <span className="hidden w-20 text-right text-sm text-ink/70 sm:block">
                    {dishes.length} {dishes.length === 1 ? 'dish' : 'dishes'}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="bg-lemon">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-8 px-4 py-14 sm:px-6">
          <div className="reveal max-w-2xl">
            <h2 className="text-4xl sm:text-5xl">Having guests over?</h2>
            <p className="mt-3 text-lg">
              Tell our AI planner who is coming and what they like. It suggests the dishes and how many of each to order.
            </p>
          </div>
          <Link to="/party-planner" className="rounded-lg bg-ink px-6 py-3 font-semibold text-flour hover:bg-thyme">
            Plan a party
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-4xl sm:text-5xl">How ordering works</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="reveal flex gap-4">
              <span className="font-display text-6xl leading-[0.9] text-sumac">{i + 1}</span>
              <div>
                <h3 className="text-2xl">{s.title}</h3>
                <p className="mt-1 text-ink/75">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
