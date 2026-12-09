import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import pg, { type Pool as PgPool, type PoolConfig, type QueryResultRow } from 'pg'

const { Pool } = pg

export interface StoredMessage {
  id: string
  createdAt: string
  name: string
  email: string
  topic: string
  message: string
  aiTag?: string
  emailed: boolean
  provider: 'resend' | 'web3forms' | 'local-only'
}

export class MessageStoreError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'MessageStoreError'
  }
}

interface MessageRow extends QueryResultRow {
  id: string
  created_at: Date | string
  name: string
  email: string
  topic: string
  message: string
  ai_tag: string | null
  emailed: boolean
  provider: string
}

interface PoolEntry {
  pool: PgPool
  schemaReady: Promise<void> | null
}

const MESSAGES_FILE = resolve(process.cwd(), 'server', 'data', 'messages.json')

const pools = new Map<string, PoolEntry>()
let fileWriteQueue: Promise<void> = Promise.resolve()

function withFileLock<T>(task: () => Promise<T>): Promise<T> {
  const next = fileWriteQueue.then(task, task)
  fileWriteQueue = next.then(
    () => undefined,
    () => undefined
  )
  return next
}

function normalizeDatabaseUrl(databaseUrl?: string): string {
  return (databaseUrl || '').trim()
}

function sanitizeDbErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) return 'Unknown database error'
  return error.message.replace(/postgres(?:ql)?:\/\/\S+/gi, '[redacted-db-url]')
}

function resolveSslConfig(databaseUrl: string): PoolConfig['ssl'] {
  try {
    const parsed = new URL(databaseUrl)
    const sslMode = parsed.searchParams.get('sslmode')?.toLowerCase()
    if (sslMode === 'disable') return false
    const isLocalHost =
      parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1'
    if (isLocalHost && sslMode !== 'require' && sslMode !== 'verify-full') {
      return false
    }
    return { rejectUnauthorized: true }
  } catch {
    return { rejectUnauthorized: true }
  }
}

function getOrCreatePoolEntry(databaseUrl: string): PoolEntry {
  const existing = pools.get(databaseUrl)
  if (existing) return existing

  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: resolveSslConfig(databaseUrl),
    max: 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  })

  pool.on('error', (err) => {
    console.error('PostgreSQL pool error:', sanitizeDbErrorMessage(err))
  })

  const entry: PoolEntry = { pool, schemaReady: null }
  pools.set(databaseUrl, entry)
  return entry
}

async function ensureSchema(entry: PoolEntry): Promise<void> {
  if (!entry.schemaReady) {
    entry.schemaReady = entry.pool
      .query(
        `CREATE TABLE IF NOT EXISTS messages (
          id TEXT PRIMARY KEY,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          topic TEXT NOT NULL,
          message TEXT NOT NULL,
          ai_tag TEXT,
          emailed BOOLEAN NOT NULL DEFAULT FALSE,
          provider TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_messages_created_at
          ON messages (created_at DESC);`
      )
      .then(() => undefined)
      .catch((error: unknown) => {
        entry.schemaReady = null
        throw error
      })
  }

  await entry.schemaReady
}

function normalizeProvider(value: string): StoredMessage['provider'] {
  if (value === 'resend' || value === 'web3forms') return value
  return 'local-only'
}

function mapRowToStoredMessage(row: MessageRow): StoredMessage {
  const createdAt =
    row.created_at instanceof Date
      ? row.created_at.toISOString()
      : new Date(String(row.created_at)).toISOString()

  return {
    id: row.id,
    createdAt,
    name: row.name,
    email: row.email,
    topic: row.topic,
    message: row.message,
    ...(row.ai_tag ? { aiTag: row.ai_tag } : {}),
    emailed: Boolean(row.emailed),
    provider: normalizeProvider(row.provider),
  }
}

async function readMessagesFromFile(): Promise<StoredMessage[]> {
  try {
    const raw = await readFile(MESSAGES_FILE, 'utf8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as StoredMessage[]) : []
  } catch {
    return []
  }
}

async function insertMessageInFile(entry: StoredMessage): Promise<boolean> {
  return withFileLock(async () => {
    try {
      await mkdir(dirname(MESSAGES_FILE), { recursive: true })
      const existing = await readMessagesFromFile()
      existing.unshift(entry)
      await writeFile(MESSAGES_FILE, JSON.stringify(existing, null, 2), 'utf8')
      return true
    } catch {
      return false
    }
  })
}

async function deleteMessageFromFile(id: string): Promise<boolean> {
  return withFileLock(async () => {
    const existing = await readMessagesFromFile()
    const filtered = existing.filter((msg) => msg.id !== id)
    if (filtered.length === existing.length) return false

    await mkdir(dirname(MESSAGES_FILE), { recursive: true })
    await writeFile(MESSAGES_FILE, JSON.stringify(filtered, null, 2), 'utf8')
    return true
  })
}

/**
 * Persists a validated visitor message to PostgreSQL when `databaseUrl` is set,
 * or falls back to local JSON storage for development when `DATABASE_URL` is absent.
 */
export async function insertStoredMessage(
  entry: StoredMessage,
  databaseUrl?: string
): Promise<boolean> {
  const cleanUrl = normalizeDatabaseUrl(databaseUrl)
  if (!cleanUrl) {
    return insertMessageInFile(entry)
  }

  try {
    const poolEntry = getOrCreatePoolEntry(cleanUrl)
    await ensureSchema(poolEntry)
    await poolEntry.pool.query(
      `INSERT INTO messages (
        id,
        created_at,
        name,
        email,
        topic,
        message,
        ai_tag,
        emailed,
        provider
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        entry.id,
        entry.createdAt,
        entry.name,
        entry.email,
        entry.topic,
        entry.message,
        entry.aiTag ?? null,
        entry.emailed,
        entry.provider,
      ]
    )
    return true
  } catch (error) {
    console.error('Failed to store contact message in PostgreSQL:', sanitizeDbErrorMessage(error))
    return false
  }
}

/**
 * Lists stored messages newest-first from PostgreSQL when configured,
 * or from the local JSON fallback file when `DATABASE_URL` is absent.
 */
export async function listStoredMessages(
  databaseUrl?: string
): Promise<StoredMessage[]> {
  const cleanUrl = normalizeDatabaseUrl(databaseUrl)
  if (!cleanUrl) {
    return readMessagesFromFile()
  }

  try {
    const poolEntry = getOrCreatePoolEntry(cleanUrl)
    await ensureSchema(poolEntry)
    const result = await poolEntry.pool.query<MessageRow>(
      `SELECT id, created_at, name, email, topic, message, ai_tag, emailed, provider
       FROM messages
       ORDER BY created_at DESC`
    )
    return result.rows.map(mapRowToStoredMessage)
  } catch (error) {
    console.error('Failed to read inbox messages from PostgreSQL:', sanitizeDbErrorMessage(error))
    throw new MessageStoreError('Unable to reach the message database.')
  }
}

/**
 * Deletes a message by ID from PostgreSQL when configured,
 * or from the local JSON fallback file when `DATABASE_URL` is absent.
 */
export async function deleteStoredMessage(
  id: string,
  databaseUrl?: string
): Promise<boolean> {
  const cleanUrl = normalizeDatabaseUrl(databaseUrl)
  if (!cleanUrl) {
    return deleteMessageFromFile(id)
  }

  try {
    const poolEntry = getOrCreatePoolEntry(cleanUrl)
    await ensureSchema(poolEntry)
    const result = await poolEntry.pool.query(
      'DELETE FROM messages WHERE id = $1',
      [id]
    )
    return (result.rowCount ?? 0) > 0
  } catch (error) {
    console.error('Failed to delete message from PostgreSQL:', sanitizeDbErrorMessage(error))
    throw new MessageStoreError('Unable to reach the message database.')
  }
}

/**
 * Drains and closes all active PostgreSQL connection pools during shutdown.
 */
export async function closeMessageStores(): Promise<void> {
  const activeEntries = Array.from(pools.values())
  pools.clear()
  await Promise.allSettled(activeEntries.map((entry) => entry.pool.end()))
}
