// Small wrapper around fetch for talking to the Tannour backend.
// The API address comes from VITE_API_URL (set in .env / the build), with a local default.

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace(/\/$/, '')

const TOKEN_KEY = 'tannour-token'

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    // storage blocked: the user stays logged in until the tab closes
  }
}

// Error thrown for any non-2xx response. `details` holds per-field validation messages.
export class ApiError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }

  // { email: 'Enter a valid email', ... } for showing under form fields
  fieldErrors() {
    const out = {}
    for (const d of this.details || []) if (d.field && !out[d.field]) out[d.field] = d.message
    return out
  }
}

export async function api(path, { method = 'GET', body } = {}) {
  const token = getToken()
  let res
  try {
    res = await fetch(API_URL + path, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Could not reach the server. Check your connection and try again.')
  }

  if (res.status === 204) return null
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    if (res.status === 401 && token) setToken(null) // expired session
    throw new ApiError(res.status, data.error || 'Request failed', data.details)
  }
  return data
}
