import { useEffect, useState } from 'react'
import { api } from '../../api/client.js'
import { formatDate } from '../../utils/format.js'

export default function AdminMessages() {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/contact')
      .then((data) => setMessages(data.messages))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  async function markRead(m) {
    try {
      const { message } = await api(`/contact/${m.id}/read`, { method: 'PATCH' })
      setMessages((prev) => prev.map((x) => (x.id === message.id ? message : x)))
    } catch (err) {
      setError(err.message)
    }
  }

  async function remove(m) {
    if (!window.confirm(`Delete the message from ${m.name}? This cannot be undone.`)) return
    try {
      await api(`/contact/${m.id}`, { method: 'DELETE' })
      setMessages((prev) => prev.filter((x) => x.id !== m.id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <h1 className="text-4xl font-bold">Messages</h1>
      <p className="mt-1 text-charcoal/60">From the Contact page.</p>

      {error && <p role="alert" className="mt-6 rounded-lg bg-ember/10 px-4 py-3 text-ember">{error}</p>}

      {loading ? (
        <p className="py-16 text-center text-charcoal/60">Loading…</p>
      ) : messages.length === 0 ? (
        <p className="py-16 text-center text-charcoal/60">No messages yet.</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {messages.map((m) => (
            <li key={m.id} className={`rounded-2xl bg-white p-5 ring-1 ${m.isRead ? 'ring-sand' : 'ring-2 ring-ember/50'}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">
                    {m.name} {!m.isRead && <span className="ml-2 rounded-full bg-ember px-2 py-0.5 text-xs text-cream">New</span>}
                  </p>
                  <a href={`mailto:${m.email}`} className="text-sm text-ember hover:underline">{m.email}</a>
                </div>
                <span className="text-sm text-charcoal/50">{formatDate(m.createdAt)}</span>
              </div>
              <p className="mt-3 whitespace-pre-line text-charcoal/80">{m.message}</p>
              <div className="mt-4 flex gap-2">
                {!m.isRead && (
                  <button type="button" onClick={() => markRead(m)} className="rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-sand hover:bg-sand">
                    Mark as read
                  </button>
                )}
                <button type="button" onClick={() => remove(m)} className="rounded-full px-4 py-2 text-sm font-semibold text-ember ring-1 ring-ember/30 hover:bg-ember hover:text-cream">
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
