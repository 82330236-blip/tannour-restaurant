import { useState } from 'react'
import { Link } from 'react-router-dom'
import DishArt from '../../components/DishArt.jsx'
import DishForm from '../../components/admin/DishForm.jsx'
import { useMenu } from '../../context/MenuContext.jsx'
import { formatPrice } from '../../utils/format.js'

// Admin: create, read, update and delete dishes through the API.
// The route is admin-only in the app, and the backend checks the admin role again.
export default function AdminMenu() {
  const { items, categories, error, getCategoryName, addItem, updateItem, deleteItem } = useMenu()
  const [editing, setEditing] = useState(null) // null = closed, 'new' = add, dish = edit
  const [filter, setFilter] = useState('')
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState('')

  const query = filter.trim().toLowerCase()
  const visible = items.filter((item) => item.name.toLowerCase().includes(query))

  // Errors are thrown back to DishForm so it can show them next to the fields.
  async function handleSave(data) {
    if (editing === 'new') {
      const created = await addItem(data)
      setNotice(`"${created.name}" was added.`)
    } else {
      const updated = await updateItem(editing.id, data)
      setNotice(`"${updated.name}" was updated.`)
    }
    setActionError('')
    setEditing(null)
  }

  async function handleDelete(item) {
    if (!window.confirm(`Delete "${item.name}" from the menu? This cannot be undone.`)) return
    try {
      await deleteItem(item.id)
      setNotice(`"${item.name}" was deleted.`)
      setActionError('')
    } catch (err) {
      setActionError(err.message)
    }
  }

  const storageError = actionError || error

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold">Manage menu</h1>
          <p className="mt-1 text-charcoal/60">{items.length} dishes</p>
        </div>
        <button
          type="button"
          onClick={() => setEditing('new')}
          className="rounded-full bg-ember px-6 py-3 font-semibold text-cream hover:bg-ember-dark"
        >
          + Add dish
        </button>
      </div>

      {notice && (
        <p role="status" className="mt-6 rounded-lg bg-olive/10 px-4 py-2 text-olive">
          {notice}
        </p>
      )}
      {storageError && (
        <p role="alert" className="mt-6 rounded-lg bg-ember/10 px-4 py-2 text-ember">
          {storageError}
        </p>
      )}

      <input
        type="search"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="Find a dish…"
        aria-label="Find a dish"
        className="mt-6 w-full rounded-full border border-sand bg-white px-4 py-2 outline-none focus:border-ember sm:w-72"
      />

      <ul className="mt-6 divide-y divide-sand overflow-hidden rounded-2xl bg-white ring-1 ring-sand">
        {visible.map((item) => {
          const category = getCategoryName(item.categoryId)
          return (
            <li key={item.id} className="flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap">
              <DishArt
                name={item.name}
                category={category}
                imageUrl={item.imageUrl}
                className="h-14 w-20 shrink-0 rounded-lg [&_span]:text-2xl"
              />
              <div className="min-w-0 flex-1">
                <Link to={`/menu/${item.id}`} className="font-semibold hover:text-ember">
                  {item.name}
                </Link>
                <p className="text-sm text-charcoal/60">
                  {category} · {formatPrice(item.price)}
                  {!item.isAvailable && <span className="ml-2 rounded bg-sand px-2 py-0.5 text-xs">Hidden</span>}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-sand hover:bg-sand"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  className="rounded-full px-4 py-2 text-sm font-semibold text-ember ring-1 ring-ember/30 hover:bg-ember hover:text-cream"
                >
                  Delete
                </button>
              </div>
            </li>
          )
        })}
        {visible.length === 0 && <li className="p-8 text-center text-charcoal/60">No dishes found.</li>}
      </ul>

      {/* Add / edit dialog */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-charcoal/60 p-4"
          onClick={(e) => e.target === e.currentTarget && setEditing(null)}
        >
          <div className="w-full max-w-lg rounded-2xl bg-cream p-6 shadow-2xl">
            <DishForm
              key={editing === 'new' ? 'new' : editing.id}
              initial={editing === 'new' ? null : editing}
              categories={categories}
              onSave={handleSave}
              onCancel={() => setEditing(null)}
            />
          </div>
        </div>
      )}
    </section>
  )
}
