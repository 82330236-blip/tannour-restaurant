import { createApp } from './app.js'
import { config } from './config.js'
import { ensureDatabase } from './setup.js'

// First start on an empty database (e.g. a new Render database): create the tables.
if (await ensureDatabase()) {
  console.log('Empty database found: tables, menu and admin account were created.')
}

const app = createApp()

app.listen(config.port, () => {
  console.log(`Tannour API running on http://localhost:${config.port}`)
})
