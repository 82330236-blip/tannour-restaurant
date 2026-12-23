// Grey shape of a dish card, shown while the menu is loading.
export default function DishCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-xl bg-white ring-1 ring-sesame">
      <div className="h-52 bg-sesame" />
      <div className="space-y-3 p-5">
        <div className="h-6 w-1/2 rounded bg-sesame" />
        <div className="h-4 rounded bg-sesame/70" />
        <div className="h-5 w-16 rounded bg-sesame" />
        <div className="h-11 rounded-lg bg-sesame/70" />
      </div>
    </div>
  )
}
