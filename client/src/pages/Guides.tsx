import { Link } from 'react-router-dom'
import { MENTOR_GUIDE, TOURS } from '../content/guides'
import { useViewer } from '../context/viewer'
import { startTour } from '../lib/tour'

const roleTitles = { student: 'For students', mentor: 'For mentors', company: 'For companies' }

// The mentor guide and the platform walkthrough for every role.
export default function Guides() {
  const { viewer } = useViewer()
  const own = viewer?.role && viewer.role !== 'admin' ? viewer.role : null
  const order = own ? [own, ...(['student', 'mentor', 'company'] as const).filter((role) => role !== own)] : (['student', 'mentor', 'company'] as const)

  return (
    <div className="stack guides-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/learn">Learn</Link><span aria-hidden="true">/</span><span>Guides</span></nav>
      <header className="page-hero">
        <p className="eyebrow">Guides</p>
        <h1>How MentorBridge works</h1>
        <p className="muted">The mentor guide, and a walk through the platform for students, mentors and companies.</p>
        {own && <div className="hero-actions"><button type="button" className="btn btn-primary btn-sm" onClick={() => startTour()}>Start the tour</button></div>}
      </header>

      <section className="stack-sm" aria-labelledby="mentor-guide">
        <h2 id="mentor-guide">The mentor guide</h2>
        <p className="muted small">For mentors, and for students who want to know what to expect.</p>
        <div className="mentor-guide">
          {MENTOR_GUIDE.map((section, index) => (
            <section key={section.title} className="card guide-section rise" style={{ animationDelay: `${index * 60}ms` }}>
              <span className="guide-number" aria-hidden="true">{index + 1}</span>
              <h3>{section.title}</h3>
              <ul>{section.points.map((point) => <li key={point}>{point}</li>)}</ul>
            </section>
          ))}
        </div>
      </section>

      <section className="stack-sm" aria-labelledby="walkthrough">
        <h2 id="walkthrough">Walk through the platform</h2>
        <div className="walkthrough-grid">
          {order.map((role) => (
            <section key={role} className={`card walkthrough${role === own ? ' is-own' : ''}`}>
              <h3>{roleTitles[role]}{role === own && <span className="badge">You</span>}</h3>
              <ol className="timeline">
                {TOURS[role].slice(1).map((step) => (
                  <li key={step.title}>
                    <strong>{step.title}</strong>
                    <span className="muted small">{step.text}</span>
                    {step.link && role === own && <Link className="text-link small" to={step.link.to}>{step.link.label}</Link>}
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </section>
    </div>
  )
}
