import { Sparkles } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import './App.css'
import Footer from './components/Footer'
import GeminiAssistant, {
  type GeminiAssistantHandle,
} from './components/GeminiAssistant'
import Navbar from './components/Navbar'
import OwnerInbox from './components/OwnerInbox'
import ParticleBackground from './components/ParticleBackground'
import ScrollProgress from './components/ScrollProgress'
import About from './sections/About'
import Contact from './sections/Contact'
import Hero from './sections/Hero'
import Journey from './sections/Journey'
import Projects from './sections/Projects'
import Skills from './sections/Skills'

function isInboxRoute(): boolean {
  return (
    window.location.hash === '#inbox' ||
    window.location.pathname === '/inbox'
  )
}

function App() {
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [inboxOpen, setInboxOpen] = useState(isInboxRoute)
  const assistantRef = useRef<GeminiAssistantHandle>(null)

  useEffect(() => {
    const syncRoute = () => {
      setInboxOpen(isInboxRoute())
    }
    window.addEventListener('hashchange', syncRoute)
    window.addEventListener('popstate', syncRoute)
    return () => {
      window.removeEventListener('hashchange', syncRoute)
      window.removeEventListener('popstate', syncRoute)
    }
  }, [])

  const openAssistantWithPrompt = (prompt?: string) => {
    setAssistantOpen(true)
    if (prompt) {
      assistantRef.current?.ask(prompt)
    }
  }

  const openInbox = () => {
    window.location.hash = '#inbox'
    setInboxOpen(true)
  }

  const closeInbox = () => {
    if (window.location.hash === '#inbox') {
      history.replaceState(null, '', window.location.pathname || '/')
    }
    setInboxOpen(false)
  }

  return (
    <div className="portfolio">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <ScrollProgress />
      <ParticleBackground />
      <Navbar onOpenAssistant={() => openAssistantWithPrompt()} />

      <main id="main-content" tabIndex={-1}>
        <Hero onOpenAssistant={openAssistantWithPrompt} />
        <About />
        <Skills />
        <Projects onAskAboutProject={openAssistantWithPrompt} />
        <Journey />
        <Contact />
      </main>

      <Footer onOpenInbox={openInbox} />

      {!assistantOpen && (
        <button
          type="button"
          className="assistant-fab"
          onClick={() => openAssistantWithPrompt()}
          aria-label="Open Kapil AI Assistant"
        >
          <Sparkles size={18} />
          <span>Ask Kapil AI</span>
        </button>
      )}

      <GeminiAssistant
        ref={assistantRef}
        isOpen={assistantOpen}
        onClose={() => setAssistantOpen(false)}
      />

      <OwnerInbox isOpen={inboxOpen} onClose={closeInbox} />
    </div>
  )
}

export default App
