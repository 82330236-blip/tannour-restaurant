import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import DishArt from '../components/DishArt.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useMenu } from '../context/MenuContext.jsx'
import { formatPrice } from '../utils/format.js'

// Dynamic page: the dish id comes from the URL, e.g. /#/menu/9
export default function DishDetails() {
  const { id } = useParams()
  const { items: menuItems, getItem, getCategoryName, loading } = useMenu()
  const dish = getItem(id)
  const { addItem } = useCart()
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  if (loading) {
    return <p className="py-24 text-center text-charcoal/60">Loading…</p>
  }

  if (!dish) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-24 text-center sm:px-6">
        <h1 className="text-4xl font-bold">Dish not found</h1>
        <Link to="/menu" className="mt-6 inline-block font-semibold text-ember hover:underline">
          ← Back to the menu
        </Link>
      </section>
    )
  }

  const category = getCategoryName(dish.categoryId)
  const related = menuItems
    .filter((item) => item.categoryId === dish.categoryId && item.id !== dish.id)
    .slice(0, 3)

  function handleAdd() {
    addItem(dish, quantity)
    setAdded(true)
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link to="/menu" className="text-sm font-semibold text-ember hover:underline">
        ← Back to the menu
      </Link>

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <figure>
          <DishArt
            name={dish.name}
            category={category}
            imageUrl={dish.imageUrl}
            className="aspect-[4/3] rounded-3xl"
          />
          {dish.imageUrl && dish.photoCredit && (
            <figcaption className="mt-2 text-xs text-charcoal/50">
              Photo:{' '}
              <a href={dish.photoCredit.source} target="_blank" rel="noreferrer" className="underline hover:text-ember">
                {dish.photoCredit.author}
              </a>
              , {dish.photoCredit.licence}, via Wikimedia Commons
            </figcaption>
          )}
        </figure>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-olive">{category}</p>
          <h1 className="mt-2 text-4xl font-bold">{dish.name}</h1>
          <p className="mt-3 text-2xl font-semibold text-ember">{formatPrice(dish.price)}</p>
          <p className="mt-4 text-charcoal/75">{dish.description}</p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-full ring-1 ring-sand">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="h-11 w-11 text-xl"
              >
                −
              </button>
              <span className="w-8 text-center font-semibold">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity(quantity + 1)}
                className="h-11 w-11 text-xl"
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={handleAdd}
              disabled={!dish.isAvailable}
              className="rounded-full bg-ember px-6 py-3 font-semibold text-cream hover:bg-ember-dark disabled:cursor-not-allowed disabled:bg-ember/40"
            >
              {dish.isAvailable
                ? `Add ${quantity} to cart · ${formatPrice(dish.price * quantity)}`
                : 'Not available today'}
            </button>
          </div>

          {added && (
            <p role="status" className="mt-4 text-olive">
              Added to your cart. <Link to="/cart" className="font-semibold underline">View cart</Link>
            </p>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-bold">More {category.toLowerCase()}</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.id}
                to={`/menu/${item.id}`}
                className="flex items-center justify-between rounded-xl bg-white p-4 ring-1 ring-sand hover:ring-ember"
              >
                <span className="font-semibold">{item.name}</span>
                <span className="text-ember">{formatPrice(item.price)}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
