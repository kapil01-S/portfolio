import { ExternalLink, Sparkles, X } from 'lucide-react'
import { useRef } from 'react'
import type { ProjectItem } from '../types'
import { useModalFocusTrap } from '../utils/useModalFocusTrap'

interface ProjectModalProps {
  project: ProjectItem | null
  onClose: () => void
  onAskAboutProject: (prompt: string) => void
}

const ProjectModal = ({
  project,
  onClose,
  onAskAboutProject,
}: ProjectModalProps) => {
  const panelRef = useRef<HTMLDivElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)

  useModalFocusTrap(Boolean(project), panelRef, onClose, closeBtnRef)

  if (!project) return null

  return (
    <div
      className="case-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div ref={panelRef} className="case-modal-panel">
        <div className="case-modal-header">
          <div>
            <div className="case-modal-meta">
              <span className="featured-label">{project.number} // CASE STUDY</span>
              <span className="team-label">{project.ownershipType}</span>
            </div>
            <h2 id="case-modal-title">{project.title}</h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className="assistant-close-btn"
            onClick={onClose}
            aria-label="Close case study"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="case-modal-body">
          {project.screenshot && (
            <div className="case-modal-screenshot">
              <img
                src={project.screenshot}
                alt={project.screenshotAlt || `${project.title} screenshot`}
                loading="lazy"
                decoding="async"
              />
            </div>
          )}

          <section className="case-block">
            <h3>Objective</h3>
            <p>{project.caseStudy.objective}</p>
            <p className="case-ownership-note">{project.caseStudy.ownershipNote}</p>
          </section>

          <section className="case-block">
            <h3>Architecture</h3>
            <ul>
              {project.caseStudy.architecture.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="case-block">
            <h3>Contributions</h3>
            <ul>
              {project.caseStudy.contributions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="case-block">
            <h3>Challenges &amp; Solutions</h3>
            <ul>
              {project.caseStudy.challenges.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="case-block">
            <h3>Outcomes &amp; Learnings</h3>
            <ul>
              {project.caseStudy.outcomes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="case-block">
            <h3>Technology Stack</h3>
            <div className="project-tech">
              {project.tech.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </section>
        </div>

        <div className="case-modal-footer">
          <div className="case-modal-links">
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="project-github-btn"
            >
              <span>{project.repoLabel}</span>
              <span aria-hidden="true">↗</span>
            </a>

            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="project-details-toggle"
              >
                <ExternalLink size={14} aria-hidden="true" />
                <span>{project.liveLabel || 'Live Site'}</span>
              </a>
            )}
          </div>

          <button
            type="button"
            className="project-ai-btn"
            onClick={() => {
              onClose()
              onAskAboutProject(
                `Explain the architecture, ownership, and key challenges of Kapil's ${project.title} project.`
              )
            }}
          >
            <Sparkles size={14} aria-hidden="true" />
            <span>Ask AI About This</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default ProjectModal
