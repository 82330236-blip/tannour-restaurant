import { useLocation, useNavigate } from 'react-router-dom'
import { Heart } from './Icons.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useFavourites } from '../context/FavouritesContext.jsx'

export default function FavouriteButton({ dish, className = '' }) {
  const { user } = useAuth()
  const { isFavourite, toggle } = useFavourites()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const saved = isFavourite(dish.id)

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Save ${dish.name} to favourites`}
      onClick={() => (user ? toggle(dish.id) : navigate('/login', { state: { from: pathname } }))}
      className={`grid h-11 w-11 place-items-center rounded-full bg-white text-sumac ${className}`}
    >
      <span key={String(saved)} className={saved ? 'animate-pop' : ''}>
        <Heart filled={saved} />
      </span>
    </button>
  )
}
