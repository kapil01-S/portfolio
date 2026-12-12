import { Download } from 'lucide-react'

const Hero = () => {
  return (
    <section id="home" className="hero" aria-labelledby="hero-heading">
      <div className="hero-left">
        <div className="availability">
          <span className="status-dot" aria-hidden="true"></span>
          OPEN TO INTERNSHIPS &amp; REMOTE ROLES
        </div>

        <p className="intro-text">KAPIL SIGDEL · POKHARA, NEPAL</p>

        <h1 id="hero-heading">
          Full-stack web
          <br />
          development<span className="purple-dot">.</span>
          <br />
          <span className="outline-text">React &amp; Django.</span>
        </h1>

        <p className="hero-description">
          Computer Engineering student at Pokhara Engineering College building
          React and TypeScript interfaces backed by Django REST Framework and
          Node.js.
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
        </div>
      </div>
    </section>
  )
}

export default Hero
