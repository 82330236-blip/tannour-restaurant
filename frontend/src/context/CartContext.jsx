/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from 'react'

// The cart lives in React context so every page can read it,
// and is saved to localStorage so it survives a page refresh.

const CartContext = createContext(null)
const STORAGE_KEY = 'tannour-cart'

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  // Each line: { id, name, price, quantity }
  const [items, setItems] = useState(loadCart)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Storage can be blocked (private mode); the cart still works in memory.
    }
  }, [items])

  function addItem(dish, quantity = 1) {
    setItems((prev) => {
      const existing = prev.find((line) => line.id === dish.id)
      if (existing) {
        return prev.map((line) =>
          line.id === dish.id ? { ...line, quantity: Math.min(50, line.quantity + quantity) } : line,
        )
      }
      return [...prev, { id: dish.id, name: dish.name, price: dish.price, quantity }]
    })
  }

  function updateQuantity(id, quantity) {
    if (quantity < 1) return removeItem(id)
    setItems((prev) => prev.map((line) => (line.id === id ? { ...line, quantity } : line)))
  }

  function removeItem(id) {
    setItems((prev) => prev.filter((line) => line.id !== id))
  }

  function clearCart() {
    setItems([])
  }

  const count = items.reduce((sum, line) => sum + line.quantity, 0)
  const total = items.reduce((sum, line) => sum + line.price * line.quantity, 0)

  const value = useMemo(
    () => ({ items, count, total, addItem, updateQuantity, removeItem, clearCart }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside <CartProvider>')
  return context
}
