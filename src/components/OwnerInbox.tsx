import {
  Check,
  Copy,
  Lock,
  Mail,
  RefreshCw,
  Trash2,
  Unlock,
  X,
} from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { apiUrl } from '../utils/api'
import { useModalFocusTrap } from '../utils/useModalFocusTrap'

interface InboxMessage {
  id: string
  createdAt: string
  name: string
  email: string
  topic: string
  message: string
  aiTag?: string
  emailed: boolean
  provider: string
}

interface OwnerInboxProps {
  isOpen: boolean
  onClose: () => void
}

const OwnerInbox = ({ isOpen, onClose }: OwnerInboxProps) => {
  const [passphrase, setPassphrase] = useState('')
  const [unlockedSecret, setUnlockedSecret] = useState<string | null>(null)
  const [messages, setMessages] = useState<InboxMessage[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useModalFocusTrap(isOpen, panelRef, onClose)

  const fetchMessages = useCallback(async (secret: string) => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(apiUrl('/api/messages'), {
        headers: { 'x-admin-secret': secret },
      })
      const raw = await response.text()
      const data = (raw ? JSON.parse(raw) : {}) as {
        messages?: InboxMessage[]
        error?: string
      }

      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`)
      }

      setUnlockedSecret(secret)
      setMessages(Array.isArray(data.messages) ? data.messages : [])
    } catch (err) {
      setUnlockedSecret(null)
      setError(
        err instanceof Error
          ? err.message
          : 'Could not unlock inbox. Check your owner passphrase.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  const handleDelete = async (id: string) => {
    if (!unlockedSecret) return
    setError(null)
    try {
      const response = await fetch(
        apiUrl(`/api/messages/${encodeURIComponent(id)}`),
        {
          method: 'DELETE',
          headers: { 'x-admin-secret': unlockedSecret },
        }
      )
      if (!response.ok) {
        const raw = await response.text()
        let message = `Could not delete message (HTTP ${response.status}).`
        if (raw) {
          try {
            const parsed = JSON.parse(raw) as { error?: string }
            if (parsed.error) message = parsed.error
          } catch {
            // Keep default HTTP status message.
          }
        }
        setError(message)
        return
      }
      setMessages((prev) => prev.filter((msg) => msg.id !== id))
    } catch {
      setError('Could not delete message due to a network error.')
    }
  }

  const handleCopyEmail = async (id: string, email: string) => {
    try {
      await navigator.clipboard.writeText(email)
      setCopiedId(id)
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev))
      }, 1800)
    } catch {
      // Clipboard may be restricted.
    }
  }

  const handleLock = () => {
    setUnlockedSecret(null)
    setPassphrase('')
    setMessages([])
    setError(null)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div
      className="inbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Owner Private Inbox"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div ref={panelRef} className="inbox-panel">
        <div className="inbox-header">
          <div className="inbox-title-group">
            <span className="inbox-lock-badge" aria-hidden="true">
              {unlockedSecret ? <Unlock size={16} /> : <Lock size={16} />}
            </span>
            <div className="inbox-title-text">
              <h2>Owner Inbox</h2>
              <p>
                {unlockedSecret
                  ? `${messages.length} saved message${messages.length === 1 ? '' : 's'} — private to Kapil`
                  : 'Private message portal protected by owner passphrase'}
              </p>
            </div>
          </div>

          <div className="inbox-header-actions">
            {unlockedSecret && (
              <>
                <button
                  type="button"
                  className="inbox-icon-btn"
                  onClick={() => void fetchMessages(unlockedSecret)}
                  disabled={loading}
                  aria-label="Refresh messages"
                >
                  <RefreshCw size={15} />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  className="inbox-icon-btn"
                  onClick={handleLock}
                >
                  <Lock size={15} />
                  <span>Lock</span>
                </button>
              </>
            )}

            <button
              type="button"
              className="assistant-close-btn"
              onClick={onClose}
              aria-label="Close owner inbox"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {!unlockedSecret ? (
          <form
            className="inbox-login-form"
            onSubmit={(e) => {
              e.preventDefault()
              void fetchMessages(passphrase)
            }}
          >
            <label htmlFor="owner-passphrase">Owner Passphrase</label>
            <p className="inbox-hint">
              Enter your owner passphrase to read visitor inquiries.
            </p>
            <div className="inbox-login-row">
              <input
                id="owner-passphrase"
                type="password"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder="Enter owner passphrase..."
                required
                autoFocus
              />
              <button type="submit" disabled={loading || !passphrase.trim()}>
                {loading ? 'Checking...' : 'Unlock Inbox'}
              </button>
            </div>
            {error && <p className="inbox-error">{error}</p>}
          </form>
        ) : (
          <div className="inbox-body">
            {error && <p className="inbox-error">{error}</p>}
            {messages.length === 0 ? (
              <div className="inbox-empty">
                <Mail size={28} />
                <h3>No messages yet</h3>
                <p>
                  Visitor submissions from your Contact form will appear here.
                </p>
              </div>
            ) : (
              <div className="inbox-list">
                {messages.map((msg) => {
                  const formattedDate = new Date(msg.createdAt).toLocaleString()
                  const replyHref = `mailto:${msg.email}?subject=${encodeURIComponent(
                    `Re: ${msg.topic} — Kapil Sigdel`
                  )}`

                  return (
                    <article key={msg.id} className="inbox-card">
                      <div className="inbox-card-top">
                        <div>
                          <h3>{msg.name}</h3>
                          <span className="inbox-sender-email">{msg.email}</span>
                        </div>
                        <div className="inbox-badges">
                          <span className="inbox-topic-pill">{msg.topic}</span>
                          {msg.aiTag && (
                            <span className="inbox-ai-pill">{msg.aiTag}</span>
                          )}
                          <span className="inbox-status-pill">
                            {msg.emailed ? 'Emailed + Saved' : 'Saved Locally'}
                          </span>
                        </div>
                      </div>

                      <p className="inbox-message-text">{msg.message}</p>

                      <div className="inbox-card-footer">
                        <time dateTime={msg.createdAt}>{formattedDate}</time>

                        <div className="inbox-card-actions">
                          <button
                            type="button"
                            className="inbox-action-btn"
                            onClick={() => void handleCopyEmail(msg.id, msg.email)}
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check size={13} />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy size={13} />
                                <span>Copy Email</span>
                              </>
                            )}
                          </button>

                          <a
                            href={replyHref}
                            className="inbox-reply-btn"
                          >
                            Reply via Email ↗
                          </a>

                          <button
                            type="button"
                            className="inbox-delete-btn"
                            onClick={() => void handleDelete(msg.id)}
                            aria-label={`Delete message from ${msg.name}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default OwnerInbox
