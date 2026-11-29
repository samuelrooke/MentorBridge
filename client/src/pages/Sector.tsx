import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { SECTORS, isFocusSector, type Guide } from '../content/sectors'
import { useViewer } from '../context/viewer'
import { supabase } from '../lib/supabase'

// One focus sector: niches, tips, learning links and guides.
export default function Sector() {
  const { sector: id } = useParams()
  const { viewer } = useViewer()
  const [myNiches, setMyNiches] = useState<string[]>([])
  const [nicheFilter, setNicheFilter] = useState<string | null>(null)
  const role = viewer?.role

  // Highlight the viewer's own niches.
  useEffect(() => {
    if (!viewer || (role !== 'student' && role !== 'mentor')) return
    let active = true
    void supabase.from(role === 'student' ? 'student_profiles' : 'mentor_profiles').select('niches').eq('id', viewer.id).maybeSingle()
      .then(({ data }) => { if (active) setMyNiches((data?.niches as string[] | null) ?? []) })
    return () => { active = false }
  }, [viewer, role])

  if (!isFocusSector(id)) return <Navigate to="/learn" replace />
  const sector = SECTORS[id]
  const resources = nicheFilter ? sector.resources.filter((r) => !r.niches || r.niches.includes(nicheFilter)) : sector.resources

  return (
    <div className={`stack sector-page sector-${id}`}>
      <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/learn">Learn</Link><span aria-hidden="true">/</span><span>{sector.label}</span></nav>
      <header className="page-hero sector-hero">
        <p className="eyebrow">{sector.tagline}</p>
        <h1>{sector.label}</h1>
        <p className="muted">{sector.intro}</p>
        <div className="hero-actions">
          {role === 'mentor' && <Link className="btn btn-primary btn-sm" to={`/internships?sector=${id}`}>Find internships in {sector.label}</Link>}
          {(role === 'student' || role === 'mentor') && <Link className="btn btn-ghost btn-sm" to="/profile">{myNiches.length ? 'Change your niche' : 'Choose your niche'}</Link>}
        </div>
      </header>

      <section className="stack-sm" aria-labelledby="niches-title">
        <h2 id="niches-title">Niches</h2>
        <p className="muted small">Pick yours in your profile: students and mentors in the same niche get a higher match score. Click a niche to filter the learning links.</p>
        <div className="niche-grid">
          {sector.niches.map((niche) => {
            const mine = myNiches.includes(niche.id)
            const selected = nicheFilter === niche.id
            return (
              <button type="button" key={niche.id} className={`niche-card${mine ? ' is-mine' : ''}${selected ? ' is-selected' : ''}`} aria-pressed={selected} onClick={() => setNicheFilter(selected ? null : niche.id)}>
                <strong>{niche.label}{mine && <span className="badge">Yours</span>}</strong>
                <span className="muted small">{niche.description}</span>
              </button>
            )
          })}
        </div>
      </section>

      <div className="tips-grid">
        <section className="card tips-card" aria-labelledby="internship-tips">
          <p className="eyebrow">For your internship</p>
          <h2 id="internship-tips">Internship tips</h2>
          <ol className="tip-list">{sector.internshipTips.map((tip) => <li key={tip}>{tip}</li>)}</ol>
        </section>
        <section className="card tips-card" aria-labelledby="learning-tips">
          <p className="eyebrow">For learning</p>
          <h2 id="learning-tips">Learning tips</h2>
          <ol className="tip-list">{sector.learningTips.map((tip) => <li key={tip}>{tip}</li>)}</ol>
        </section>
      </div>

      <section className="stack-sm" aria-labelledby="links-title">
        <div className="section-title-row">
          <h2 id="links-title">Learning links</h2>
          {nicheFilter && <button type="button" className="link-button" onClick={() => setNicheFilter(null)}>Show all links</button>}
        </div>
        <p className="muted small">Free or official sites we think are useful. They open in a new tab. MentorBridge gets nothing for these links.</p>
        <ul className="resource-grid">
          {resources.map((resource) => (
            <li key={resource.url}>
              <a className="resource-card" href={resource.url} target="_blank" rel="noopener noreferrer">
                <strong>{resource.label}<span aria-hidden="true" className="external">↗</span></strong>
                <span className="muted small">{resource.description}</span>
                <span className="resource-host">{new URL(resource.url).hostname.replace(/^www\./, '')}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="stack-sm" aria-labelledby="guides-title">
        <h2 id="guides-title">Step-by-step guides</h2>
        <div className="guide-list">{sector.guides.map((guide, index) => <GuideCard key={guide.id} guide={guide} open={index === 0} />)}</div>
      </section>
    </div>
  )
}

// A guide with steps the reader can tick off. Ticks are kept in this browser only.
function GuideCard({ guide, open }: { guide: Guide; open: boolean }) {
  const storageKey = `mentorbridge:guide:${guide.id}`
  const [done, setDone] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem(storageKey) ?? '[]') as number[] } catch { return [] }
  })
  function toggle(index: number) {
    const next = done.includes(index) ? done.filter((item) => item !== index) : [...done, index]
    setDone(next)
    try { localStorage.setItem(storageKey, JSON.stringify(next)) } catch { /* private window: ticks just aren't kept */ }
  }
  const progress = Math.round((done.length / guide.steps.length) * 100)
  return (
    <details className="card guide-card" open={open}>
      <summary>
        <span><strong>{guide.title}</strong><span className="muted small">{guide.intro}</span></span>
        <span className="guide-progress" aria-label={`${done.length} of ${guide.steps.length} steps done`}><span style={{ width: `${progress}%` }} /></span>
      </summary>
      <ol className="guide-steps">
        {guide.steps.map((step, index) => (
          <li key={step.title} className={done.includes(index) ? 'is-done' : undefined}>
            <label className="guide-step">
              <input type="checkbox" checked={done.includes(index)} onChange={() => toggle(index)} />
              <span><strong>{step.title}</strong><span className="muted">{step.text}</span></span>
            </label>
          </li>
        ))}
      </ol>
    </details>
  )
}
