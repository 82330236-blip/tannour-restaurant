import { HttpError } from '../utils/httpError.js'

// Limits how often one logged-in user may call a route. Use after requireAuth.
// Counts are kept in memory, so they reset when the server restarts.
export function rateLimit({ max, windowMs, message }) {
  const calls = new Map() // user id -> times of recent calls
  return (req, res, next) => {
    const now = Date.now()
    const recent = (calls.get(req.user.id) ?? []).filter((time) => now - time < windowMs)
    if (recent.length >= max) throw new HttpError(429, message)
    calls.set(req.user.id, [...recent, now])
    next()
  }
}
