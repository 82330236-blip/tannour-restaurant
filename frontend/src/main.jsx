import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import '@fontsource/lalezar'
import '@fontsource-variable/readex-pro'
import './index.css'
import App from './App.jsx'
import { CartProvider } from './context/CartContext.jsx'
import { MenuProvider } from './context/MenuContext.jsx'
import { FavouritesProvider } from './context/FavouritesContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'

// Pages are loaded in small files. After a new version is published, an old open tab may ask
// for a file that is gone: reload once to get the new version.
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem('tannour-reload') ?? 0)
  if (Date.now() - last < 60_000) return
  sessionStorage.setItem('tannour-reload', String(Date.now()))
  event.preventDefault()
  window.location.reload()
})

// HashRouter (URLs like /#/menu) is used because GitHub Pages
// cannot redirect unknown paths back to index.html.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <AuthProvider>
        <MenuProvider>
          <FavouritesProvider>
            <CartProvider>
              <App />
            </CartProvider>
          </FavouritesProvider>
        </MenuProvider>
      </AuthProvider>
    </HashRouter>
  </StrictMode>,
)
