/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../api/client.js'
import { useAuth } from './AuthContext.jsx'

// The dishes the logged-in customer saved, kept as a list of dish ids.
const FavouritesContext = createContext(null)

export function FavouritesProvider({ children }) {
  const { user } = useAuth()
  // The ids are stored with their owner, so they disappear on logout.
  const [saved, setSaved] = useState({ userId: null, ids: [] })
  const userId = user?.id ?? null

  useEffect(() => {
    if (!userId) return
    api('/favourites')
      .then((data) => setSaved({ userId, ids: data.dishIds }))
      .catch(() => {}) // the hearts simply stay empty
  }, [userId])

  const value = useMemo(() => {
    const ids = saved.userId === userId ? saved.ids : []

    // Change the heart at once, and change it back if the server refuses.
    async function toggle(dishId) {
      const had = ids.includes(dishId)
      const apply = (add) =>
        setSaved((prev) => {
          const rest = prev.userId === userId ? prev.ids.filter((id) => id !== dishId) : []
          return { userId, ids: add ? [dishId, ...rest] : rest }
        })
      apply(!had)
      try {
        await api(`/favourites/${dishId}`, { method: had ? 'DELETE' : 'PUT' })
      } catch {
        apply(had)
      }
    }

    return { ids, isFavourite: (id) => ids.includes(id), toggle }
  }, [saved, userId])

  return <FavouritesContext.Provider value={value}>{children}</FavouritesContext.Provider>
}

export function useFavourites() {
  const context = useContext(FavouritesContext)
  if (!context) throw new Error('useFavourites must be used inside <FavouritesProvider>')
  return context
}
