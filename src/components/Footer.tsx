import { NAV_LINKS, PROFILE } from '../data/social'

const CURRENT_YEAR = new Date().getFullYear()

interface FooterProps {
  onOpenInbox: () => void
}

const Footer = ({ onOpenInbox }: FooterProps) => {
  return (
    <footer className="footer-section">
      <div className="footer-container">
        <div className="footer-top">
          <div className="footer-brand">
            <a href="#home" className="footer-logo">
              KS<span>.</span>
            </a>

            <p>
              Building digital experiences through creativity,
              technology and continuous learning.
            </p>

            <div className="footer-availability">
              <span className="footer-status-dot" aria-hidden="true"></span>
              Available for opportunities
            </div>
          </div>

          <div className="footer-navigation">
            <h4>EXPLORE</h4>
            {NAV_LINKS.map((link) => (
              <a key={link.id} href={link.href}>
                {link.name}
              </a>
            ))}
          </div>

          <div className="footer-connect">
            <h4>CONNECT</h4>

            <a href={`mailto:${PROFILE.email}`}>
              Email Me <span aria-hidden="true">↗</span>
            </a>

            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub <span aria-hidden="true">↗</span>
            </a>

            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn <span aria-hidden="true">↗</span>
            </a>

            <a href="/Kapil-Sigdel-CV.pdf" download="Kapil-Sigdel-CV.pdf">
              Download CV <span aria-hidden="true">↓</span>
            </a>
          </div>

          <div className="footer-back">
            <a href="#home" aria-label="Back to top">
              <span aria-hidden="true">↑</span>
            </a>
            <span>BACK TO TOP</span>
          </div>
        </div>

        <div className="footer-divider"></div>

        <div className="footer-bottom">
          <span>© {CURRENT_YEAR} KAPIL SIGDEL</span>
          <span>POKHARA, NEPAL · UTC+5:45</span>
          <div className="footer-bottom-right">
            <span>
              MADE IN NEPAL <span aria-hidden="true">🇳🇵</span>
            </span>
            <button
              type="button"
              className="footer-owner-link"
              onClick={onOpenInbox}
            >
              Owner Inbox
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
