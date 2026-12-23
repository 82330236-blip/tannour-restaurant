// Title band used at the top of every inner page, written in both
// languages like a Lebanese shop sign.
export default function PageHeader({ title, arabic, subtitle }) {
  return (
    <section className="bg-thyme text-flour">
      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-x-8 gap-y-2 px-4 py-10 sm:px-6 sm:py-14">
        <div className="max-w-2xl">
          <h1 className="text-5xl sm:text-6xl">{title}</h1>
          {subtitle && <p className="mt-3 text-flour/85">{subtitle}</p>}
        </div>
        {arabic && (
          <p lang="ar" dir="rtl" className="font-display text-5xl text-lemon sm:text-7xl">
            {arabic}
          </p>
        )}
      </div>
    </section>
  )
}
