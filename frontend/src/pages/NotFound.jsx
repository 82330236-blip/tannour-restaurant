import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-24 text-center sm:px-6">
      <h1 className="text-5xl font-bold">404</h1>
      <p className="mt-3 text-ink/70">This page does not exist.</p>
      <Link to="/" className="mt-6 inline-block rounded-lg bg-sumac px-6 py-3 font-semibold text-flour">
        Back home
      </Link>
    </section>
  )
}
