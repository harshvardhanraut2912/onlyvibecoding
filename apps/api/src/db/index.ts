import pg from 'pg';
import dns from 'dns';
import { createClient } from '@supabase/supabase-js';
import WebSocket from 'ws';
import { env } from '../config/env.js';

// Prefer IPv4 when a hostname has both A and AAAA records.
// (dns.setServers() does NOT affect pg's connections - they use getaddrinfo - so it was removed.)
try {
  dns.setDefaultResultOrder('ipv4first');
} catch {
  // Older Node versions - ignore
}

// Polyfill WebSocket for Node 18 environments
if (typeof globalThis.WebSocket === 'undefined') {
  (globalThis as any).WebSocket = WebSocket;
}

const { Pool } = pg;

// Supabase "direct" hosts (db.<ref>.supabase.co) only have an IPv6 address unless the paid
// IPv4 add-on is enabled. Most home/office networks have no working IPv6 route, which shows up
// as ECONNREFUSED / ENETUNREACH to an address like 2406:da14:...:5432.
// The fix is to use the Supabase *pooler* connection string (IPv4 compatible).
const DIRECT_SUPABASE_HOST = /^db\.[a-z0-9]+\.supabase\.co$/i;

function safeDecode(v: string): string {
  try {
    return decodeURIComponent(v);
  } catch {
    return v; // contains a raw "%" or similar - use as typed
  }
}

// Tolerant DATABASE_URL parser. pg's own parser throws "URI malformed" when the password
// contains raw special characters (%, #, ?, / ...). We split on the LAST "@" so passwords
// containing "@" also work, and fall back to the raw text if decoding fails.
function parseDatabaseUrl(raw: string) {
  const url = (raw || '').trim().replace(/^['"]|['"]$/g, '');
  const m = url.match(/^postgres(?:ql)?:\/\/(.*)@([^@/?#]+)(?:\/([^?#]*))?(?:\?.*)?$/s);
  if (!m) return null;
  const [, creds, hostPort, db] = m;
  const colon = creds.indexOf(':');
  const user = safeDecode(colon === -1 ? creds : creds.slice(0, colon));
  const password = colon === -1 ? undefined : safeDecode(creds.slice(colon + 1));
  const hp = hostPort.match(/^(.*?)(?::(\d+))?$/);
  return {
    user,
    password,
    host: hp?.[1] || hostPort,
    port: hp?.[2] ? parseInt(hp[2], 10) : 5432,
    database: db ? safeDecode(db) : 'postgres',
  };
}

const parsedDb = parseDatabaseUrl(env.DATABASE_URL);
const dbHost = parsedDb?.host || '';
const isLocalDb = ['localhost', '127.0.0.1', '::1', ''].includes(dbHost);

// PostgreSQL Connection Pool for transactional integrity & queries
export const pool = new Pool({
  ...(parsedDb ? parsedDb : { connectionString: env.DATABASE_URL }),
  ssl: isLocalDb ? false : {
    rejectUnauthorized: false // Supabase connections require SSL
  },
  max: process.env.VERCEL ? 3 : 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle Postgres client', err);
});

// Startup connectivity check with a human-readable diagnosis
export async function checkDatabaseConnection(): Promise<boolean> {
  if (!env.DATABASE_URL) {
    console.error('❌ DATABASE_URL is empty. Create a .env file in the project root (see .env.example).');
    return false;
  }
  if (!parsedDb) {
    console.error('❌ DATABASE_URL is not a valid postgres URL. Expected: postgresql://USER:PASSWORD@HOST:PORT/DATABASE');
    return false;
  }
  try {
    await pool.query('SELECT 1');
    console.log(`✅ Database connected (${dbHost})`);
    return true;
  } catch (err: any) {
    console.error(`❌ Database connection failed: ${err.code || ''} ${err.message}`);
    if (DIRECT_SUPABASE_HOST.test(dbHost)) {
      console.error(
        '\n👉 DATABASE_URL uses the Supabase DIRECT host (' + dbHost + '), which is IPv6-only.\n' +
        '   Your network cannot reach it. Replace it with the Supabase POOLER string:\n' +
        '   Supabase Dashboard → Connect → "Session pooler" (or Transaction pooler), e.g.\n' +
        '   postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres\n'
      );
    } else if (err.code === 'ENOTFOUND') {
      console.error('👉 Hostname could not be resolved. Check DATABASE_URL and your internet connection.');
    } else if (err.code === '28P01') {
      console.error('👉 Wrong database password in DATABASE_URL (URL-encode special characters like @ # / ).');
    }
    return false;
  }
}

// Helper query function
export async function query<T extends pg.QueryResultRow = any>(text: string, params?: any[]): Promise<pg.QueryResult<T>> {
  const start = Date.now();
  const res = await pool.query<T>(text, params);
  const duration = Date.now() - start;
  if (env.NODE_ENV === 'development') {
    // console.log('executed query', { text: text.slice(0, 80), duration, rows: res.rowCount });
  }
  return res;
}

// Transaction helper
export async function withTransaction<T>(callback: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// Supabase JS Client for Realtime / Storage
// Placeholder values keep the API from crashing at startup when env vars are missing (errors then surface per-request).
export const supabase = createClient(env.SUPABASE_URL || 'https://placeholder.supabase.co', env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_ANON_KEY || 'placeholder-key', {
  auth: { persistSession: false },
  realtime: { transport: WebSocket as any }
});
