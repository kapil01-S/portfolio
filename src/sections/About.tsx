import { Download } from 'lucide-react'
import developerPhoto from '../assets/developer-photo.jpg'
import ScrollReveal from '../components/ScrollReveal'
import { PROFILE } from '../data/social'

const About = () => {
  return (
    <ScrollReveal>
      <section
        id="about"
        className="about-section"
        aria-labelledby="about-heading"
      >
        <div className="about-container">
          <div className="about-left">
            <p className="section-label">01 / ABOUT</p>

            <h2 id="about-heading">
              Background &amp;
              <br />
              <span>approach.</span>
            </h2>

            <p className="about-description">
              I&apos;m studying Computer Engineering at Pokhara Engineering
              College (2021 batch), focusing on how frontend interfaces, REST
              APIs, and relational databases fit together in real web
              applications.
            </p>

            <p className="about-description">
              Across team builds like SkillFuel and personal projects like this
              portfolio, I work with React and TypeScript on the client and
              Django REST Framework or Node.js on the server.
            </p>

            <div className="about-cta-row">
              <a
                href="/Kapil-Sigdel-CV.pdf"
                download="Kapil-Sigdel-CV.pdf"
                className="secondary-button"
              >
                <Download size={15} aria-hidden="true" />
                <span>Download CV</span>
              </a>
            </div>
          </div>

          <div className="about-right">
            <div className="about-card">
              <div className="card-top">
                <span className="status-dot" aria-hidden="true"></span>
                <span>DEVELOPER PROFILE</span>
              </div>

              <img
                src={developerPhoto}
                alt={PROFILE.name}
                width={106}
                height={106}
                loading="lazy"
                decoding="async"
                className="developer-profile-photo"
              />

              <h3>{PROFILE.name}</h3>

              <p className="profile-role">{PROFILE.role}</p>

              <div className="profile-divider"></div>

              <div className="profile-info">
                <span>Location</span>
                <strong>{PROFILE.location}</strong>
              </div>
              <div className="profile-info">
                <span>Focus</span>
                <strong>{PROFILE.focus}</strong>
              </div>
              <div className="profile-info">
                <span>Education</span>
                <strong>Pokhara Eng. College · 2021</strong>
              </div>

              <div className="profile-divider"></div>

              <div className="profile-interests">
                <span>INTERESTS</span>

                <div className="interest-tags">
                  <small>Full-Stack Web</small>
                  <small>REST APIs</small>
                  <small>Databases</small>
                  <small>AI Integration</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </ScrollReveal>
  )
}

export default About
