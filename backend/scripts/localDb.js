// A private PostgreSQL server for development, stored in backend/.pgdata.
// No installation or admin rights needed (binaries come from the embedded-postgres package).
//
//   npm run db:start   -> creates the server the first time, then starts it in the background
//   npm run db:stop    -> stops it
//
// Reads LOCAL_DB_PASSWORD / LOCAL_DB_PORT from .env. DATABASE_URL should then be
// postgres://postgres:<LOCAL_DB_PASSWORD>@localhost:<LOCAL_DB_PORT>/tannour

import { existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

const action = process.argv[2] || 'start'
const backendDir = fileURLToPath(new URL('..', import.meta.url))
const dataDir = join(backendDir, '.pgdata')
const logFile = join(backendDir, '.pgdata.log')
const port = Number(process.env.LOCAL_DB_PORT) || 5433
const password = process.env.LOCAL_DB_PASSWORD

// Locate pg_ctl inside the platform package that embedded-postgres installed.
const platformPkg = `@embedded-postgres/${process.platform === 'win32' ? 'windows' : process.platform}-${process.arch}`
const binDir = join(backendDir, 'node_modules', platformPkg, 'native', 'bin')
const exe = (name) => join(binDir, process.platform === 'win32' ? `${name}.exe` : name)

// Arguments are passed as an array, so folder names with spaces are safe.
// Output is not shared with this terminal: the server keeps running after this script
// ends and would otherwise hold the terminal open. Its log goes to .pgdata.log.
function pgCtl(...args) {
  const result = spawnSync(exe('pg_ctl'), ['-D', dataDir, ...args], { stdio: 'ignore' })
  return result.status === 0
}

if (action === 'stop') {
  process.exit(pgCtl('stop', '-m', 'fast') ? 0 : 1)
}

if (!password) {
  console.error('Set LOCAL_DB_PASSWORD in .env first.')
  process.exit(1)
}

// First run: create the data folder with the superuser password.
if (!existsSync(join(dataDir, 'PG_VERSION'))) {
  const { default: EmbeddedPostgres } = await import('embedded-postgres')
  await new EmbeddedPostgres({
    databaseDir: dataDir,
    user: 'postgres',
    password,
    port,
    persistent: true,
    initdbFlags: ['--encoding=UTF8', '--locale=C'], // UTF-8 like Render, not the Windows code page
  }).initialise()
  console.log('✓ database folder created')
}

const running = spawnSync(exe('pg_ctl'), ['-D', dataDir, 'status'], { stdio: 'ignore' }).status === 0
if (!running && !pgCtl('-o', `-p ${port}`, '-l', logFile, '-w', '-t', '30', 'start')) {
  console.error(`PostgreSQL did not start. See ${logFile}`)
  process.exit(1)
}

// Create the "tannour" database if it does not exist yet.
const admin = new pg.Client({ host: 'localhost', port, user: 'postgres', password, database: 'postgres' })
await admin.connect()
const { rows } = await admin.query("SELECT pg_encoding_to_char(encoding) AS enc FROM pg_database WHERE datname = 'tannour'")
if (rows[0] && rows[0].enc !== 'UTF8') {
  // Created earlier with the wrong encoding: start it again (it only holds test data).
  await admin.query('DROP DATABASE tannour')
  rows.length = 0
}
if (rows.length === 0) {
  await admin.query("CREATE DATABASE tannour ENCODING 'UTF8' LC_COLLATE 'C' LC_CTYPE 'C' TEMPLATE template0")
  console.log('✓ database "tannour" created (UTF-8). Run: npm run db:init')
}
await admin.end()

console.log(`PostgreSQL is running on port ${port}. Stop it with: npm run db:stop`)
