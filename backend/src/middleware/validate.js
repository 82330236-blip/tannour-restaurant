import { HttpError } from '../utils/httpError.js'

// Checks req.body (or req.query / req.params) against a Zod schema.
// On success the cleaned data replaces the original; on failure a 400 lists each problem.
export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {})
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || source,
        message: issue.message,
      }))
      throw new HttpError(400, 'Validation failed', details)
    }
    if (source === 'body') req.body = result.data
    else req.valid = { ...req.valid, [source]: result.data }
    next()
  }
}
