// Title band used at the top of every inner page.
export default function PageHeader({ title, subtitle }) {
  return (
    <section className="bg-charcoal text-cream">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h1 className="text-4xl font-bold sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-3 max-w-2xl text-cream/75">{subtitle}</p>}
      </div>
    </section>
  )
}
