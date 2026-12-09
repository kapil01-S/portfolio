import { Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'
import ScrollReveal from '../components/ScrollReveal'
import { PROFILE } from '../data/social'
import { apiUrl } from '../utils/api'

const TOPICS = [
  'Project Collaboration',
  'Internship / Job',
  'Freelance Inquiry',
  'General Hello',
]

const Contact = () => {
  const [canCallDirectly, setCanCallDirectly] = useState(false)
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null)
  const [topic, setTopic] = useState(TOPICS[0])
  const [submitting, setSubmitting] = useState(false)
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error'
    text: string
    mailtoHref?: string
  } | null>(null)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px) and (pointer: coarse)')
    const updateCallAvailability = () => setCanCallDirectly(mediaQuery.matches)

    updateCallAvailability()
    mediaQuery.addEventListener('change', updateCallAvailability)

    return () => {
      mediaQuery.removeEventListener('change', updateCallAvailability)
    }
  }, [])

  const handleCopy = async (value: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedField(field)
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev))
      }, 2000)
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (submitting) return

    const form = e.currentTarget
    const data = new FormData(form)
    const name = String(data.get('name') || '').trim()
    const email = String(data.get('email') || '').trim()
    const message = String(data.get('message') || '').trim()
    const website = String(data.get('website') || '')

    setSubmitting(true)
    setStatusMessage(null)

    try {
      const response = await fetch(apiUrl('/api/contact'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, topic, message, website }),
      })

      const rawText = await response.text()
      let result: {
        ok?: boolean
        emailed?: boolean
        savedLocally?: boolean
        error?: string
      } = {}

      if (rawText) {
        try {
          result = JSON.parse(rawText) as typeof result
        } catch {
          result = {}
        }
      }

      if (!response.ok || !result.ok) {
        const reason =
          result.error ||
          (response.status === 404
            ? 'Contact API endpoint is not running (restart `npm run dev` or `npm run server`).'
            : 'Could not reach the contact backend.')
        throw new Error(reason)
      }

      form.reset()
      setStatusMessage({
        type: 'success',
        text: result.emailed
          ? `Thanks, ${name}! Your message has been sent to Kapil's inbox (${PROFILE.email}).`
          : `Thanks, ${name}! Your message was saved to Kapil's portfolio inbox.`,
      })
    } catch (error) {
      const subject = encodeURIComponent(`[${topic}] Portfolio Contact from ${name}`)
      const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\nMessage:\n${message}`
      )
      const fallbackMsg =
        error instanceof Error ? error.message : 'Unable to reach the contact server.'
      setStatusMessage({
        type: 'error',
        text: `${fallbackMsg} You can send directly via your email app or write to ${PROFILE.email}.`,
        mailtoHref: `mailto:${PROFILE.email}?subject=${subject}&body=${body}`,
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <ScrollReveal>
      <section
        id="contact"
        className="contact-section"
        aria-labelledby="contact-heading"
      >
        <div className="contact-container">
          <div className="contact-heading">
            <p className="section-label">05 / GET IN TOUCH</p>

            <h2 id="contact-heading">
              Have a project
              <br />
              in <span>mind?</span>
            </h2>

            <p>
              I&apos;m always interested in discussing new projects,
              creative ideas and opportunities to be part of
              something meaningful.
            </p>
          </div>

          <div className="contact-grid">
            <div className="contact-info">
              <h3>Let&apos;s talk.</h3>

              <p>
                Whether you have a project, a question, or just
                want to say hello, my inbox is always open.
              </p>

              <div className="contact-link-row">
                <a href={`mailto:${PROFILE.email}`} className="contact-link">
                  <span className="contact-icon" aria-hidden="true">
                    ✉
                  </span>

                  <div>
                    <small>EMAIL ME AT</small>
                    <strong>{PROFILE.email}</strong>
                  </div>
                </a>

                <button
                  type="button"
                  className="copy-chip-btn"
                  onClick={() => handleCopy(PROFILE.email, 'email')}
                  aria-label="Copy email address"
                >
                  {copiedField === 'email' ? (
                    <>
                      <Check size={14} />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="contact-link">
                <span className="contact-icon" aria-hidden="true">
                  📍
                </span>

                <div>
                  <small>BASED IN</small>
                  <strong>
                    {PROFILE.location} <span aria-hidden="true">🇳🇵</span>
                  </strong>
                </div>
              </div>

              <div className="contact-link-row">
                <div className="contact-link">
                  <span className="contact-icon" aria-hidden="true">
                    📞
                  </span>

                  <div>
                    <small>CALL ME</small>

                    {canCallDirectly ? (
                      <a href={`tel:${PROFILE.phoneHref}`} className="phone-number">
                        {PROFILE.phone}
                      </a>
                    ) : (
                      <span className="phone-number">{PROFILE.phone}</span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  className="copy-chip-btn"
                  onClick={() => handleCopy(PROFILE.phone, 'phone')}
                  aria-label="Copy phone number"
                >
                  {copiedField === 'phone' ? (
                    <>
                      <Check size={14} />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="social-links">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub ↗
                </a>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn ↗
                </a>
              </div>
            </div>

            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="form-heading">
                <h3>Send me a message</h3>
              </div>

              {/* Hidden honeypot field against automated spam */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                className="honeypot-field"
                aria-hidden="true"
              />

              <div className="input-group">
                <label>Topic</label>
                <div className="topic-chips">
                  {TOPICS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={`topic-chip ${topic === item ? 'active' : ''}`}
                      onClick={() => setTopic(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="contact-name">Your Name</label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  minLength={2}
                  maxLength={100}
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="contact-email">Your Email</label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="contact-message">Your Message</label>
                <textarea
                  id="contact-message"
                  name="message"
                  placeholder="Tell me about your idea, role, or timeline..."
                  rows={5}
                  minLength={10}
                  maxLength={3000}
                  required
                />
              </div>

              <button
                type="submit"
                className="send-button"
                disabled={submitting}
                aria-busy={submitting}
              >
                {submitting ? 'Sending...' : 'Send Message'}
                <span aria-hidden="true">↗</span>
              </button>

              {statusMessage && (
                <div
                  className={`form-status-note ${
                    statusMessage.type === 'error' ? 'error' : 'success'
                  }`}
                  role={statusMessage.type === 'error' ? 'alert' : 'status'}
                >
                  <p>{statusMessage.text}</p>
                  {statusMessage.mailtoHref && (
                    <a
                      href={statusMessage.mailtoHref}
                      className="mailto-fallback-btn"
                    >
                      Open in Email App ↗
                    </a>
                  )}
                </div>
              )}
            </form>
          </div>
        </div>
      </section>
    </ScrollReveal>
  )
}

export default Contact
