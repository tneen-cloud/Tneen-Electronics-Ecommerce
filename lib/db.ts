import mysql from 'mysql2/promise';

/**
 * Database connection pool
 * Configure these in your .env.local file
 */
let pool: mysql.Pool | null = null;

export function getDbPool(): mysql.Pool {
  if (!pool) {
    const dbHost = process.env.DB_HOST || '127.0.0.1';
    console.log('[DB] Connecting to database at:', dbHost);
    pool = mysql.createPool({
      host: dbHost,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'root',
      database: process.env.DB_NAME || 'tneen_store',
      waitForConnections: true,
      connectionLimit: 5, // Reduced from 10 to prevent exhaustion
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
    });
  }
  return pool;
}

/**
 * Reset the connection pool (for error recovery)
 */
export function resetPool(): void {
  if (pool) {
    console.log('[DB] Resetting connection pool');
    pool.end().catch(() => {
      // Ignore errors when closing
    });
    pool = null;
  }
}

/**
 * Execute a query with proper connection handling
 */
export async function query(sql: string, params?: any[]): Promise<any> {
  try {
    const poolInstance = getDbPool();
    const [results] = await poolInstance.execute(sql, params || []);
    return results;
  } catch (error: any) {
    // Log connection errors
    if (error.code === 'ER_CON_COUNT_ERROR' || error.code === 'PROTOCOL_CONNECTION_LOST') {
      console.error('Database connection error:', error.message);
      // Reset pool to force recreation on next call
      resetPool();
    }
    throw error;
  }
}

/**
 * Get a single connection for transactions
 */
export async function getConnection(): Promise<mysql.PoolConnection> {
  return await getDbPool().getConnection();
}

