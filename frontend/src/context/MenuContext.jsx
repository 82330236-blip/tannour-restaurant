/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useMemo, useState } from 'react'
import { categories as seedCategories, menuItems as seedItems } from '../data/menu.js'

// Single place that owns the menu (categories + dishes).
// Phase 1: data is kept in localStorage so admin changes survive a refresh.
// Phase 2: each function below is replaced by a call to the backend API
// (GET/POST/PUT/DELETE /api/menu) and the pages do not need to change.

const MenuContext = createContext(null)
const STORAGE_KEY = 'tannour-menu-v2' // bump when the seed data changes

function loadItems() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (Array.isArray(saved)) return saved
  } catch {
    // fall through to the seed data
  }
  return seedItems.map((item) => ({ isAvailable: true, imageUrl: null, ...item }))
}

export function MenuProvider({ children }) {
  const [items, setItems] = useState(loadItems)
  const [storageError, setStorageError] = useState('')

  const value = useMemo(() => {
    // Updates the menu and saves it to localStorage in one step.
    function save(next) {
      setItems(next)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
        setStorageError('')
      } catch {
        // Usually means the browser storage is full (too many large images).
        setStorageError('Could not save changes: browser storage is full. Try a smaller image.')
      }
    }

    function getItem(id) {
      return items.find((item) => item.id === Number(id))
    }

    function getCategoryName(categoryId) {
      return seedCategories.find((c) => c.id === Number(categoryId))?.name ?? ''
    }

    function addItem(data) {
      const nextId = items.reduce((max, item) => Math.max(max, item.id), 0) + 1
      const created = { ...data, id: nextId }
      save([...items, created])
      return created
    }

    function updateItem(id, data) {
      save(items.map((item) => (item.id === id ? { ...item, ...data, id } : item)))
    }

    function deleteItem(id) {
      save(items.filter((item) => item.id !== id))
    }

    function resetMenu() {
      localStorage.removeItem(STORAGE_KEY)
      setItems(loadItems())
    }

    return {
      categories: seedCategories,
      items,
      storageError,
      getItem,
      getCategoryName,
      addItem,
      updateItem,
      deleteItem,
      resetMenu,
    }
  }, [items, storageError])

  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>
}

export function useMenu() {
  const context = useContext(MenuContext)
  if (!context) throw new Error('useMenu must be used inside <MenuProvider>')
  return context
}
