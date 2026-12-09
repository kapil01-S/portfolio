import {
  Cloud,
  Code2,
  Database,
  GitBranch,
  Monitor,
  Server,
} from 'lucide-react'
import ScrollReveal from '../components/ScrollReveal'
import { SKILL_CATEGORIES } from '../data/skills'
import type { SkillCategory } from '../types'

const ICON_MAP: Record<SkillCategory['icon'], typeof Monitor> = {
  monitor: Monitor,
  server: Server,
  database: Database,
  git: GitBranch,
  cloud: Cloud,
  code: Code2,
}

const Skills = () => {
  return (
    <ScrollReveal>
      <section
        id="skills"
        className="skills-section"
        aria-labelledby="skills-heading"
      >
        <div className="skills-container">
          <div className="skills-heading">
            <p className="section-label">02 / MY EXPERTISE</p>

            <h2 id="skills-heading">
              Skills &amp; <span>Technologies.</span>
            </h2>

            <p className="hero-description">
              Technologies and tools I use to build modern,
              responsive and scalable web applications.
            </p>
          </div>

          <div className="skills-grid">
            {SKILL_CATEGORIES.map((category) => {
              const Icon = ICON_MAP[category.icon]
              return (
                <div key={category.id} className="skill-card">
                  <div className="skill-card-icon" aria-hidden="true">
                    <Icon size={27} />
                  </div>
                  <h3>{category.title}</h3>
                  <p>{category.description}</p>
                  <div className="skill-tags">
                    {category.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </ScrollReveal>
  )
}

export default Skills
