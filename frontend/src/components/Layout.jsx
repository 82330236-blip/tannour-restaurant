import { Suspense, useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'
import CartBar from './CartBar.jsx'
import { enterPage } from '../utils/motion.js'

// Shared page frame: navbar on top, footer at the bottom,
// and the current page rendered in between by <Outlet />.
export default function Layout() {
  const { pathname } = useLocation()
  const main = useRef(null)

  // Start every new page at the top.
  useEffect(() => {
    window.scrollTo(0, 0)
    enterPage(main.current)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main ref={main} className="flex-1">
        <Suspense fallback={<div className="min-h-[70vh]" />}>
          <Outlet />
        </Suspense>
      </main>
      <CartBar />
      <Footer />
    </div>
  )
}
