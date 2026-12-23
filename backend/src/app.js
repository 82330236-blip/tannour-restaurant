import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { config } from './config.js'
import { pool } from './db.js'
import authRoutes from './routes/auth.js'
import menuRoutes from './routes/menu.js'
import categoryRoutes from './routes/categories.js'
import orderRoutes from './routes/orders.js'
import contactRoutes from './routes/contact.js'
import adminRoutes from './routes/admin.js'
import plannerRoutes from './routes/planner.js'
import reviewRoutes from './routes/reviews.js'
import favouriteRoutes from './routes/favourites.js'
import reservationRoutes from './routes/reservations.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'

export function createApp() {
  const app = express()

  app.use(helmet()) // sensible security headers
  app.use(
    cors({
      // Only the React app's own address may call the API from a browser.
      origin(origin, callback) {
        if (!origin || config.corsOrigins.includes(origin)) return callback(null, true)
        callback(null, false)
      },
    }),
  )
  app.use(express.json({ limit: '2mb' })) // room for one uploaded dish photo

  // Health check: Render pings this, and it is handy to wake the server before a demo.
  app.get('/api/health', async (req, res) => {
    await pool.query('SELECT 1')
    res.json({ status: 'ok', time: new Date().toISOString() })
  })

  app.use('/api/auth', authRoutes)
  app.use('/api/menu', menuRoutes)
  app.use('/api/menu/:id/reviews', reviewRoutes)
  app.use('/api/categories', categoryRoutes)
  app.use('/api/orders', orderRoutes)
  app.use('/api/contact', contactRoutes)
  app.use('/api/admin', adminRoutes)
  app.use('/api/planner', plannerRoutes)
  app.use('/api/favourites', favouriteRoutes)
  app.use('/api/reservations', reservationRoutes)

  app.use(notFound)
  app.use(errorHandler)
  return app
}
