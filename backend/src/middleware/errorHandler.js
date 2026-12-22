import { HttpError } from '../utils/httpError.js'

export function notFound(req, res) {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` })
}

// One place that turns every error into a clean JSON response.
// Express 5 forwards errors from async handlers here automatically.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, details: err.details })
  }

  // Body was not valid JSON, or was too large
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON' })
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request is too large (images must be under 2 MB)' })
  }

  // PostgreSQL constraint errors -> friendly messages
  if (err.code === '23505') return res.status(409).json({ error: 'This value already exists' })
  if (err.code === '23503') return res.status(409).json({ error: 'This record is linked to other data' })
  if (err.code === '23514') return res.status(400).json({ error: 'A value is out of the allowed range' })

  console.error(err)
  res.status(500).json({ error: 'Something went wrong on the server' })
}
