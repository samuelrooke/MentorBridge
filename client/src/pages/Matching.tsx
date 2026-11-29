import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { nicheLabels } from '../content/sectors'
import { useViewer } from '../context/viewer'
import { api } from '../lib/api'
import { friendlyError } from '../lib/errors'
import { supabase } from '../lib/supabase'
import { useMatches, type MatchRecord } from '../lib/useMatches'

type MentorOption = {
  mentor_id: string
  name: string
  bio: string
  avatar_url: string | null
  sector: string | null
  niches: string[]
  score: number
  reasons: string[]
}
type Options = { options: MentorOption[]; hasOpenMatch: boolean; needsProfile: boolean }

const statusLabels = { proposed: 'Waiting for an answer', active: 'Active', completed: 'Completed', cancelled: 'Stopped' }
const sectorNames: Record<string, string> = {
  ict: 'ICT', engineering: 'Engineering', construction: 'Construction', logistics: 'Logistics', healthcare: 'Healthcare',
  business: 'Business', finance: 'Finance', law: 'Law', education: 'Education', government: 'Government',
  media: 'Media and design', hospitality: 'Hospitality', other: 'Other',
}

export default function Matching() {
  const { viewer: profile, viewingAs } = useViewer()
  const { matches, loading, error, reload } = useMatches(profile?.role, profile?.id)
  // Admins manage all matches in the admin dashboard.
  if (profile?.role === 'admin') return <Navigate to="/dashboard?tab=matches" replace />
  const role = profile?.role
  const readOnly = Boolean(viewingAs)
  const open = matches.filter((m) => m.status === 'proposed' || m.status === 'active')
  const past = matches.filter((m) => m.status === 'completed' || m.status === 'cancelled')
  const waitingForMe = open.filter((m) => m.status === 'proposed' && (role === 'mentor' ? !m.mentor_accepted_at : !m.student_accepted_at))

  return (
    <div className="stack matching-page">
      <header className="page-hero">
        <p className="eyebrow">Mentor matching</p>
        <h1>{role === 'mentor' ? 'Your students' : 'Your mentor'}</h1>
        <p className="muted">{role === 'mentor'
          ? 'Students who fit you can send you a request. You see why, and you decide.'
          : 'We suggest the mentors who fit you best. You choose, and the mentor accepts.'}</p>
      </header>
      {error && <p className="alert alert-error" role="alert">Could not load your matches: {error}</p>}
      {loading ? <div className="skeleton-list" aria-label="Loading"><span /><span /></div> : (
        <>
          {waitingForMe.length > 0 && (
            <section className="stack-sm" aria-labelledby="requests-title">
              <h2 id="requests-title">{role === 'mentor' ? 'New requests' : 'Waiting for your answer'}</h2>
              {waitingForMe.map((match) => <MatchCard key={match.id} match={match} role={role} readOnly={readOnly} onChange={reload} answer />)}
            </section>
          )}
          {open.filter((m) => !waitingForMe.includes(m)).length > 0 && (
            <section className="stack-sm" aria-labelledby="current-title">
              <h2 id="current-title">{role === 'mentor' ? 'Current students' : 'Current match'}</h2>
              {open.filter((m) => !waitingForMe.includes(m)).map((match) => <MatchCard key={match.id} match={match} role={role} readOnly={readOnly} onChange={reload} />)}
            </section>
          )}
          {role === 'student' && !open.length && (readOnly
            ? <p className="muted">This student has no mentor yet. Only the student can choose one.</p>
            : <ChooseMentor onChosen={reload} />)}
          {role === 'mentor' && !open.length && (
            <section className="card empty-state">
              <span className="empty-mark" aria-hidden="true">M</span>
              <div>
                <h2>No students yet</h2>
                <p className="muted">Students who fit you see you as a suggestion. A complete profile with your sector and niches helps.</p>
                <Link className="text-link" to="/profile">Review your profile</Link>
              </div>
            </section>
          )}
          {past.length > 0 && (
            <details className="past-matches">
              <summary>Earlier matches ({past.length})</summary>
              {past.map((match) => <MatchCard key={match.id} match={match} role={role} readOnly onChange={reload} />)}
            </details>
          )}
        </>
      )}
    </div>
  )
}

function MatchCard({ match, role, readOnly, onChange, answer = false }: {
  match: MatchRecord
  role: string | undefined
  readOnly: boolean
  onChange: () => void
  answer?: boolean
}) {
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const person = role === 'student' ? match.mentor : match.student
  const waitingForOther = match.status === 'proposed' && !answer

  async function respond(accept: boolean) {
    setBusy(true)
    setProblem(null)
    try {
      await api(`/matching/${match.id}/respond`, { method: 'POST', body: JSON.stringify({ accept }) })
      onChange()
    } catch (e) {
      setProblem((e as Error).message)
      setBusy(false)
    }
  }

  return (
    <article className={`card matching-person status-${match.status}`}>
      <span className="matching-avatar" aria-hidden="true">{(person?.full_name ?? '?').slice(0, 1).toUpperCase()}</span>
      <div className="matching-person-copy">
        <p className="eyebrow">{statusLabels[match.status]}{match.match_score != null && <span className="score-pill" title="Match score out of 100">{match.match_score}</span>}</p>
        <h3>{person?.full_name ?? 'Your match'}</h3>
        {match.company?.full_name && <p className="muted small">Internship at {match.company.full_name}</p>}
        {match.match_reasons?.length ? <ul className="reason-list">{match.match_reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul> : null}
        {waitingForOther && <p className="muted small">{role === 'student' ? 'Your request is sent. The mentor answers soon.' : 'Waiting for the student to accept.'}</p>}
        {problem && <p className="alert alert-error" role="alert">{problem}</p>}
      </div>
      <div className="matching-actions">
        {answer && !readOnly ? (
          <>
            <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => void respond(true)}>Accept</button>
            <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => void respond(false)}>Decline</button>
          </>
        ) : match.status !== 'cancelled' && <Link className="btn btn-ghost btn-sm" to={`/messages?match=${match.id}`}>Open messages</Link>}
      </div>
      {role === 'student' && match.company_id && match.status === 'active' && <CompanyConsent match={match} readOnly={readOnly} />}
    </article>
  )
}

// The student's top mentors. Choosing one sends a request to that mentor.
function ChooseMentor({ onChosen }: { onChosen: () => void }) {
  const [data, setData] = useState<Options | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)

  const load = useCallback(() => {
    let active = true
    api<Options>('/matching/options')
      .then((result) => { if (active) setData(result) })
      .catch((e: Error) => { if (active) setProblem(e.message) })
    return () => { active = false }
  }, [])
  useEffect(() => load(), [load])

  async function choose(option: MentorOption) {
    setBusy(option.mentor_id)
    setProblem(null)
    try {
      await api('/matching/choose', { method: 'POST', body: JSON.stringify({ mentor_id: option.mentor_id }) })
      onChosen()
    } catch (e) {
      setProblem((e as Error).message)
      setBusy(null)
    }
  }

  if (problem && !data) return <p className="alert alert-error" role="alert">{problem}</p>
  if (!data) return <div className="mentor-options" aria-label="Loading suggestions"><span className="skeleton-card" /><span className="skeleton-card" /><span className="skeleton-card" /></div>
  if (!data.options.length) {
    return (
      <section className="card empty-state">
        <span className="empty-mark" aria-hidden="true">M</span>
        <div>
          <h2>{data.needsProfile ? 'Tell us about yourself first' : 'No mentor available yet'}</h2>
          <p className="muted">{data.needsProfile
            ? 'Choose your sector and niche in your profile. Then we can suggest mentors who fit you.'
            : 'Right now no mentor fits your profile and has room. New mentors join regularly, and the team also matches by hand.'}</p>
          <Link className="text-link" to="/profile">{data.needsProfile ? 'Fill in your profile' : 'Review your profile'}</Link>
        </div>
      </section>
    )
  }
  return (
    <section className="stack-sm" aria-labelledby="choose-title">
      <h2 id="choose-title">Choose your mentor</h2>
      <p className="muted small">The mentors who fit you best, with the reasons. Pick one: they get your request and accept or decline it.</p>
      {problem && <p className="alert alert-error" role="alert">{problem}</p>}
      <div className="mentor-options">
        {data.options.map((option, index) => (
          <article key={option.mentor_id} className={`card mentor-option rise${index === 0 ? ' is-best' : ''}`} style={{ animationDelay: `${index * 80}ms` }}>
            {index === 0 && <span className="best-label">Best fit</span>}
            <div className="mentor-option-head">
              {option.avatar_url ? <img className="mentor-option-photo" src={option.avatar_url} alt="" /> : <span className="mentor-option-photo is-empty" aria-hidden="true">{option.name.slice(0, 1).toUpperCase()}</span>}
              <div>
                <h3>{option.name}</h3>
                <p className="muted small">{[option.sector && sectorNames[option.sector], ...option.niches.map((niche) => nicheLabels[niche] ?? niche)].filter(Boolean).join(' · ')}</p>
              </div>
            </div>
            <div className="score-meter" role="img" aria-label={`Match score ${option.score} out of 100`}><span style={{ width: `${option.score}%` }} /><strong>{option.score}</strong></div>
            {option.bio && <p className="small">{option.bio}</p>}
            <ul className="reason-list">{option.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
            <button className="btn btn-primary btn-sm" disabled={busy !== null} onClick={() => void choose(option)}>
              {busy === option.mentor_id ? 'Sending…' : `Choose ${option.name.split(' ')[0]}`}
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}

// A company only sees a match after the student shares it. The student can stop at any time.
function CompanyConsent({ match, readOnly }: { match: MatchRecord; readOnly: boolean }) {
  const [shared, setShared] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const company = match.company?.full_name || 'your company'

  useEffect(() => {
    let active = true
    void supabase.from('consents').select('revoked_at').eq('match_id', match.id).maybeSingle()
      .then(({ data }) => { if (active) setShared(Boolean(data && !data.revoked_at)) })
    return () => { active = false }
  }, [match.id])

  async function change(next: boolean) {
    setBusy(true)
    setError(null)
    const now = new Date().toISOString()
    const result = next
      ? await supabase.from('consents').upsert({ match_id: match.id, student_id: match.student_id, granted_at: now, revoked_at: null }, { onConflict: 'match_id' })
      : await supabase.from('consents').update({ revoked_at: now }).eq('match_id', match.id)
    setBusy(false)
    if (result.error) setError(friendlyError(result.error))
    else setShared(next)
  }

  if (shared === null) return null
  return (
    <div className="consent-box">
      <p>
        <strong>{shared ? `You share your progress with ${company}.` : `Share your progress with ${company}?`}</strong>{' '}
        They see your name, your mentor’s name, how many sessions you’ve had and your plan steps. Never your messages or session details.
      </p>
      {readOnly ? <p className="muted small">Only the student can change this.</p> : (
        <button className={`btn btn-sm ${shared ? 'btn-ghost' : 'btn-primary'}`} disabled={busy} onClick={() => void change(!shared)}>
          {busy ? 'Saving…' : shared ? 'Stop sharing' : `Share with ${company}`}
        </button>
      )}
      {error && <p className="alert alert-error" role="alert">{error}</p>}
    </div>
  )
}
