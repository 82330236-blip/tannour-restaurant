import { formatPrice, formatWeekday } from '../../utils/format.js'

// Revenue of the last 7 days: one bar per day, with the numbers on hover or keyboard focus.
export default function RevenueChart({ days }) {
  const max = Math.max(...days.map((d) => d.revenue))
  const total = days.reduce((sum, d) => sum + d.revenue, 0)

  return (
    <section className="rounded-xl bg-white p-6 ring-1 ring-sesame">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-2xl">Revenue, last 7 days</h2>
        <p className="font-semibold">{formatPrice(total)}</p>
      </div>

      <div className="mt-8 flex h-44 border-b border-ink/30">
        {days.map((d) => (
          <div
            key={d.date}
            tabIndex={0}
            role="img"
            aria-label={`${formatWeekday(d.date)}: ${formatPrice(d.revenue)}, ${d.orders} orders`}
            className="group relative flex flex-1 items-end justify-center hover:bg-flour"
          >
            <div
              className="relative w-6 rounded-t bg-thyme group-hover:bg-sumac group-focus-visible:bg-sumac"
              style={{ height: max ? `${(d.revenue / max) * 88}%` : 0 }}
            >
              {/* Only the best day is labelled all the time. */}
              <span
                className={`absolute bottom-full left-1/2 mb-1 -translate-x-1/2 whitespace-nowrap text-xs font-semibold group-hover:invisible ${
                  max > 0 && d.revenue === max ? '' : 'hidden'
                }`}
              >
                {formatPrice(d.revenue)}
              </span>
              <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-xs text-flour group-hover:block group-focus-visible:block">
                {formatPrice(d.revenue)}, {d.orders} {d.orders === 1 ? 'order' : 'orders'}
              </span>
            </div>
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="mt-2 flex text-center text-xs text-ink/75">
        {days.map((d) => <span key={d.date} className="flex-1">{formatWeekday(d.date)}</span>)}
      </div>
    </section>
  )
}
