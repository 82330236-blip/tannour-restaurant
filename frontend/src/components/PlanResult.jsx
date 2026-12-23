import { Link } from 'react-router-dom'
import DishArt from './DishArt.jsx'
import { useMenu } from '../context/MenuContext.jsx'
import { formatPrice } from '../utils/format.js'

// The AI's suggested order. The customer can change it before adding it to the cart.
export default function PlanResult({ plan, onQuantity, onAddToCart, dimmed }) {
  const { getItem } = useMenu()
  const total = plan.items.reduce((sum, line) => sum + line.price * line.quantity, 0)
  const overBudget = plan.budget !== null && total > plan.budget

  return (
    <div className={dimmed ? 'opacity-50' : ''}>
      <h2 className="text-2xl font-bold">Suggested for {plan.guests} {plan.guests === 1 ? 'guest' : 'guests'}</h2>
      <p dir="auto" className="mt-2 text-charcoal/80">{plan.summary}</p>

      <ul className="mt-5 divide-y divide-sand rounded-2xl bg-white ring-1 ring-sand">
        {plan.items.map((line) => {
          const dish = getItem(line.menuItemId)
          return (
            <li key={line.menuItemId} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:flex-nowrap">
              <DishArt name={line.name} category={dish?.category} imageUrl={dish?.imageUrl} className="h-14 w-14 shrink-0 rounded-lg [&>span]:text-2xl" />
              <div className="min-w-0 flex-1 basis-40">
                <Link to={`/menu/${line.menuItemId}`} className="font-semibold hover:text-ember">
                  {line.name}
                </Link>
                <p dir="auto" className="text-sm text-charcoal/70">{line.reason}</p>
              </div>
              <div className="flex items-center rounded-full ring-1 ring-sand">
                <button type="button" aria-label={`Decrease ${line.name}`} onClick={() => onQuantity(line.menuItemId, line.quantity - 1)} className="h-9 w-9">
                  −
                </button>
                <span className="w-6 text-center text-sm font-semibold">{line.quantity}</span>
                <button type="button" aria-label={`Increase ${line.name}`} onClick={() => onQuantity(line.menuItemId, line.quantity + 1)} className="h-9 w-9">
                  +
                </button>
              </div>
              <span className="ml-auto w-20 text-right font-semibold">{formatPrice(line.price * line.quantity)}</span>
            </li>
          )
        })}
        {plan.items.length === 0 && <li className="p-4 text-charcoal/70">You removed every dish. Ask for a new suggestion.</li>}
      </ul>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xl font-bold text-ember">{formatPrice(total)}</p>
          <p className="text-sm text-charcoal/70">{formatPrice(total / plan.guests)} per guest</p>
          {overBudget && (
            <p className="text-sm font-semibold text-ember">{formatPrice(total - plan.budget)} over your budget</p>
          )}
        </div>
        <button
          type="button"
          onClick={onAddToCart}
          disabled={dimmed || plan.items.length === 0}
          className="rounded-full bg-ember px-6 py-3 font-semibold text-cream hover:bg-ember-dark disabled:opacity-50"
        >
          Add all to cart
        </button>
      </div>
      <p className="mt-4 text-sm text-charcoal/60">
        AI suggestions can be wrong. If anyone has an allergy, please check with us before ordering.
      </p>
    </div>
  )
}
