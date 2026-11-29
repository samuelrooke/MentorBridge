import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { SECTORS, isFocusSector, nicheLabels } from '../content/sectors'
import type { PlatformSession } from '../lib/platform'
import { supabase, type Profile } from '../lib/supabase'
import type { MatchRecord } from '../lib/useMatches'

type Details = { sector: string | null; niches: string[] | null; max_students?: number | null; goals: string | null }

// The extra blocks on the student and mentor dashboard: alerts about match requests, a getting-started
// checklist, the mentor's capacity and a link to their sector under Learn.
export default function DashboardExtras({ profile, matches, sessions, readOnly }: {
  profile: Profile
  matches: MatchRecord[]
  sessions: PlatformSession[]
  readOnly: boolean
}) {
  const role = profile.role as 'student' | 'mentor'
  const [details, setDetails] = useState<Details | null>(null)
  const [reviewCount, setReviewCount] = useState(0)

  useEffect(() => {
    let active = true
    const query = role === 'student'
      ? supabase.from('student_profiles').select('sector, niches, learning_goals').eq('id', profile.id).maybeSingle()
      : supabase.from('mentor_profiles').select('sector, niches, max_students, expertise').eq('id', profile.id).maybeSingle()
    void query.then(({ data }) => {
      if (!active) return
      const row = (data ?? {}) as Record<string, unknown>
      setDetails({
        sector: (row.sector as string | null) ?? null,
        niches: (row.niches as string[] | null) ?? null,
        max_students: (row.max_students as number | null) ?? null,
        goals: ((role === 'student' ? row.learning_goals : row.expertise) as string | null) ?? null,
      })
    })
    void supabase.from('session_reviews').select('session_id', { count: 'exact', head: true }).eq('author_id', profile.id)
      .then(({ count }) => { if (active) setReviewCount(count ?? 0) })
    return () => { active = false }
  }, [profile.id, role])

  if (!details) return null
  const open = matches.filter((m) => m.status === 'proposed' || m.status === 'active')
  const activeMatches = matches.filter((m) => m.status === 'active')
  const waitingForMe = matches.filter((m) => m.status === 'proposed' && (role === 'mentor' ? !m.mentor_accepted_at : !m.student_accepted_at))
  const waitingForOther = matches.filter((m) => m.status === 'proposed' && !waitingForMe.includes(m))
  const focus = isFocusSector(details.sector)
  const maxStudents = details.max_students ?? 2

  const steps = [
    { done: Boolean(details.goals?.trim()), text: 'Answer the profile questions', to: '/profile' },
    { done: focus ? Boolean(details.niches?.length) : Boolean(details.sector), text: focus ? 'Choose your niche' : 'Choose your sector', to: '/profile' },
    role === 'student'
      ? { done: open.length > 0, text: 'Choose your mentor', to: '/matching' }
      : { done: activeMatches.length > 0, text: 'Accept your first student', to: '/matching' },
    { done: sessions.length > 0, text: 'Plan your first session', to: '/schedule' },
    { done: reviewCount > 0, text: 'Review a session afterwards', to: '/schedule' },
  ]
  const doneCount = steps.filter((step) => step.done).length

  return (
    <>
      {waitingForMe.length > 0 && (
        <Link to="/matching" className="card alert-card rise">
          <span className="alert-dot" aria-hidden="true" />
          <span>
            <strong>{role === 'mentor'
              ? `${waitingForMe.length} new student ${waitingForMe.length === 1 ? 'request' : 'requests'}`
              : 'A match is waiting for your answer'}</strong>
            <span className="muted small">{readOnly ? 'Only they can answer it.' : 'See why you were matched, then accept or decline.'}</span>
          </span>
          <span className="text-link">Open Matching</span>
        </Link>
      )}
      {role === 'student' && waitingForOther.length > 0 && (
        <div className="card alert-card is-calm rise">
          <span className="alert-dot" aria-hidden="true" />
          <span>
            <strong>Waiting for {waitingForOther[0].mentor?.full_name ?? 'your mentor'} to accept</strong>
            <span className="muted small">We let you know on Matching as soon as they answer.</span>
          </span>
        </div>
      )}
      {role === 'student' && !open.length && doneCount >= 2 && (
        <Link to="/matching" className="card alert-card rise">
          <span className="alert-dot" aria-hidden="true" />
          <span><strong>Choose your mentor</strong><span className="muted small">Your best-fitting mentors are ready on Matching.</span></span>
          <span className="text-link">See suggestions</span>
        </Link>
      )}

      <div className="dashboard-extras">
        {doneCount < steps.length && (
          <section className="card getting-started" aria-labelledby="getting-started-title">
            <div className="overview-title">
              <h2 id="getting-started-title">Getting started</h2>
              <span className="muted small">{doneCount} of {steps.length} done</span>
            </div>
            <div className="progress-track" aria-hidden="true"><span style={{ width: `${(doneCount / steps.length) * 100}%` }} /></div>
            <ol className="checklist">
              {steps.map((step) => (
                <li key={step.text} className={step.done ? 'is-done' : undefined}>
                  <span className="check" aria-hidden="true">{step.done ? '✓' : ''}</span>
                  {step.done || readOnly ? <span>{step.text}</span> : <Link to={step.to}>{step.text}</Link>}
                  <span className="sr-only">{step.done ? '(done)' : '(to do)'}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section className="card sector-summary" aria-labelledby="sector-summary-title">
          <p className="eyebrow">Learn</p>
          {focus ? (
            <>
              <h2 id="sector-summary-title">{SECTORS[details.sector as 'ict'].label}</h2>
              <p className="muted small">{details.niches?.length ? `Your niche: ${details.niches.map((n) => nicheLabels[n] ?? n).join(', ')}` : SECTORS[details.sector as 'ict'].tagline}</p>
              <Link className="text-link" to={`/learn/${details.sector}`}>Tips, links and guides for {SECTORS[details.sector as 'ict'].label}</Link>
            </>
          ) : (
            <>
              <h2 id="sector-summary-title">Get ready for your internship</h2>
              <p className="muted small">Tips, learning links and guides for ICT, healthcare and engineering.</p>
              <Link className="text-link" to="/learn">Open Learn</Link>
            </>
          )}
          {role === 'mentor' && (
            <div className="capacity">
              <span className="small"><strong>{open.length}</strong> of <strong>{maxStudents}</strong> students</span>
              <span className="progress-track" aria-hidden="true"><span style={{ width: `${Math.min(100, (open.length / maxStudents) * 100)}%` }} /></span>
              <span className="muted small">{open.length >= maxStudents ? 'You are full: students don’t see you as a suggestion until a place frees up.' : 'You have room for more students.'}</span>
            </div>
          )}
        </section>
      </div>
    </>
  )
}
