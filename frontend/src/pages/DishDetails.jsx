import { useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import DishArt from '../components/DishArt.jsx'
import DishCard from '../components/DishCard.jsx'
import FavouriteButton from '../components/FavouriteButton.jsx'
import QuantityStepper from '../components/QuantityStepper.jsx'
import Reviews from '../components/Reviews.jsx'
import { RatingSummary } from '../components/Rating.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useMenu } from '../context/MenuContext.jsx'
import { formatPrice } from '../utils/format.js'
import { flyToCart } from '../utils/motion.js'

// Dynamic page: the dish id comes from the URL, e.g. /#/menu/9
export default function DishDetails() {
  const { id } = useParams()
  const { getItem, loading } = useMenu()
  const dish = getItem(id)

  if (loading) return <p className="py-24 text-center text-ink/70">Loading…</p>

  if (!dish) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-24 text-center sm:px-6">
        <h1 className="text-5xl">Dish not found</h1>
        <Link to="/menu" className="mt-6 inline-block font-semibold text-sumac hover:underline">
          Back to the menu
        </Link>
      </section>
    )
  }
  // The key resets the quantity when the visitor opens another dish.
  return <Dish key={dish.id} dish={dish} />
}

function Dish({ dish }) {
  const { items: menuItems, getCategoryName, reload } = useMenu()
  const { addItem } = useCart()
  const figure = useRef(null)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(0) // how many were just added

  const category = getCategoryName(dish.categoryId)
  const related = menuItems.filter((item) => item.categoryId === dish.categoryId && item.id !== dish.id).slice(0, 3)

  function handleAdd() {
    flyToCart(figure.current.querySelector('[data-dish-art]'))
    addItem(dish, quantity)
    setAdded(quantity)
    setQuantity(1)
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link to={`/menu?show=${dish.categoryId}`} className="text-sm font-semibold text-sumac hover:underline">
        ← {category}
      </Link>

      <div className="mt-4 grid gap-8 md:grid-cols-2 md:gap-12">
        <figure ref={figure} className="relative">
          <DishArt name={dish.name} nameAr={dish.nameAr} imageUrl={dish.imageUrl} className="aspect-[4/3] rounded-xl" />
          <FavouriteButton dish={dish} className="absolute right-3 top-3" />
          {dish.imageUrl && dish.photoCredit && (
            <figcaption className="mt-2 text-xs text-ink/70">
              Photo:{' '}
              <a href={dish.photoCredit.source} target="_blank" rel="noreferrer" className="underline hover:text-sumac">
                {dish.photoCredit.author}
              </a>
              , {dish.photoCredit.licence}, via Wikimedia Commons
            </figcaption>
          )}
        </figure>

        <div>
          {dish.nameAr && <p lang="ar" dir="rtl" className="w-fit font-display text-4xl text-thyme">{dish.nameAr}</p>}
          <h1 className="text-5xl sm:text-6xl">{dish.name}</h1>
          <div className="mt-3 flex items-center gap-4">
            <span className="text-2xl font-semibold">{formatPrice(dish.price)}</span>
            <RatingSummary rating={dish.rating} count={dish.reviewCount} />
          </div>
          <p className="mt-4 text-lg text-ink/80">{dish.description}</p>

          {dish.isAvailable ? (
            <div className="mt-8 flex flex-wrap gap-3">
              <QuantityStepper name={dish.name} value={quantity} onChange={(n) => setQuantity(Math.max(1, n))} />
              <button type="button" onClick={handleAdd} className="h-11 rounded-lg bg-sumac px-6 font-semibold text-white hover:bg-sumac-dark">
                Add to cart, {formatPrice(dish.price * quantity)}
              </button>
            </div>
          ) : (
            <p className="mt-8 font-semibold">Not available today</p>
          )}
          <p role="status" className="mt-4 min-h-6">
            {added > 0 && (
              <>
                {added} added to your cart.{' '}
                <Link to="/cart" className="font-semibold text-sumac underline">View cart</Link>
              </>
            )}
          </p>
        </div>
      </div>

      <Reviews dish={dish} onChange={reload} />

      {related.length > 0 && (
        <div className="mt-16">
          <h2 className="text-4xl">More {category.toLowerCase()}</h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => <DishCard key={item.id} dish={item} />)}
          </div>
        </div>
      )}
    </section>
  )
}
