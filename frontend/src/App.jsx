import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Services from './pages/Services.jsx'
import Contact from './pages/Contact.jsx'
import Menu from './pages/Menu.jsx'
import DishDetails from './pages/DishDetails.jsx'
import Cart from './pages/Cart.jsx'
import PartyPlanner from './pages/PartyPlanner.jsx'
import BookTable from './pages/BookTable.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import Account from './pages/Account.jsx'
import AdminLayout from './pages/admin/AdminLayout.jsx'
import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import AdminOrders from './pages/admin/AdminOrders.jsx'
import AdminMenu from './pages/admin/AdminMenu.jsx'
import AdminMessages from './pages/admin/AdminMessages.jsx'
import AdminReservations from './pages/admin/AdminReservations.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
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
