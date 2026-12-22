import pg from 'pg'
import { config } from './config.js'

// NUMERIC columns (prices, totals) come back as strings by default; read them as numbers.
pg.types.setTypeParser(pg.types.builtins.NUMERIC, (value) => Number(value))

// One shared connection pool for the whole app.
export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  ssl: config.databaseSsl ? { rejectUnauthorized: false } : false,
})

// Every query uses $1, $2 ... placeholders, never string concatenation,
// so user input can not change the SQL (prevents SQL injection).
export function query(text, params) {
  return pool.query(text, params)
}

// Runs several queries as one all-or-nothing transaction.
export async function withTransaction(work) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await work(client)
    await client.query('COMMIT')
    return result
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}
