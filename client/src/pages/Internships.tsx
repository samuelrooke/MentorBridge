import { useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useViewer } from '../context/viewer'
import { api } from '../lib/api'
import { supabase } from '../lib/supabase'
import { useMatches } from '../lib/useMatches'

// Internship leads for mentors and admins, from the Adzuna job search API (server/src/internships.js).
// Not a job board for students: mentors use it to point the student they mentor to openings.

type Listing = {
  id: string
  title: string
  company: string | null
  location: string | null
  created: string | null
  url: string
  snippet: string
  keywords: string[]
}
type Result = { listings: Listing[]; scanned: number; total: number; keywords: string[] }

const sectors: Record<string, string> = {
  ict: 'ICT', engineering: 'Engineering', construction: 'Construction', logistics: 'Logistics', healthcare: 'Healthcare',
  business: 'Business', finance: 'Finance', law: 'Law', education: 'Education', government: 'Government',
  media: 'Media and design', hospitality: 'Hospitality', other: 'Something else (enter keywords)',
}
// The profile region as a place name the job search understands, and its country.
const regions: Record<string, { where: string; country: 'nl' | 'be' }> = {
  groningen: { where: 'Groningen', country: 'nl' }, friesland: { where: 'Friesland', country: 'nl' },
  drenthe: { where: 'Drenthe', country: 'nl' }, overijssel: { where: 'Overijssel', country: 'nl' },
  flevoland: { where: 'Flevoland', country: 'nl' }, gelderland: { where: 'Gelderland', country: 'nl' },
  utrecht: { where: 'Utrecht', country: 'nl' }, 'noord-holland': { where: 'Noord-Holland', country: 'nl' },
  'zuid-holland': { where: 'Zuid-Holland', country: 'nl' }, zeeland: { where: 'Zeeland', country: 'nl' },
  'noord-brabant': { where: 'Noord-Brabant', country: 'nl' }, 'limburg-nl': { where: 'Limburg', country: 'nl' },
  brussels: { where: 'Brussel', country: 'be' }, flanders: { where: 'Vlaanderen', country: 'be' },
  wallonia: { where: 'Wallonie', country: 'be' },
}

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })

export default function Internships() {
  const { viewer, viewingAs, actorId } = useViewer()
  const [searchParams] = useSearchParams()
  // A mentor can send a lead straight into the conversation with their student.
  const { matches } = useMatches(viewer?.role, viewer?.id)
  const students = viewer?.role === 'mentor' && !viewingAs ? matches.filter((m) => m.status === 'active') : []
  const [sent, setSent] = useState<Record<string, string>>({})
  const [defaults, setDefaults] = useState<Record<string, string[]>>({})
  // A sector page links here with ?sector=ict.
  const [form, setForm] = useState(() => ({ sector: sectors[searchParams.get('sector') ?? ''] ? searchParams.get('sector') ?? '' : '', keywords: '', where: '', country: 'nl', distance: '25' }))
  const [result, setResult] = useState<Result | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void api<Record<string, string[]>>('/internships/keywords').then((data) => { if (active) setDefaults(data) }).catch(() => {})
    return () => { active = false }
  }, [])

  // A mentor starts from their own sector and region.
  useEffect(() => {
    if (viewer?.role !== 'mentor') return
    let active = true
    void supabase.from('mentor_profiles').select('sector, region').eq('id', viewer.id).maybeSingle().then(({ data }) => {
      if (!active || !data) return
      const region = data.region ? regions[data.region] : undefined
      setForm((current) => ({
        ...current,
        sector: current.sector || data.sector || '',
        where: current.where || region?.where || '',
        country: region?.country ?? current.country,
      }))
    })
    return () => { active = false }
  }, [viewer])

  async function sendLead(listing: Listing, matchId: string) {
    const match = students.find((m) => m.id === matchId)
    if (!match || !actorId) return
    const where = [listing.company, listing.location].filter(Boolean).join(', ')
    const body = `An internship that might interest you: ${listing.title}${where ? ` (${where})` : ''}\n${listing.url}`
    const { error: sendError } = await supabase.from('messages').insert({ match_id: match.id, sender_id: actorId, body })
    setSent({ ...sent, [listing.id]: sendError ? 'Could not send. Try again.' : `Sent to ${match.student?.full_name ?? 'your student'}.` })
  }

  function chooseSector(sector: string) {
    setForm({ ...form, sector, keywords: (defaults[sector] ?? []).join(', ') })
  }

  async function search(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    const params = new URLSearchParams({ ...form, keywords: form.keywords || (defaults[form.sector] ?? []).join(', ') })
    try {
      setResult(await api<Result>(`/internships?${params}`))
    } catch (e) {
      setError((e as Error).message)
      setResult(null)
    } finally {
      setLoading(false)
    }
  }

  const keywordValue = form.keywords || (defaults[form.sector] ?? []).join(', ')

  return (
    <div className="stack">
      <div className="stack-sm">
        <h1>Internship leads</h1>
        <p className="muted">Recent internships in a sector and area, to share with the student you mentor. Listings come from Adzuna and open on their site.</p>
      </div>

      <form className="card internship-search" onSubmit={search}>
        <label>Sector
          <select value={form.sector} onChange={(e) => chooseSector(e.target.value)}>
            <option value="">Choose a sector</option>
            {Object.entries(sectors).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="internship-keywords">Keywords
          <input value={keywordValue} onChange={(e) => setForm({ ...form, keywords: e.target.value })} placeholder="For example: software, data, developer" />
          <span className="field-hint">Separate with commas. A listing shows up when it mentions at least one.</span>
        </label>
        <label>City or region
          <input value={form.where} onChange={(e) => setForm({ ...form, where: e.target.value })} placeholder="For example: Den Haag" />
        </label>
        <label>Within
          <select value={form.distance} onChange={(e) => setForm({ ...form, distance: e.target.value })}>
            {['10', '25', '50', '100'].map((km) => <option key={km} value={km}>{km} km</option>)}
          </select>
        </label>
        <label>Country
          <select value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })}>
            <option value="nl">Netherlands</option>
            <option value="be">Belgium</option>
          </select>
        </label>
        <button className="btn btn-primary" disabled={loading || (!form.sector && !form.keywords.trim())}>{loading ? 'Searching…' : 'Search'}</button>
      </form>

      {error && <p className="alert alert-error" role="alert">{error}</p>}

      {result && (
        <section className="stack-sm" aria-live="polite">
          <p className="muted small">
            Showing {result.listings.length} of {result.total} internships that mention your keywords, those with a keyword in the title first.
          </p>
          {result.listings.length ? (
            <ul className="internship-list">
              {result.listings.map((listing) => (
                <li key={listing.id} className="card internship-card">
                  <a href={listing.url} target="_blank" rel="noopener noreferrer" className="internship-title">{listing.title}</a>
                  <span className="cell-sub">{[listing.company, listing.location, listing.created && dateFormat.format(new Date(listing.created))].filter(Boolean).join(' · ')}</span>
                  {listing.snippet && <p className="small">{listing.snippet}…</p>}
                  <span className="internship-tags">{listing.keywords.map((keyword) => <span key={keyword} className="keyword-tag">{keyword}</span>)}</span>
                  {students.length > 0 && (
                    <div className="send-lead">
                      {sent[listing.id] ? <span className="small" role="status">{sent[listing.id]}</span> : students.length === 1 ? (
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => void sendLead(listing, students[0].id)}>Send to {students[0].student?.full_name?.split(' ')[0] ?? 'your student'}</button>
                      ) : (
                        <label className="small">Send to
                          <select defaultValue="" onChange={(e) => { if (e.target.value) void sendLead(listing, e.target.value) }}>
                            <option value="">Choose a student</option>
                            {students.map((m) => <option key={m.id} value={m.id}>{m.student?.full_name ?? 'Student'}</option>)}
                          </select>
                        </label>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : <p className="muted">Nothing found. Try more keywords, a larger distance or a bigger city.</p>}
        </section>
      )}

      <p className="muted small"><a href="https://www.adzuna.nl" target="_blank" rel="noopener noreferrer">Jobs by Adzuna</a></p>
    </div>
  )
}
