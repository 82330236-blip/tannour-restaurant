import { useState } from 'react'
import DishArt from '../DishArt.jsx'
import { resizeImage } from '../../utils/image.js'

const empty = { name: '', nameAr: '', categoryId: 1, price: '', description: '', isAvailable: true, imageUrl: null }

// Same rules as the backend, checked here first for a quicker answer.
function validate(form) {
  const errors = {}
  if (form.name.trim().length < 2) errors.name = 'Name must be at least 2 characters.'
  const price = Number(form.price)
  if (form.price === '' || Number.isNaN(price) || price <= 0) errors.price = 'Price must be a number above 0.'
  if (price > 1000) errors.price = 'Price looks too high.'
  if (form.description.trim().length < 5) errors.description = 'Add a short description (5+ characters).'
  return errors
}

// Used for both "Add dish" (no initial) and "Edit dish" (initial = the dish).
export default function DishForm({ initial, categories, onSave, onCancel }) {
  const [form, setForm] = useState(
    initial ? { ...empty, ...initial, nameAr: initial.nameAr ?? '' } : { ...empty, categoryId: categories[0]?.id ?? 1 },
  )
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)
  const [imageError, setImageError] = useState('')
  const [loadingImage, setLoadingImage] = useState(false)

  const isEdit = Boolean(initial)

  function handleChange(e) {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  async function handleImage(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setImageError('')
    setLoadingImage(true)
    try {
      const imageUrl = await resizeImage(file)
      setForm((prev) => ({ ...prev, imageUrl }))
    } catch (err) {
      setImageError(err.message)
    } finally {
      setLoadingImage(false)
      e.target.value = '' // allow choosing the same file again
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setServerError('')
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSaving(true)
    try {
      await onSave({
        name: form.name.trim(),
        nameAr: form.nameAr.trim() || null,
        categoryId: Number(form.categoryId),
        price: Math.round(Number(form.price) * 100) / 100,
        description: form.description.trim(),
        isAvailable: form.isAvailable,
        imageUrl: form.imageUrl,
        // Keep the photo credit only if the photo was not replaced.
        photoCredit: form.imageUrl && form.imageUrl === initial?.imageUrl ? initial.photoCredit : null,
      })
    } catch (err) {
      // Show the backend's validation messages under the matching fields.
      setErrors(err.fieldErrors?.() ?? {})
      setServerError(err.message)
      setSaving(false)
    }
  }

  const inputClass =
    'mt-1 w-full rounded-lg border border-ink/20 bg-white px-3 py-2 focus:border-sumac'

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <h2 className="text-2xl font-bold">{isEdit ? `Edit ${initial.name}` : 'Add a new dish'}</h2>
      {serverError && (
        <p role="alert" className="rounded-lg bg-sumac/10 px-3 py-2 text-sm text-sumac">
          {serverError}
        </p>
      )}

      {/* Image */}
      <div>
        <span className="text-sm font-medium">Photo</span>
        <div className="mt-1 flex items-center gap-4">
          <DishArt
            name={form.name || '?'}
            nameAr={form.nameAr}
            imageUrl={form.imageUrl}
            className="h-24 w-32 shrink-0 rounded-xl"
          />
          <div className="space-y-2">
            <label className="inline-block cursor-pointer rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-flour hover:bg-sumac">
              {loadingImage ? 'Processing…' : form.imageUrl ? 'Change photo' : 'Upload photo'}
              <input type="file" accept="image/*" onChange={handleImage} className="sr-only" />
            </label>
            {form.imageUrl && (
              <button
                type="button"
                onClick={() => setForm({ ...form, imageUrl: null })}
                className="block text-sm text-ink/70 hover:text-sumac"
              >
                Remove photo
              </button>
            )}
          </div>
        </div>
        {imageError && <p className="mt-1 text-sm text-sumac">{imageError}</p>}
      </div>

      <label className="block">
        <span className="text-sm font-medium">Name</span>
        <input name="name" value={form.name} onChange={handleChange} className={inputClass} />
        {errors.name && <span className="text-sm text-sumac">{errors.name}</span>}
      </label>

      <label className="block">
        <span className="text-sm font-medium">Arabic name (optional)</span>
        <input name="nameAr" lang="ar" dir="rtl" value={form.nameAr} onChange={handleChange} className={inputClass} />
        {errors.nameAr && <span className="text-sm text-sumac">{errors.nameAr}</span>}
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium">Category</span>
          <select name="categoryId" value={form.categoryId} onChange={handleChange} className={inputClass}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium">Price ($)</span>
          <input
            name="price"
            type="number"
            step="0.25"
            min="0"
            value={form.price}
            onChange={handleChange}
            className={inputClass}
          />
          {errors.price && <span className="text-sm text-sumac">{errors.price}</span>}
        </label>
      </div>

      <label className="block">
        <span className="text-sm font-medium">Description</span>
        <textarea
          name="description"
          rows="3"
          value={form.description}
          onChange={handleChange}
          className={inputClass}
        />
        {errors.description && <span className="text-sm text-sumac">{errors.description}</span>}
      </label>

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          name="isAvailable"
          checked={form.isAvailable}
          onChange={handleChange}
          className="h-4 w-4 accent-sumac"
        />
        <span className="text-sm">Available to order</span>
      </label>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loadingImage || saving}
          className="rounded-lg bg-sumac px-6 py-3 font-semibold text-flour hover:bg-sumac-dark disabled:opacity-50"
        >
          {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add dish'}
        </button>
        <button type="button" onClick={onCancel} className="rounded-lg px-6 py-3 font-semibold ring-1 ring-sesame hover:bg-sesame">
          Cancel
        </button>
      </div>
    </form>
  )
}
