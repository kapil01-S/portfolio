import ScrollReveal from '../components/ScrollReveal'
import { JOURNEY_MILESTONES } from '../data/projects'

const Journey = () => {
  return (
    <ScrollReveal>
      <section
        id="journey"
        className="journey-section"
        aria-labelledby="journey-heading"
      >
        <div className="journey-container">
          <div className="journey-heading">
            <p className="section-label">04 / JOURNEY</p>

            <h2 id="journey-heading">
              Education &amp; <span>Milestones.</span>
            </h2>
          </div>

          <div className="timeline">
            {JOURNEY_MILESTONES.map((item) => (
              <div key={item.number} className="timeline-item">
                <div
                  className={`timeline-marker ${item.isCurrent ? 'active-marker' : ''}`}
                >
                  {item.number}
                </div>

                <div
                  className={`timeline-card ${item.isCurrent ? 'future-card' : ''}`}
                >
                  <span className="timeline-label">{item.label}</span>
                  <h3>{item.title}</h3>
                  <h4>{item.organization}</h4>
                  <p>{item.description}</p>
                  <span className="timeline-tag">{item.tag}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </ScrollReveal>
  )
}

export default Journey
