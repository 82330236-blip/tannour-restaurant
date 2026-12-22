import jwt from 'jsonwebtoken'
import { config } from '../config.js'
import { HttpError } from '../utils/httpError.js'

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role, name: user.name }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  })
}

// Authentication: the request must carry a valid token
//   Authorization: Bearer <token>
// The decoded user is stored on req.user for the next handlers.
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const [scheme, token] = header.split(' ')
  if (scheme !== 'Bearer' || !token) {
    throw new HttpError(401, 'Please log in first')
  }
  try {
    const payload = jwt.verify(token, config.jwtSecret)
    req.user = { id: payload.sub, role: payload.role, name: payload.name }
    next()
  } catch {
    throw new HttpError(401, 'Your session has expired, please log in again')
  }
}

// Authorization (RBAC): only the listed roles may continue.
// Usage: router.post('/', requireAuth, requireRole('admin'), handler)
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new HttpError(403, 'You do not have permission to do this')
    }
    next()
  }
}
