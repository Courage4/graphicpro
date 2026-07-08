import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

// Ensure DATABASE_URL is properly formatted
const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error('DATABASE_URL is not defined')
}

export const pool = new Pool({
  connectionString: connectionString,
})

export const db = drizzle(pool, { schema })
