import { Send, Sparkles, X } from 'lucide-react'
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import {
  ASSISTANT_STARTER_PROMPTS,
  buildPreviewReply,
} from '../data/assistantContext'
import type { AssistantMessage } from '../types'
import { apiUrl } from '../utils/api'

export interface GeminiAssistantHandle {
  ask: (prompt: string) => void
}

interface GeminiAssistantProps {
  isOpen: boolean
  onClose: () => void
}

const INITIAL_MESSAGE: AssistantMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hi! I'm Kapil's portfolio assistant. Ask me about his React & Django stack, the SkillFuel project, or how to get in touch.",
}

const GeminiAssistant = forwardRef<GeminiAssistantHandle, GeminiAssistantProps>(
  ({ isOpen, onClose }, ref) => {
    const [messages, setMessages] = useState<AssistantMessage[]>([
      INITIAL_MESSAGE,
    ])
    const [input, setInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [mode, setMode] = useState<'gemini' | 'preview' | null>(null)
    const interactionIdRef = useRef<string | undefined>(undefined)
    const isLoadingRef = useRef(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const drawerRef = useRef<HTMLElement>(null)
    const previousFocusRef = useRef<HTMLElement | null>(null)

    useEffect(() => {
      if (!isOpen) {
        previousFocusRef.current?.focus()
        return
      }

      previousFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null

      const focusTimer = window.setTimeout(() => {
        inputRef.current?.focus()
      }, 20)

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose()
        }
      }
      window.addEventListener('keydown', handleKeyDown)

      return () => {
        window.clearTimeout(focusTimer)
        window.removeEventListener('keydown', handleKeyDown)
      }
    }, [isOpen, onClose])

    useEffect(() => {
      if (!isOpen) return
      const drawer = drawerRef.current
      const vv = window.visualViewport
      if (!drawer || !vv) return

      const updateViewportBounds = () => {
        const isSmallScreen = window.matchMedia('(max-width: 520px)').matches
        if (!isSmallScreen || vv.height >= window.innerHeight - 2) {
          drawer.style.removeProperty('--assistant-vv-height')
          drawer.style.removeProperty('--assistant-vv-bottom')
          return
        }

        const keyboardOffset = Math.max(
          0,
          Math.round(window.innerHeight - (vv.height + vv.offsetTop))
        )
        drawer.style.setProperty('--assistant-vv-height', `${Math.round(vv.height)}px`)
        drawer.style.setProperty('--assistant-vv-bottom', `${keyboardOffset + 12}px`)
      }

      updateViewportBounds()
      vv.addEventListener('resize', updateViewportBounds)
      vv.addEventListener('scroll', updateViewportBounds)

      return () => {
        vv.removeEventListener('resize', updateViewportBounds)
        vv.removeEventListener('scroll', updateViewportBounds)
        drawer.style.removeProperty('--assistant-vv-height')
        drawer.style.removeProperty('--assistant-vv-bottom')
      }
    }, [isOpen])

    useEffect(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages, isLoading])

    const sendMessage = useCallback(async (rawPrompt: string) => {
      const trimmed = rawPrompt.trim()
      if (!trimmed || isLoadingRef.current) return

      isLoadingRef.current = true
      setIsLoading(true)
      setInput('')

      const userMsg: AssistantMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: trimmed,
      }
      setMessages((prev) => [...prev, userMsg])

      try {
        const response = await fetch(apiUrl('/api/assistant'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: trimmed,
            previousInteractionId: interactionIdRef.current,
          }),
        })

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }

        const data = (await response.json()) as {
          reply?: string
          interactionId?: string
          mode?: 'gemini' | 'preview'
        }

        const replyMode = data.mode === 'gemini' ? 'gemini' : 'preview'
        setMode(replyMode)
        if (data.interactionId) {
          interactionIdRef.current = data.interactionId
        }

        setMessages((prev) => [
          ...prev,
          {
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            content: data.reply || buildPreviewReply(trimmed),
            mode: replyMode,
          },
        ])
      } catch {
        setMode('preview')
        setMessages((prev) => [
          ...prev,
          {
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            content: buildPreviewReply(trimmed),
            mode: 'preview',
          },
        ])
      } finally {
        isLoadingRef.current = false
        setIsLoading(false)
      }
    }, [])

    useImperativeHandle(
      ref,
      () => ({
        ask: (prompt: string) => {
          void sendMessage(prompt)
        },
      }),
      [sendMessage]
    )

    if (!isOpen) return null

    return (
      <aside
        ref={drawerRef}
        className="assistant-drawer"
        role="dialog"
        aria-label="Ask Kapil AI Assistant"
      >
        <div className="assistant-header">
          <div className="assistant-title-group">
            <span className="assistant-badge-icon">
              <Sparkles size={16} />
            </span>
            <div>
              <h3>Ask Kapil AI</h3>
              <span className="assistant-mode-pill">
                {mode === 'gemini'
                  ? 'Powered by Gemini 4 Hydrogen'
                  : 'Portfolio Assistant · Preview Mode'}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="assistant-close-btn"
            onClick={onClose}
            aria-label="Close assistant"
          >
            <X size={18} />
          </button>
        </div>

        <div className="assistant-messages">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`assistant-bubble ${msg.role === 'user' ? 'user-bubble' : 'bot-bubble'}`}
            >
              <p>{msg.content}</p>
            </div>
          ))}

          {isLoading && (
            <div className="assistant-bubble bot-bubble typing-bubble">
              <span></span>
              <span></span>
              <span></span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div
          className="assistant-starters"
          role="region"
          aria-label="Suggested questions"
        >
          {ASSISTANT_STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              className="starter-chip"
              disabled={isLoading}
              onClick={() => void sendMessage(prompt)}
            >
              {prompt}
            </button>
          ))}
        </div>

        <form
          className="assistant-input-row"
          onSubmit={(e) => {
            e.preventDefault()
            void sendMessage(input)
          }}
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about skills, SkillFuel, or availability..."
            aria-label="Ask Kapil AI a question"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            aria-label="Send message"
          >
            <Send size={16} />
          </button>
        </form>
      </aside>
    )
  }
)

GeminiAssistant.displayName = 'GeminiAssistant'

export default GeminiAssistant
