import { Link } from 'react-router-dom'

const year = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="bg-ink text-flour/85">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6">
        <div>
          <p className="font-display text-4xl text-lemon">Tannour</p>
          <p className="mt-2 text-sm">
            Lebanese bread and grills, baked fresh in a clay oven every day.
          </p>
        </div>
        <div>
          <p className="font-semibold text-flour">Opening hours</p>
          <p className="mt-2 text-sm">Every day, 11:00 to 23:00</p>
        </div>
        <div>
          <p className="font-semibold text-flour">Explore</p>
          <ul className="mt-2 space-y-1 text-sm">
            <li><Link to="/menu" className="hover:text-flour">Menu</Link></li>
            <li><Link to="/book" className="hover:text-flour">Book a table</Link></li>
            <li><Link to="/services" className="hover:text-flour">Services</Link></li>
            <li><Link to="/contact" className="hover:text-flour">Contact</Link></li>
            <li><Link to="/admin" className="hover:text-flour">Admin</Link></li>
          </ul>
        </div>
      </div>
      <p className="border-t border-flour/10 py-4 text-center text-xs">
        © {year} Tannour. CSCI426 project.
      </p>
    </footer>
  )
}
