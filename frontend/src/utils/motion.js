// Animations that need JavaScript. Everything else is plain CSS in index.css.
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Sends a small plate with the dish photo from the dish to the cart in the navbar.
export function flyToCart(photo) {
  const cart = document.querySelector('[data-cart]')
  if (!photo || !cart || calm()) return

  const from = photo.getBoundingClientRect()
  const to = cart.getBoundingClientRect()
  const size = Math.min(from.width, from.height, 140)
  const left = from.left + (from.width - size) / 2
  const top = from.top + (from.height - size) / 2

  const plate = document.createElement(photo.src ? 'img' : 'span')
  if (photo.src) plate.src = photo.src
  plate.alt = ''
  plate.setAttribute('aria-hidden', 'true')
  plate.className = 'pointer-events-none fixed z-50 rounded-full bg-lemon object-cover ring-4 ring-white'
  Object.assign(plate.style, { left: `${left}px`, top: `${top}px`, width: `${size}px`, height: `${size}px` })
  document.body.append(plate)

  const x = to.left + to.width / 2 - (left + size / 2)
  const y = to.top + to.height / 2 - (top + size / 2)
  plate.animate(
    [
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      { transform: `translate(${x * 0.45}px, ${y * 0.7 - 40}px) scale(0.65)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${x}px, ${y}px) scale(0.12)`, opacity: 0.4 },
    ],
    { duration: 600, easing: 'cubic-bezier(0.4, 0, 0.3, 1)' },
  )
  // A timer, not the animation's end: browsers pause animations in background tabs.
  setTimeout(() => plate.remove(), 600)
}

// A short fade when the page changes.
export function enterPage(element) {
  if (!element?.animate || calm()) return
  element.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'ease-out' })
}
