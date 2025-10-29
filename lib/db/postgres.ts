import { Pool } from 'pg'

let pool: Pool | null = null

/**
 * Get PostgreSQL connection pool (singleton pattern)
 */
export function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      host: process.env.PGSQL_HOST,
      port: parseInt(process.env.PGSQL_PORT || '5432', 10),
      database: process.env.PGSQL_DATABASE,
      user: process.env.PGSQL_USERNAME,
      password: process.env.PGSQL_PASSWORD,
      max: 20, // Maximum number of clients in the pool
      idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
      connectionTimeoutMillis: 10000, // Return an error after 10 seconds if connection cannot be established
      ssl: false, // Set to true if using SSL
      // Set default schema to api_first
      options: '-c search_path=api_first,public',
    })

    pool.on('error', (err) => {
      console.error('❌ Unexpected error on idle PostgreSQL client', err)
      process.exit(-1)
    })

    console.log('✅ PostgreSQL connection pool created')
  }

  return pool
}

/**
 * Close the connection pool (use in cleanup/shutdown)
 */
export async function closePool(): Promise<void> {
  if (pool) {
    await pool.end()
    pool = null
    console.log('🔒 PostgreSQL connection pool closed')
  }
}

/**
 * Query helper with automatic error handling
 */
export async function query<T = any>(
  text: string,
  params?: any[]
): Promise<T[]> {
  const client = await getPool().connect()
  try {
    const result = await client.query(text, params)
    return result.rows
  } catch (error) {
    console.error('❌ PostgreSQL query error:', error)
    throw error
  } finally {
    client.release()
  }
}

