import { Download, Sparkles } from 'lucide-react'

interface HeroProps {
  onOpenAssistant: (initialPrompt?: string) => void
}

const Hero = ({ onOpenAssistant }: HeroProps) => {
  return (
    <section id="home" className="hero" aria-labelledby="hero-heading">
      <div className="hero-left">
        <div className="availability">
          <span className="status-dot" aria-hidden="true"></span>
          AVAILABLE FOR OPPORTUNITIES
        </div>

        <p className="intro-text">HELLO, I&apos;M KAPIL SIGDEL</p>

        <h1 id="hero-heading">
          Building digital
          <br />
          experiences<span className="purple-dot">.</span>
          <br />
          <span className="outline-text">Creating impact.</span>
        </h1>

        <p className="hero-description">
          Computer Engineering student at Pokhara Engineering College building
          responsive React &amp; TypeScript interfaces and Python / Django REST
          Framework backends—open to internships, remote roles, and freelance
          projects.
        </p>

        <div className="hero-buttons">
          <a href="#projects" className="primary-button">
            Explore My Work ↗
          </a>

          <a
            href="/Kapil-Sigdel-CV.pdf"
            download="Kapil-Sigdel-CV.pdf"
            className="secondary-button"
          >
            <Download size={15} aria-hidden="true" />
            <span>Download CV</span>
          </a>

          <a href="#contact" className="secondary-button">
            Get In Touch
          </a>

          <button
            type="button"
            className="assistant-trigger-btn"
            onClick={() =>
              onOpenAssistant(
                'Summarize Kapil Sigdel’s skills and featured projects.'
              )
            }
          >
            <Sparkles size={14} aria-hidden="true" />
            <span>Ask AI</span>
          </button>
        </div>
      </div>
    </section>
  )
}

export default Hero
