import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Services from './pages/Services.jsx'
import Contact from './pages/Contact.jsx'
import Menu from './pages/Menu.jsx'
import DishDetails from './pages/DishDetails.jsx'
import Cart from './pages/Cart.jsx'
import AdminMenu from './pages/admin/AdminMenu.jsx'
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
        <Route path="admin" element={<AdminMenu />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
