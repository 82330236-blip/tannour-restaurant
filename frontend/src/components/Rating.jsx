import { Star } from './Icons.jsx'

// "★ 4.5 (12)" next to a dish, or nothing until someone reviewed it.
export function RatingSummary({ rating, count }) {
  if (!count) return null
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <Star filled className="h-4 w-4" />
      <span className="sr-only">Rated</span>
      <span className="font-semibold">{Number(rating).toFixed(1)}</span>
      <span className="text-ink/70">
        ({count}<span className="sr-only"> {count === 1 ? 'review' : 'reviews'}</span>)
      </span>
    </span>
  )
}

export function Stars({ value }) {
  return (
    <span role="img" aria-label={`${value} out of 5 stars`} className="inline-flex">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} filled={n <= value} className="h-4 w-4" />
      ))}
    </span>
  )
}

// Five radio buttons drawn as stars, so the arrow keys work too.
export function StarInput({ value, onChange }) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">Your rating</legend>
      <div className="mt-1 flex">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="cursor-pointer rounded p-1 has-focus-visible:outline-3 has-focus-visible:outline-ink">
            <input type="radio" name="rating" value={n} checked={value === n} onChange={() => onChange(n)} className="sr-only" />
            <span className="sr-only">{n} {n === 1 ? 'star' : 'stars'}</span>
            <Star filled={n <= value} className="h-8 w-8" />
          </label>
        ))}
      </div>
    </fieldset>
  )
}
