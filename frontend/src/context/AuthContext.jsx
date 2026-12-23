/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api, getToken, setToken } from '../api/client.js'

// Who is logged in. The JWT is kept in localStorage; on page load we ask
// the backend (/auth/me) who the token belongs to.

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(() => Boolean(getToken()))

  useEffect(() => {
    if (!getToken()) return
    api('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => setToken(null))
      .finally(() => setChecking(false))
  }, [])

  const value = useMemo(() => {
    async function login(email, password) {
      const data = await api('/auth/login', { method: 'POST', body: { email, password } })
      setToken(data.token)
      setUser(data.user)
      return data.user
    }

    async function signup(form) {
      const data = await api('/auth/signup', { method: 'POST', body: form })
      setToken(data.token)
      setUser(data.user)
      return data.user
    }

    async function updateProfile(form) {
      const data = await api('/auth/me', { method: 'PATCH', body: form })
      setUser(data.user)
    }

    function logout() {
      setToken(null)
      setUser(null)
    }

    return { user, checking, isAdmin: user?.role === 'admin', login, signup, updateProfile, logout }
  }, [user, checking])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
