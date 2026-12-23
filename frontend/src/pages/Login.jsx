import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import FormField from '../components/FormField.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    setErrors({})
    setBusy(true)
    try {
      const user = await login(form.email, form.password)
      // Go back to the page that asked for login, or to the right dashboard.
      navigate(location.state?.from || (user.role === 'admin' ? '/admin' : '/account'), { replace: true })
    } catch (err) {
      setErrors(err.fieldErrors?.() ?? {})
      setMessage(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-bold">Log in</h1>
      <p className="mt-2 text-ink/70">Welcome back. Log in to order and track your meals.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-4 rounded-xl bg-white p-6 ring-1 ring-sesame">
        {message && (
          <p role="alert" className="rounded-lg bg-sumac/10 px-3 py-2 text-sumac">
            {message}
          </p>
        )}
        <FormField label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} error={errors.email} />
        <FormField label="Password" name="password" type="password" autoComplete="current-password" value={form.password} onChange={handleChange} error={errors.password} />
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-sumac px-6 py-3 font-semibold text-flour hover:bg-sumac-dark disabled:opacity-50"
        >
          {busy ? 'Logging in…' : 'Log in'}
        </button>
        <p className="text-center text-sm text-ink/70">
          New here?{' '}
          <Link to="/signup" state={location.state} className="font-semibold text-sumac hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </section>
  )
}
