import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import { api } from '../api/client.js'

const emptyForm = { name: '', email: '', message: '' }

// Returns an object of field -> error message. Empty object means valid.
function validate(form) {
  const errors = {}
  if (form.name.trim().length < 2) errors.name = 'Please enter your name.'
  if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = 'Please enter a valid email.'
  if (form.message.trim().length < 10) errors.message = 'Message must be at least 10 characters.'
  return errors
}

export default function Contact() {
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSent(false)
    setServerError('')
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setBusy(true)
    try {
      // Saved in the database; the admin reads it under Admin → Messages.
      await api('/contact', { method: 'POST', body: form })
      setSent(true)
      setForm(emptyForm)
    } catch (err) {
      setErrors(err.fieldErrors?.() ?? {})
      setServerError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const inputClass =
    'mt-1 w-full rounded-lg border border-sand bg-white px-3 py-2 outline-none focus:border-ember focus:ring-2 focus:ring-ember/20'

  return (
    <>
      <PageHeader title="Contact" subtitle="Questions, catering requests or feedback: we read everything." />

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-5">
        <div className="space-y-6 md:col-span-2">
          <div>
            <h2 className="text-xl font-bold">Visit us</h2>
            <p className="mt-1 text-charcoal/70">Hamra Street, Beirut, Lebanon</p>
          </div>
          <div>
            <h2 className="text-xl font-bold">Call us</h2>
            <p className="mt-1 text-charcoal/70">+961 1 000 000</p>
          </div>
          <div>
            <h2 className="text-xl font-bold">Opening hours</h2>
            <p className="mt-1 text-charcoal/70">Every day, 11:00 to 23:00</p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-sand md:col-span-3"
        >
          {sent && (
            <p role="status" className="rounded-lg bg-olive/10 px-3 py-2 text-olive">
              Thank you! Your message was sent.
            </p>
          )}
          {serverError && (
            <p role="alert" className="rounded-lg bg-ember/10 px-3 py-2 text-ember">
              {serverError}
            </p>
          )}

          <label className="block">
            <span className="text-sm font-medium">Name</span>
            <input name="name" value={form.name} onChange={handleChange} className={inputClass} />
            {errors.name && <span className="text-sm text-ember">{errors.name}</span>}
          </label>

          <label className="block">
            <span className="text-sm font-medium">Email</span>
            <input name="email" type="email" value={form.email} onChange={handleChange} className={inputClass} />
            {errors.email && <span className="text-sm text-ember">{errors.email}</span>}
          </label>

          <label className="block">
            <span className="text-sm font-medium">Message</span>
            <textarea name="message" rows="5" value={form.message} onChange={handleChange} className={inputClass} />
            {errors.message && <span className="text-sm text-ember">{errors.message}</span>}
          </label>

          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-ember px-6 py-3 font-semibold text-cream hover:bg-ember-dark disabled:opacity-50"
          >
            {busy ? 'Sending…' : 'Send message'}
          </button>
        </form>
      </section>
    </>
  )
}
