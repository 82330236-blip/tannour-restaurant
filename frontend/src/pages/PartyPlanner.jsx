import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import FormField, { inputClass } from '../components/FormField.jsx'
import PlanResult from '../components/PlanResult.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { api } from '../api/client.js'

const occasions = [
  { value: 'family', label: 'Family gathering' },
  { value: 'birthday', label: 'Birthday' },
  { value: 'friends', label: 'Friends over' },
  { value: 'work', label: 'Work event' },
  { value: 'other', label: 'Something else' },
]

const appetites = [
  { value: 'light', label: 'Snacks' },
  { value: 'normal', label: 'Full meal' },
  { value: 'generous', label: 'Big feast' },
]

const emptyForm = {
  occasion: 'family',
  adults: '6',
  children: '0',
  vegetarians: '0',
  appetite: 'normal',
  budget: '',
  drinks: true,
  desserts: true,
  notes: '',
}

const primaryButton =
  'block w-full rounded-lg bg-sumac px-6 py-3 text-center font-semibold text-flour hover:bg-sumac-dark disabled:opacity-50'

export default function PartyPlanner() {
  const { user } = useAuth()
  const { addItem } = useCart()
  const navigate = useNavigate()
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  // The suggestion, together with the guests and budget it was made for.
  const [plan, setPlan] = useState(null)
  const resultRef = useRef(null)

  function handleChange(e) {
    const { name, type, value, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setErrors({})
    setMessage('')
    setBusy(true)
    try {
      const body = {
        ...form,
        // An empty field becomes 0, which the server rejects for adults.
        adults: Number(form.adults),
        children: Number(form.children),
        vegetarians: Number(form.vegetarians),
        budget: form.budget === '' ? null : Number(form.budget),
      }
      const res = await api('/planner', { method: 'POST', body })
      setPlan({ ...res.plan, guests: body.adults + body.children, budget: body.budget })
      // On a phone the result is below the form, so bring it into view.
      if (window.matchMedia('(max-width: 1023px)').matches) resultRef.current?.scrollIntoView()
    } catch (err) {
      const fields = err.fieldErrors?.() ?? {}
      setErrors(fields)
      setMessage(Object.keys(fields).length ? 'Please check the highlighted fields.' : err.message)
    } finally {
      setBusy(false)
    }
  }

  function setQuantity(id, quantity) {
    setPlan((prev) => ({
      ...prev,
      items:
        quantity < 1
          ? prev.items.filter((line) => line.menuItemId !== id)
          : prev.items.map((line) => (line.menuItemId === id ? { ...line, quantity: Math.min(50, quantity) } : line)),
    }))
  }

  function addPlanToCart() {
    for (const line of plan.items) {
      addItem({ id: line.menuItemId, name: line.name, price: line.price }, line.quantity)
    }
    navigate('/cart')
  }

  return (
    <>
      <PageHeader
        title="Plan a party"
        arabic="عندك عزيمة؟"
        subtitle="Having guests? Tell us who is coming, and our AI planner will suggest what to order and how much."
      />
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-5">
        <form onSubmit={handleSubmit} noValidate className="h-fit space-y-5 rounded-xl bg-white p-6 ring-1 ring-sesame lg:col-span-2">
          <FormField label="Occasion">
            <select name="occasion" value={form.occasion} onChange={handleChange} className={inputClass}>
              {occasions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </FormField>

          <div className="grid grid-cols-3 gap-3">
            <FormField label="Adults" name="adults" type="number" min="1" max="60" value={form.adults} onChange={handleChange} error={errors.adults} />
            <FormField label="Children" name="children" type="number" min="0" max="40" value={form.children} onChange={handleChange} error={errors.children} />
            <FormField label="Vegetarians" name="vegetarians" type="number" min="0" value={form.vegetarians} onChange={handleChange} error={errors.vegetarians} />
          </div>

          <fieldset>
            <legend className="text-sm font-medium">How much food?</legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {appetites.map((a) => (
                <label
                  key={a.value}
                  className={`cursor-pointer rounded-lg px-2 py-2 text-center text-sm font-semibold ring-1 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-sumac ${
                    form.appetite === a.value ? 'bg-sumac text-flour ring-sumac' : 'ring-sesame hover:bg-sesame'
                  }`}
                >
                  <input
                    type="radio"
                    name="appetite"
                    value={a.value}
                    checked={form.appetite === a.value}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  {a.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex gap-6">
            {['drinks', 'desserts'].map((name) => (
              <label key={name} className="flex items-center gap-2 text-sm font-medium capitalize">
                <input type="checkbox" name={name} checked={form[name]} onChange={handleChange} className="h-4 w-4 accent-sumac" />
                {name}
              </label>
            ))}
          </div>

          <FormField label="Budget in $ (optional)" name="budget" type="number" min="1" value={form.budget} onChange={handleChange} error={errors.budget} />
          <FormField
            label="Anything else? (optional)"
            as="textarea"
            rows="3"
            name="notes"
            maxLength="300"
            placeholder="Example: my father loves grills, and nothing spicy for the kids"
            value={form.notes}
            onChange={handleChange}
            error={errors.notes}
          />

          {message && (
            <p role="alert" className="rounded-lg bg-sumac/10 px-3 py-2 text-sm text-sumac">
              {message}
            </p>
          )}

          {user ? (
            <button type="submit" disabled={busy} className={primaryButton}>
              {busy ? 'Planning your table…' : plan ? 'Suggest again' : 'Suggest my order'}
            </button>
          ) : (
            <Link to="/login" state={{ from: '/party-planner' }} className={primaryButton}>
              Log in to use the planner
            </Link>
          )}
          <p className="text-xs text-ink/70">
            Your answers and our menu are sent to Google Gemini. Your name, email and phone are not, so please leave
            personal details out of the notes.
          </p>
        </form>

        <div ref={resultRef} className="scroll-mt-20 lg:col-span-3" aria-live="polite" aria-busy={busy}>
          {plan ? (
            <PlanResult plan={plan} onQuantity={setQuantity} onAddToCart={addPlanToCart} dimmed={busy} />
          ) : (
            <div className="rounded-xl border border-dashed border-ink/20 p-8">
              <h2 className="text-2xl font-bold">{busy ? 'Planning your table…' : 'Your suggested order appears here'}</h2>
              <p className="mt-2 text-ink/70">
                {busy
                  ? 'This usually takes a few seconds.'
                  : 'You can change every quantity before anything goes into your cart.'}
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
