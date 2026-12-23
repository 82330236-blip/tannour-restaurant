/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../api/client.js'

// Single place that owns the menu (categories + dishes), loaded from the backend.
// Admin changes go through the API (admin token required) and then update this state.

const MenuContext = createContext(null)

// The last menu is kept in the browser, so a returning visitor sees it at once while the
// fresh one loads. The server still sets the real price of every order.
const CACHE_KEY = 'tannour-menu'

function readCache() {
  try {
    const saved = JSON.parse(localStorage.getItem(CACHE_KEY))
    return Array.isArray(saved?.items) && Array.isArray(saved?.categories) ? saved : null
  } catch {
    return null
  }
}

function writeCache(menu) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(menu))
  } catch {
    // Storage is full or blocked: the site works without the saved copy.
  }
}

export function MenuProvider({ children }) {
  const [cached] = useState(readCache)
  const [items, setItems] = useState(cached?.items ?? [])
  const [categories, setCategories] = useState(cached?.categories ?? [])
  const [loading, setLoading] = useState(!cached)
  const [error, setError] = useState('')

  // State is only updated once the request has finished.
  const reload = useCallback(
    () =>
      Promise.all([api('/menu'), api('/categories')])
        .then(([menu, cats]) => {
          setItems(menu.items)
          setCategories(cats.categories)
          writeCache({ items: menu.items, categories: cats.categories })
          setError('')
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false)),
    [],
  )

  useEffect(() => {
    reload()
  }, [reload])

  const value = useMemo(() => {
    function getItem(id) {
      return items.find((item) => item.id === Number(id))
    }

    function getCategoryName(categoryId) {
      return categories.find((c) => c.id === Number(categoryId))?.name ?? ''
    }

    async function addItem(data) {
      const { item } = await api('/menu', { method: 'POST', body: data })
      setItems((prev) => [...prev, item])
      return item
    }

    async function updateItem(id, data) {
      const { item } = await api(`/menu/${id}`, { method: 'PUT', body: data })
      setItems((prev) => prev.map((d) => (d.id === id ? item : d)))
      return item
    }

    async function deleteItem(id) {
      await api(`/menu/${id}`, { method: 'DELETE' })
      setItems((prev) => prev.filter((d) => d.id !== id))
    }

    return { items, categories, loading, error, reload, getItem, getCategoryName, addItem, updateItem, deleteItem }
  }, [items, categories, loading, error, reload])

  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>
}

export function useMenu() {
  const context = useContext(MenuContext)
  if (!context) throw new Error('useMenu must be used inside <MenuProvider>')
  return context
}
