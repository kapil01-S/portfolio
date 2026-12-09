import { BookOpen, ExternalLink, Sparkles } from 'lucide-react'
import { useState } from 'react'
import ProjectModal from '../components/ProjectModal'
import ScrollReveal from '../components/ScrollReveal'
import { PROJECTS } from '../data/projects'
import type { ProjectItem } from '../types'

interface ProjectsProps {
  onAskAboutProject: (prompt: string) => void
}

type OwnershipFilter = 'all' | 'individual' | 'group'

const Projects = ({ onAskAboutProject }: ProjectsProps) => {
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null)
  const [filter, setFilter] = useState<OwnershipFilter>('all')

  const filteredProjects =
    filter === 'all'
      ? PROJECTS
      : PROJECTS.filter((p) => p.ownershipCategory === filter)

  const individualCount = PROJECTS.filter(
    (p) => p.ownershipCategory === 'individual'
  ).length
  const groupCount = PROJECTS.filter(
    (p) => p.ownershipCategory === 'group'
  ).length

  return (
    <ScrollReveal>
      <section
        id="projects"
        className="projects-section"
        aria-labelledby="projects-heading"
      >
        <div className="projects-container">
          <div className="projects-header-row">
            <div className="projects-heading">
              <p className="section-label">03 / SELECTED WORK</p>

              <h2 id="projects-heading">
                Things I&apos;ve <span>built.</span>
              </h2>

              <p>
                A collection of projects, experiments and ideas
                brought to life through code.
              </p>
            </div>

            <div
              className="project-filter-group"
              role="group"
              aria-label="Filter projects by ownership"
            >
              {(
                [
                  ['all', `All (${PROJECTS.length})`],
                  ['group', `Group (${groupCount})`],
                  ['individual', `Individual (${individualCount})`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={filter === key}
                  className={`project-filter-btn ${
                    filter === key ? 'active' : ''
                  }`}
                  onClick={() => setFilter(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="projects-stack">
            {filteredProjects.map((project) => {
              const headlineWords =
                project.id === 'skillfuel'
                  ? ['Learn.', 'Teach.', 'Grow.']
                  : ['Design.', 'Build.', 'Ship.']

              return (
                <article key={project.id} className="featured-project">
                  <div className="project-visual">
                    <div className="project-window">
                      <div className="window-header">
                        <div className="window-controls" aria-hidden="true">
                          <span></span>
                          <span></span>
                          <span></span>
                        </div>

                        <div className="window-address">
                          {project.addressLabel}
                        </div>
                      </div>

                      {project.screenshot ? (
                        <div className="project-screenshot-frame">
                          <img
                            src={project.screenshot}
                            alt={
                              project.screenshotAlt ||
                              `${project.title} application preview`
                            }
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                      ) : (
                        <div className="skillfuel-screen">
                          <div className="screen-top">
                            <span>{project.title.toUpperCase()}</span>
                            <span>{project.subtitle}</span>
                          </div>

                          <div className="screen-main">
                            <p>{project.ownershipType.toUpperCase()}</p>

                            <h3>
                              {headlineWords[0]}
                              <br />
                              {headlineWords[1]}
                              <br />
                              <span>{headlineWords[2]}</span>
                            </h3>

                            <div className="screen-line"></div>

                            <div className="screen-blocks" aria-hidden="true">
                              <div></div>
                              <div></div>
                              <div></div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <span className="project-number" aria-hidden="true">
                      {project.number}
                    </span>

                    <div className="visual-glow" aria-hidden="true"></div>
                  </div>

                  <div className="project-content">
                    <div className="project-labels">
                      <span className="featured-label">
                        ✦ {project.badge}
                      </span>
                      <span
                        className={`team-label ${
                          project.ownershipCategory === 'group'
                            ? 'ownership-group'
                            : 'ownership-individual'
                        }`}
                      >
                        {project.ownershipType.toUpperCase()}
                      </span>
                    </div>

                    <h3>
                      {project.title}
                      <span>.</span>
                    </h3>

                    <p className="project-description">{project.description}</p>

                    <dl className="project-meta-facts">
                      <div className="meta-fact-row">
                        <dt>My Role</dt>
                        <dd>{project.roleSummary}</dd>
                      </div>
                      <div className="meta-fact-row">
                        <dt>Outcome</dt>
                        <dd>{project.outcomeSummary}</dd>
                      </div>
                    </dl>

                    <div className="project-tech">
                      {project.tech.map((item) => (
                        <span key={item}>{item}</span>
                      ))}
                    </div>

                    <div className="project-actions-row">
                      <button
                        type="button"
                        className="project-details-toggle"
                        onClick={() => setActiveProject(project)}
                      >
                        <BookOpen size={15} aria-hidden="true" />
                        <span>Read Case Study</span>
                      </button>

                      <button
                        type="button"
                        className="project-ai-btn"
                        onClick={() =>
                          onAskAboutProject(
                            `Tell me about Kapil's ${project.title} project, its architecture, challenges, and outcomes.`
                          )
                        }
                      >
                        <Sparkles size={14} aria-hidden="true" />
                        <span>Ask AI</span>
                      </button>
                    </div>

                    <div className="project-divider"></div>

                    <div className="project-footer">
                      <div className="project-status">
                        <span className="status-dot" aria-hidden="true"></span>
                        {project.status}
                      </div>

                      <div className="project-links-group">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="project-live-link"
                          >
                            <ExternalLink size={14} aria-hidden="true" />
                            <span>{project.liveLabel || 'Live Site'}</span>
                          </a>
                        )}

                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="project-github-btn"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            width="19"
                            height="19"
                            fill="currentColor"
                            aria-hidden="true"
                          >
                            <path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.05c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.33-1.76-1.33-1.76-1.09-.75.08-.74.08-.74 1.2.08 1.84 1.23 1.84 1.23 1.07 1.83 2.8 1.3 3.49.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.34-5.47-5.95 0-1.31.47-2.38 1.23-3.22-.12-.3-.53-1.52.12-3.17 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.29-1.23 3.29-1.23.66 1.65.25 2.87.13 3.17.77.84 1.23 1.91 1.23 3.22 0 4.62-2.8 5.64-5.48 5.94.43.37.82 1.1.82 2.22v3.29c0 .32.22.69.83.57A12 12 0 0 0 12 .5Z" />
                          </svg>
                          {project.repoLabel}
                          <span aria-hidden="true">↗</span>
                        </a>
                      </div>
                    </div>

                    <p className="project-team-text">{project.teamLabel}</p>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <ProjectModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
        onAskAboutProject={onAskAboutProject}
      />
    </ScrollReveal>
  )
}

export default Projects
