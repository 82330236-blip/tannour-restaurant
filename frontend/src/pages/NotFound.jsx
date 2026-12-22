import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-24 text-center sm:px-6">
      <h1 className="text-5xl font-bold">404</h1>
      <p className="mt-3 text-charcoal/70">This page does not exist.</p>
      <Link to="/" className="mt-6 inline-block rounded-full bg-ember px-6 py-3 font-semibold text-cream">
        Back home
      </Link>
    </section>
  )
}
