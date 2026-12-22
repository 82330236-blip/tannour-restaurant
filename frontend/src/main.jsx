import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { CartProvider } from './context/CartContext.jsx'
import { MenuProvider } from './context/MenuContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'

// HashRouter (URLs like /#/menu) is used because GitHub Pages
// cannot redirect unknown paths back to index.html.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <AuthProvider>
        <MenuProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </MenuProvider>
      </AuthProvider>
    </HashRouter>
  </StrictMode>,
)
