import { Link } from 'react-router-dom'
import { FOCUS_SECTORS, SECTORS } from '../content/sectors'
import { useViewer } from '../context/viewer'
import { startTour } from '../lib/tour'

const sectorIcons = { ict: '</>', healthcare: '+', engineering: '⚙' }

// The Learn hub: the three focus sectors and the guides.
export default function Learn() {
  const { viewer } = useViewer()
  const role = viewer?.role
  return (
    <div className="stack learn-page">
      <header className="page-hero">
        <p className="eyebrow">Learn</p>
        <h1>Get ready for your internship</h1>
        <p className="muted">Tips, learning links and step-by-step guides for the sectors we focus on first. Use them on your own or go through them with your mentor.</p>
      </header>

      <section className="sector-grid" aria-label="Sectors">
        {FOCUS_SECTORS.map((id, index) => {
          const sector = SECTORS[id]
          return (
            <Link key={id} to={`/learn/${id}`} className={`card sector-card sector-${id} rise`} style={{ animationDelay: `${index * 70}ms` }}>
              <span className="sector-icon" aria-hidden="true">{sectorIcons[id]}</span>
              <h2>{sector.label}</h2>
              <p className="muted">{sector.tagline}</p>
              <span className="sector-meta">{sector.niches.length} niches · {sector.guides.length} guides · {sector.resources.length} links</span>
              <span className="text-link">Open {sector.label}</span>
            </Link>
          )
        })}
      </section>

      <section className="learn-extra">
        <Link to="/learn/guides" className="card learn-tile rise">
          <p className="eyebrow">Guides</p>
          <h2>{role === 'mentor' ? 'The mentor guide' : 'How MentorBridge works'}</h2>
          <p className="muted">{role === 'mentor'
            ? 'How to run a good first session, make a preparation plan and give feedback.'
            : 'A walk through the platform, and what mentors do in their sessions.'}</p>
          <span className="text-link">Open the guides</span>
        </Link>
        {role && role !== 'admin' && (
          <div className="card learn-tile rise">
            <p className="eyebrow">Tour</p>
            <h2>Show me around again</h2>
            <p className="muted">The short tour you saw when you first logged in.</p>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => startTour()}>Start the tour</button>
          </div>
        )}
      </section>
    </div>
  )
}
