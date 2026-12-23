// Shows the dish photo when there is one; otherwise the dish name written on a plate.
export default function DishArt({ name, nameAr, imageUrl, className = '' }) {
  if (imageUrl) {
    return (
      <div className={`overflow-hidden bg-sesame ${className}`}>
        <img data-dish-art src={imageUrl} alt={name} loading="lazy" decoding="async" className="h-full w-full object-cover" />
      </div>
    )
  }

  return (
    <div aria-hidden="true" className={`@container grid place-items-center overflow-hidden bg-thyme ${className}`}>
      <div data-dish-art className="grid aspect-square h-[82%] max-w-[90%] place-items-center rounded-full bg-lemon p-[6%] text-center">
        <span className="font-display text-[clamp(0.55rem,9cqw,2.25rem)] leading-none text-thyme">{nameAr || name}</span>
      </div>
    </div>
  )
}
