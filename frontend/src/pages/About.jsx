import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'

const values = [
  { title: 'Bread first', text: 'Every meal starts with dough made that morning and baked on the clay walls of the tannour.' },
  { title: 'Local produce', text: 'We buy vegetables, herbs and labneh from farms in the Bekaa and the mountains.' },
  { title: 'Honest prices', text: 'Generous plates at prices that let you come back every week.' },
]

export default function About() {
  return (
    <>
      <PageHeader title="About us" arabic="قصتنا" subtitle="A small family kitchen that grew around one clay oven." />

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:gap-16">
        <div className="space-y-4 text-lg text-ink/85">
          <h2 className="text-4xl text-ink sm:text-5xl">It started with manakish</h2>
          <p>
            Tannour began as a bakery corner in Beirut where neighbours came for hot manakish before work. The oven never
            really cooled down, and soon we were grilling, making mezza and feeding whole families at lunch.
          </p>
          <p>
            Today we cook the same recipes. You can order from your phone and follow the status, or book a table and watch
            the bread go into the oven.
          </p>
          <Link to="/menu" className="inline-block font-semibold text-sumac underline underline-offset-4 hover:text-sumac-dark">
            See the menu
          </Link>
        </div>
        <figure>
          <img src="images/zaatar-manousheh.jpg" alt="Za'atar manousheh cut into pieces" className="aspect-[4/3] w-full rounded-xl object-cover" />
          <figcaption className="mt-2 text-xs text-ink/70">
            Photo:{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Manaqish.jpg" target="_blank" rel="noreferrer" className="underline">
              Mervat Salman
            </a>
            , CC BY-SA 4.0, via Wikimedia Commons
          </figcaption>
        </figure>
      </section>

      <section className="bg-sesame">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:px-6 md:grid-cols-3">
          {values.map((v) => (
            <div key={v.title}>
              <h2 className="text-3xl">{v.title}</h2>
              <p className="mt-2 text-ink/80">{v.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
