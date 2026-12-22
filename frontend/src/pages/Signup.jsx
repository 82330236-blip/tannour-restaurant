import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import FormField from '../components/FormField.jsx'
import { useAuth } from '../context/AuthContext.jsx'

// Quick checks in the browser; the backend validates again with the same rules.
function validate(form) {
  const errors = {}
  if (form.name.trim().length < 2) errors.name = 'Name must be at least 2 characters'
  if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = 'Enter a valid email'
  if (form.password.length < 8) errors.password = 'Password must be at least 8 characters'
  else if (!/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password))
    errors.password = 'Password must contain a letter and a number'
  if (form.confirm !== form.password) errors.confirm = 'Passwords do not match'
  return errors
}

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length) return

    setBusy(true)
    try {
      const { name, email, phone, password } = form
      await signup({ name, email, password, ...(phone.trim() ? { phone } : {}) })
      navigate(location.state?.from || '/account', { replace: true })
    } catch (err) {
      setErrors(err.fieldErrors?.() ?? {})
      setMessage(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-bold">Create an account</h1>
      <p className="mt-2 text-charcoal/70">Order online, follow your orders and see your history.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-sand">
        {message && (
          <p role="alert" className="rounded-lg bg-ember/10 px-3 py-2 text-ember">
            {message}
          </p>
        )}
        <FormField label="Full name" name="name" autoComplete="name" value={form.name} onChange={handleChange} error={errors.name} />
        <FormField label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} error={errors.email} />
        <FormField label="Phone (optional)" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={handleChange} error={errors.phone} />
        <FormField label="Password" name="password" type="password" autoComplete="new-password" value={form.password} onChange={handleChange} error={errors.password} />
        <FormField label="Confirm password" name="confirm" type="password" autoComplete="new-password" value={form.confirm} onChange={handleChange} error={errors.confirm} />
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-ember px-6 py-3 font-semibold text-cream hover:bg-ember-dark disabled:opacity-50"
        >
          {busy ? 'Creating account…' : 'Sign up'}
        </button>
        <p className="text-center text-sm text-charcoal/70">
          Already have an account?{' '}
          <Link to="/login" state={location.state} className="font-semibold text-ember hover:underline">
            Log in
          </Link>
        </p>
      </form>
    </section>
  )
}
