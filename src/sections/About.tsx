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
            <p className="section-label">01 / ABOUT ME</p>

            <h2 id="about-heading">
              More than just
              <br />
              <span>writing code.</span>
            </h2>

            <p className="about-description">
              I&apos;m {PROFILE.name}, a Computer Engineering student (2021
              batch) at Pokhara Engineering College in Pokhara, Nepal. My degree
              gave me a solid base in programming, databases, and software
              systems, and web development is where I enjoy putting that
              foundation to work.
            </p>

            <p className="about-description">
              Working with a student team on SkillFuel meant moving across React
              and TypeScript on the frontend and Django REST Framework on the
              backend, coordinating Git branches, and building real product
              features together.
            </p>

            <div className="about-cta-row">
              <a href="#contact" className="primary-button">
                Let&apos;s Connect ↗
              </a>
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
                <strong>
                  {PROFILE.location} <span aria-hidden="true">🇳🇵</span>
                </strong>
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
                  <small>Development</small>
                  <small>Technology</small>
                  <small>AI Integration</small>
                  <small>Problem Solving</small>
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
