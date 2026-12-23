import { useEffect, useState } from 'react'
import FormField from './FormField.jsx'
import { StarInput, Stars } from './Rating.jsx'
import { api } from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'
import { formatDay } from '../utils/format.js'

function ReviewForm({ dish, mine, onSaved }) {
  const [rating, setRating] = useState(mine?.rating ?? 0)
  const [comment, setComment] = useState(mine?.comment ?? '')
  const [message, setMessage] = useState('')
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setSaved(false)
    setMessage('')
    if (!rating) return setMessage('Choose 1 to 5 stars')
    setBusy(true)
    try {
      await api(`/menu/${dish.id}/reviews/mine`, { method: 'PUT', body: { rating, comment } })
      setSaved(true)
      onSaved()
    } catch (err) {
      setMessage(err.fieldErrors().comment ?? err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="h-fit space-y-4 rounded-xl bg-white p-5 ring-1 ring-sesame">
      <h3 className="text-2xl">{mine ? 'Change your review' : `How was the ${dish.name}?`}</h3>
      <StarInput value={rating} onChange={setRating} />
      <FormField label="Comment (optional)" as="textarea" rows="3" maxLength="500" value={comment} onChange={(e) => setComment(e.target.value)} />
      {message && <p role="alert" className="text-sm text-sumac">{message}</p>}
      {saved && <p role="status" className="text-sm font-medium text-thyme">Review saved.</p>}
      <button type="submit" disabled={busy} className="rounded-lg bg-thyme px-5 py-3 text-sm font-semibold text-flour hover:bg-ink disabled:opacity-50">
        Save review
      </button>
    </form>
  )
}

// Everyone can read reviews. Customers whose order with this dish was completed can write one.
export default function Reviews({ dish, onChange }) {
  const { user, isAdmin } = useAuth()
  const [reviews, setReviews] = useState(null)
  const [mine, setMine] = useState(null) // { canReview, review }
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0) // raised after every change to load again

  useEffect(() => {
    api(`/menu/${dish.id}/reviews`)
      .then((data) => setReviews(data.reviews))
      .catch((err) => setError(err.message))
  }, [dish.id, version])

  useEffect(() => {
    if (!user) return
    api(`/menu/${dish.id}/reviews/mine`).then(setMine).catch(() => {})
  }, [dish.id, user])

  function changed() {
    setVersion((v) => v + 1)
    onChange() // the average on the menu changed too
  }

  async function remove(review) {
    if (!window.confirm(`Delete the review by ${review.author}? This cannot be undone.`)) return
    try {
      await api(`/menu/${dish.id}/reviews/${review.id}`, { method: 'DELETE' })
      changed()
    } catch (err) {
      setError(err.message)
    }
  }

  const showForm = user && mine?.canReview

  return (
    <section className="mt-16">
      <h2 className="text-4xl">Reviews</h2>
      {error && <p role="alert" className="mt-3 text-sumac">{error}</p>}
      <div className={`mt-5 grid gap-8 ${showForm ? 'lg:grid-cols-[1fr_22rem]' : ''}`}>
        <div>
          {reviews?.length === 0 && <p className="text-ink/75">No reviews yet.</p>}
          <ul className="divide-y divide-ink/15">
            {reviews?.map((r) => (
              <li key={r.id} className="py-4 first:pt-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <Stars value={r.rating} />
                  <span className="font-semibold">{r.author}</span>
                  <span className="text-sm text-ink/70">{formatDay(r.updatedAt)}</span>
                  {isAdmin && (
                    <button type="button" onClick={() => remove(r)} className="ml-auto text-sm font-semibold text-sumac hover:underline">
                      Delete
                    </button>
                  )}
                </div>
                {r.comment && <p dir="auto" className="mt-1 max-w-prose">{r.comment}</p>}
              </li>
            ))}
          </ul>
          {!showForm && !isAdmin && (
            <p className="mt-4 text-sm text-ink/70">You can review this dish after an order with it is completed.</p>
          )}
        </div>
        {showForm && <ReviewForm key={dish.id} dish={dish} mine={mine.review} onSaved={changed} />}
      </div>
    </section>
  )
}
