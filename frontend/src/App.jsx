import { lazy, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import Home from './pages/Home.jsx'
import Menu from './pages/Menu.jsx'
import DishDetails from './pages/DishDetails.jsx'
import Cart from './pages/Cart.jsx'
import NotFound from './pages/NotFound.jsx'

// The food pages above load at once. The others are separate files, so the first visit is lighter.
const later = {
  About: () => import('./pages/About.jsx'),
  Services: () => import('./pages/Services.jsx'),
  Contact: () => import('./pages/Contact.jsx'),
  PartyPlanner: () => import('./pages/PartyPlanner.jsx'),
  BookTable: () => import('./pages/BookTable.jsx'),
  Login: () => import('./pages/Login.jsx'),
  Signup: () => import('./pages/Signup.jsx'),
  Account: () => import('./pages/Account.jsx'),
}
const About = lazy(later.About)
const Services = lazy(later.Services)
const Contact = lazy(later.Contact)
const PartyPlanner = lazy(later.PartyPlanner)
const BookTable = lazy(later.BookTable)
const Login = lazy(later.Login)
const Signup = lazy(later.Signup)
const Account = lazy(later.Account)

const AdminLayout = lazy(() => import('./pages/admin/AdminLayout.jsx'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard.jsx'))
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders.jsx'))
const AdminMenu = lazy(() => import('./pages/admin/AdminMenu.jsx'))
const AdminMessages = lazy(() => import('./pages/admin/AdminMessages.jsx'))
const AdminReservations = lazy(() => import('./pages/admin/AdminReservations.jsx'))

export default function App() {
  // Once the first page is ready, fetch the other customer pages so that they open instantly.
  useEffect(() => {
    const timer = setTimeout(() => Object.values(later).forEach((load) => load().catch(() => {})), 2500)
    return () => clearTimeout(timer)
  }, [])

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="services" element={<Services />} />
        <Route path="contact" element={<Contact />} />
        <Route path="menu" element={<Menu />} />
        <Route path="menu/:id" element={<DishDetails />} />
        <Route path="cart" element={<Cart />} />
        <Route path="party-planner" element={<PartyPlanner />} />
        <Route path="book" element={<BookTable />} />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />

        {/* Customer dashboard: any logged-in user */}
        <Route path="account" element={<RequireAuth><Account /></RequireAuth>} />

        {/* Admin dashboard: admins only (RBAC) */}
        <Route path="admin" element={<RequireAuth role="admin"><AdminLayout /></RequireAuth>}>
          <Route index element={<AdminDashboard />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="menu" element={<AdminMenu />} />
          <Route path="bookings" element={<AdminReservations />} />
          <Route path="messages" element={<AdminMessages />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
