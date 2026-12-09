import { GoogleGenAI } from '@google/genai'
import { timingSafeEqual } from 'node:crypto'
import {
  deleteStoredMessage as deleteStoredMessageRecord,
  insertStoredMessage,
  listStoredMessages,
  MessageStoreError,
  type StoredMessage,
} from './messageStore.ts'

export type { StoredMessage }

export interface ContactPayload {
  name?: string
  email?: string
  topic?: string
  message?: string
  website?: string
}

export interface ContactEnvConfig {
  geminiApiKey?: string
  resendApiKey?: string
  resendFromEmail?: string
  web3FormsKey?: string
  toEmail?: string
  adminSecret?: string
  databaseUrl?: string
}

export interface ContactServiceResult {
  status: number
  body: {
    ok?: boolean
    id?: string
    emailed?: boolean
    savedLocally?: boolean
    provider?: StoredMessage['provider']
    error?: string
  }
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MESSAGE_ID_REGEX = /^msg-\d+-[a-z0-9]{4,12}$/

async function classifyInquiry(
  name: string,
  topic: string,
  message: string,
  geminiApiKey?: string
): Promise<string | undefined> {
  const cleanKey = geminiApiKey?.trim()
  if (!cleanKey || cleanKey === 'your_gemini_api_key_here') {
    return undefined
  }

  try {
    const ai = new GoogleGenAI({ apiKey: cleanKey })
    const interaction = await ai.interactions.create({
      model: 'gemini-3.5-flash-lite',
      input: `From: ${name}\nTopic: ${topic}\nMessage: ${message}`,
      system_instruction:
        'Classify this portfolio contact message into one short label under 6 words, e.g. "Internship Opportunity", "Freelance Web Project", or "General Collaboration". Output only the label.',
    })
    return interaction.output_text?.trim().slice(0, 60) || undefined
  } catch {
    return undefined
  }
}

async function sendViaResend(
  entry: StoredMessage,
  config: ContactEnvConfig
): Promise<boolean> {
  if (!config.resendApiKey) return false

  const toEmail = config.toEmail || 'kapilsigdel121@gmail.com'
  const fromEmail =
    config.resendFromEmail || 'Portfolio Contact <onboarding@resend.dev>'
  const tagPrefix = entry.aiTag ? `[${entry.aiTag}] ` : ''

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    signal: AbortSignal.timeout(10_000),
    headers: {
      Authorization: `Bearer ${config.resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      reply_to: entry.email,
      subject: `${tagPrefix}New Portfolio Message from ${entry.name} (${entry.topic})`,
      text: [
        `Name: ${entry.name}`,
        `Email: ${entry.email}`,
        `Topic: ${entry.topic}`,
        entry.aiTag ? `Category: ${entry.aiTag}` : null,
        `Time: ${entry.createdAt}`,
        '',
        'Message:',
        entry.message,
      ]
        .filter(Boolean)
        .join('\n'),
    }),
  })

  return response.ok
}

async function sendViaWeb3Forms(
  entry: StoredMessage,
  config: ContactEnvConfig
): Promise<boolean> {
  if (!config.web3FormsKey) return false

  const response = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    signal: AbortSignal.timeout(10_000),
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      access_key: config.web3FormsKey,
      name: entry.name,
      email: entry.email,
      replyto: entry.email,
      subject: `Portfolio Message: ${entry.topic} — from ${entry.name}`,
      message: `${entry.message}\n\n---\nTopic: ${entry.topic}${entry.aiTag ? `\nAI Tag: ${entry.aiTag}` : ''}`,
    }),
  })

  if (!response.ok) return false
  const data = (await response.json()) as { success?: boolean }
  return Boolean(data.success)
}

export async function handleContactRequest(
  payload: ContactPayload,
  config: ContactEnvConfig
): Promise<ContactServiceResult> {
  if (payload.website && String(payload.website).trim().length > 0) {
    return {
      status: 200,
      body: { ok: true, id: 'ignored', emailed: false, savedLocally: false },
    }
  }

  const name = String(payload.name ?? '').trim()
  const email = String(payload.email ?? '').trim()
  const topic =
    String(payload.topic ?? 'General Inquiry').trim().slice(0, 60) ||
    'General Inquiry'
  const message = String(payload.message ?? '').trim()

  if (name.length < 2 || name.length > 100) {
    return {
      status: 400,
      body: { error: 'Please enter your name (2–100 characters).' },
    }
  }

  if (!EMAIL_REGEX.test(email) || email.length > 150) {
    return {
      status: 400,
      body: { error: 'Please enter a valid email address.' },
    }
  }

  if (message.length < 10 || message.length > 3000) {
    return {
      status: 400,
      body: { error: 'Please write a message between 10 and 3000 characters.' },
    }
  }

  const aiTag = await classifyInquiry(name, topic, message, config.geminiApiKey)

  const entry: StoredMessage = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
    name,
    email,
    topic,
    message,
    ...(aiTag ? { aiTag } : {}),
    emailed: false,
    provider: 'local-only',
  }

  if (config.resendApiKey?.trim()) {
    try {
      if (await sendViaResend(entry, config)) {
        entry.emailed = true
        entry.provider = 'resend'
      }
    } catch (error) {
      console.error('Resend delivery failed:', error)
    }
  } else if (config.web3FormsKey?.trim()) {
    try {
      if (await sendViaWeb3Forms(entry, config)) {
        entry.emailed = true
        entry.provider = 'web3forms'
      }
    } catch (error) {
      console.error('Web3Forms delivery failed:', error)
    }
  }

  const savedLocally = await insertStoredMessage(entry, config.databaseUrl)

  if (!entry.emailed && !savedLocally) {
    return {
      status: 503,
      body: {
        error:
          'Message delivery is currently unavailable on this server. Please use the email address on the left.',
      },
    }
  }

  return {
    status: 200,
    body: {
      ok: true,
      id: entry.id,
      emailed: entry.emailed,
      savedLocally,
      provider: entry.provider,
    },
  }
}

export async function readSavedMessages(
  databaseUrl?: string
): Promise<StoredMessage[]> {
  return listStoredMessages(databaseUrl)
}

export async function deleteSavedMessage(
  id: string,
  databaseUrl?: string
): Promise<boolean> {
  return deleteStoredMessageRecord(id, databaseUrl)
}

export function isValidAdminSecret(
  providedSecret: string | undefined,
  configuredSecret: string | undefined
): boolean {
  const expected = (configuredSecret || '').trim()
  const provided = (providedSecret || '').trim()
  if (!expected || !provided) return false

  const expectedBuf = Buffer.from(expected, 'utf8')
  const providedBuf = Buffer.from(provided, 'utf8')
  if (expectedBuf.length !== providedBuf.length) return false

  return timingSafeEqual(expectedBuf, providedBuf)
}

export async function handleInboxRequest(options: {
  method: string
  path: string
  providedSecret?: string
  configuredSecret?: string
  databaseUrl?: string
}): Promise<{ status: number; body: unknown }> {
  if (!(options.configuredSecret || '').trim()) {
    return {
      status: 403,
      body: {
        error:
          'Owner inbox is locked. Configure the owner passphrase on the server to enable access.',
      },
    }
  }

  if (!isValidAdminSecret(options.providedSecret, options.configuredSecret)) {
    return {
      status: 401,
      body: { error: 'Invalid owner passphrase.' },
    }
  }

  try {
    if (options.method === 'GET') {
      const messages = await readSavedMessages(options.databaseUrl)
      return { status: 200, body: { count: messages.length, messages } }
    }

    if (options.method === 'DELETE') {
      const rawId = decodeURIComponent(
        options.path.replace('/api/messages/', '').trim()
      )
      if (!MESSAGE_ID_REGEX.test(rawId)) {
        return { status: 400, body: { error: 'Invalid message ID format.' } }
      }
      const deleted = await deleteSavedMessage(rawId, options.databaseUrl)
      if (!deleted) {
        return { status: 404, body: { error: 'Message not found.' } }
      }
      return { status: 200, body: { ok: true, id: rawId } }
    }

    return { status: 405, body: { error: 'Method not allowed.' } }
  } catch (error) {
    if (error instanceof MessageStoreError) {
      return {
        status: 503,
        body: {
          error: 'Could not reach the message database. Please try again shortly.',
        },
      }
    }
    return {
      status: 500,
      body: { error: 'Unexpected error reading inbox messages.' },
    }
  }
}
