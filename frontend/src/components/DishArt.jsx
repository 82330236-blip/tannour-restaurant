// Shows the dish photo when there is one; otherwise a drawn placeholder
// (a colour per category plus the dish initial).
const palette = {
  Manakish: 'from-amber-500 to-ember',
  Mezza: 'from-lime-600 to-olive',
  Grills: 'from-ember to-red-900',
  Desserts: 'from-rose-400 to-amber-600',
  Drinks: 'from-sky-500 to-teal-700',
}

export default function DishArt({ name, category, imageUrl, className = '' }) {
  if (imageUrl) {
    return (
      <div className={`overflow-hidden bg-sand ${className}`}>
        <img src={imageUrl} alt={name} loading="lazy" className="h-full w-full object-cover" />
      </div>
    )
  }

  const colours = palette[category] ?? 'from-ember to-ember-dark'
  return (
    <div
      aria-hidden="true"
      className={`relative grid place-items-center overflow-hidden bg-gradient-to-br ${colours} ${className}`}
    >
      <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-white/10" />
      <div className="absolute -left-6 -top-6 h-20 w-20 rounded-full bg-white/10" />
      <span className="font-display text-5xl font-bold text-white/90">{name.charAt(0)}</span>
    </div>
  )
}
