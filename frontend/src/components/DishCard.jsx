import { Link } from 'react-router-dom'
import DishArt from './DishArt.jsx'
import FavouriteButton from './FavouriteButton.jsx'
import QuantityStepper from './QuantityStepper.jsx'
import { RatingSummary } from './Rating.jsx'
import { useCart } from '../context/CartContext.jsx'
import { formatPrice } from '../utils/format.js'
import { flyToCart } from '../utils/motion.js'

export default function DishCard({ dish }) {
  const { items, addItem, updateQuantity } = useCart()
  const inCart = items.find((line) => line.id === dish.id)

  function handleAdd(e) {
    flyToCart(e.currentTarget.closest('article').querySelector('[data-dish-art]'))
    addItem(dish)
  }

  return (
    <article className="group reveal relative flex flex-col overflow-hidden rounded-xl bg-white ring-1 ring-sesame">
      <Link to={`/menu/${dish.id}`} tabIndex={-1} aria-hidden="true" className="overflow-hidden">
        <DishArt
          name={dish.name}
          nameAr={dish.nameAr}
          imageUrl={dish.imageUrl}
          className={`h-52 transition-transform duration-300 group-hover:scale-105 ${dish.isAvailable ? '' : 'grayscale'}`}
        />
      </Link>
      <FavouriteButton dish={dish} className="absolute right-3 top-3" />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-2xl">
            <Link to={`/menu/${dish.id}`} className="hover:text-sumac">{dish.name}</Link>
          </h2>
          {dish.nameAr && <span lang="ar" dir="rtl" className="shrink-0 text-sm text-thyme">{dish.nameAr}</span>}
        </div>
        <p className="mt-1 flex-1 text-sm text-ink/75">{dish.description}</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-lg font-semibold">{formatPrice(dish.price)}</span>
          <RatingSummary rating={dish.rating} count={dish.reviewCount} />
        </div>

        {inCart && dish.isAvailable ? (
          <QuantityStepper name={dish.name} value={inCart.quantity} onChange={(n) => updateQuantity(dish.id, n)} className="mt-4" />
        ) : (
          <button
            type="button"
            onClick={handleAdd}
            disabled={!dish.isAvailable}
            className="mt-4 h-11 rounded-lg bg-sumac px-4 text-sm font-semibold text-white hover:bg-sumac-dark disabled:cursor-not-allowed disabled:bg-sesame disabled:text-ink/70"
          >
            {dish.isAvailable ? 'Add to cart' : 'Not available today'}
          </button>
        )}
      </div>
    </article>
  )
}
