import { Link } from 'react-router-dom'
import DishArt from './DishArt.jsx'
import QuantityStepper from './QuantityStepper.jsx'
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
      <p dir="auto" className="mt-2 text-ink/80">{plan.summary}</p>

      <ul className="mt-5 divide-y divide-sesame rounded-xl bg-white ring-1 ring-sesame">
        {plan.items.map((line) => {
          const dish = getItem(line.menuItemId)
          return (
            <li key={line.menuItemId} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:flex-nowrap">
              <DishArt name={line.name} nameAr={dish?.nameAr} imageUrl={dish?.imageUrl} className="h-14 w-14 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 basis-40">
                <Link to={`/menu/${line.menuItemId}`} className="font-semibold hover:text-sumac">
                  {line.name}
                </Link>
                <p dir="auto" className="text-sm text-ink/70">{line.reason}</p>
              </div>
              <QuantityStepper name={line.name} value={line.quantity} onChange={(n) => onQuantity(line.menuItemId, n)} />
              <span className="ml-auto w-20 text-right font-semibold">{formatPrice(line.price * line.quantity)}</span>
            </li>
          )
        })}
        {plan.items.length === 0 && <li className="p-4 text-ink/70">You removed every dish. Ask for a new suggestion.</li>}
      </ul>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xl font-bold text-sumac">{formatPrice(total)}</p>
          <p className="text-sm text-ink/70">{formatPrice(total / plan.guests)} per guest</p>
          {overBudget && (
            <p className="text-sm font-semibold text-sumac">{formatPrice(total - plan.budget)} over your budget</p>
          )}
        </div>
        <button
          type="button"
          onClick={onAddToCart}
          disabled={dimmed || plan.items.length === 0}
          className="rounded-lg bg-sumac px-6 py-3 font-semibold text-flour hover:bg-sumac-dark disabled:opacity-50"
        >
          Add all to cart
        </button>
      </div>
      <p className="mt-4 text-sm text-ink/70">
        AI suggestions can be wrong. If anyone has an allergy, please check with us before ordering.
      </p>
    </div>
  )
}
