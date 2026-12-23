import { useState } from 'react'
import FormField from '../FormField.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { api } from '../../api/client.js'

// Shared behaviour of the two forms: send, then show "saved" or the errors.
function useSaveForm(initial, send) {
  const [form, setForm] = useState(initial)
  const [state, setState] = useState({ errors: {}, message: '', saved: false, busy: false })

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
    setState((prev) => ({ ...prev, saved: false }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setState({ errors: {}, message: '', saved: false, busy: true })
    try {
      await send(form)
      setState({ errors: {}, message: '', saved: true, busy: false })
      return true
    } catch (err) {
      const errors = err.fieldErrors()
      setState({ errors, message: Object.keys(errors).length ? '' : err.message, saved: false, busy: false })
      return false
    }
  }
  return { form, setForm, handleChange, handleSubmit, ...state }
}

function Footer({ state, label, done }) {
  return (
    <div className="flex items-center gap-4">
      <button type="submit" disabled={state.busy} className="rounded-lg bg-thyme px-5 py-3 text-sm font-semibold text-flour hover:bg-ink disabled:opacity-50">
        {label}
      </button>
      <p role="status" className="text-sm font-medium">{state.saved && done}</p>
      {state.message && <p role="alert" className="text-sm text-sumac">{state.message}</p>}
    </div>
  )
}

const emptyPasswords = { currentPassword: '', newPassword: '' }

export default function MyProfile() {
  const { user, updateProfile } = useAuth()
  const profile = useSaveForm({ name: user.name, phone: user.phone ?? '' }, updateProfile)
  const password = useSaveForm(emptyPasswords, (body) => api('/auth/password', { method: 'PUT', body }))
  const card = 'space-y-4 rounded-xl bg-white p-6 ring-1 ring-sesame'

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={profile.handleSubmit} noValidate className={card}>
        <h2 className="text-3xl">Your details</h2>
        <p className="text-sm text-ink/75">Email: {user.email}</p>
        <FormField label="Name" name="name" autoComplete="name" value={profile.form.name} onChange={profile.handleChange} error={profile.errors.name} />
        <FormField label="Phone" name="phone" type="tel" autoComplete="tel" value={profile.form.phone} onChange={profile.handleChange} error={profile.errors.phone} />
        <Footer state={profile} label="Save details" done="Details saved." />
      </form>

      <form
        onSubmit={async (e) => (await password.handleSubmit(e)) && password.setForm(emptyPasswords)}
        noValidate
        className={card}
      >
        <h2 className="text-3xl">Password</h2>
        <FormField label="Current password" name="currentPassword" type="password" autoComplete="current-password" value={password.form.currentPassword} onChange={password.handleChange} error={password.errors.currentPassword} />
        <FormField label="New password" name="newPassword" type="password" autoComplete="new-password" value={password.form.newPassword} onChange={password.handleChange} error={password.errors.newPassword} />
        <Footer state={password} label="Change password" done="Password changed." />
      </form>
    </div>
  )
}
