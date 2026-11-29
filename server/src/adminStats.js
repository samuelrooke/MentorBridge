// Numbers for the admin dashboard, computed from plain rows so they can be tested
// without a database. Nothing here is estimated: every number is a count of real rows.

const DAY = 24 * 60 * 60 * 1000
const SEGMENTS = ['student', 'mentor', 'company']

// Version 3 targets before a payment model (MentorBridge_context.md, section 8).
// Targets, not data: the dashboard labels them that way.
export const TARGETS = { student: 500, mentor: 1000, company: 50 }

const count = (rows, fn) => rows.reduce((total, row) => total + (fn(row) ? 1 : 0), 0)
const since = (value, now, days) => Boolean(value) && now - new Date(value).getTime() <= days * DAY

export function sourceOf(request) {
  if (request.utm_source) return request.utm_source
  if (request.referrer) return request.referrer
  return 'direct'
}

export const WAITING_LONG_DAYS = 5

export function summarizeOverview({ users = [], profiles = [], matches = [], sessions = [], messages = [], waitlist = [], contact = [], reports = [], reviews = [] }, now = Date.now()) {
  const roleOf = new Map(profiles.map((p) => [p.id, p.role]))
  const byRole = { student: 0, mentor: 0, company: 0, admin: 0 }
  for (const user of users) {
    const role = roleOf.get(user.id)
    if (role in byRole) byRole[role]++
  }

  const openStatuses = new Set(['proposed', 'active'])
  const matched = new Set(matches.filter((m) => openStatuses.has(m.status)).flatMap((m) => [m.student_id, m.mentor_id]))
  const unmatched = (role) => profiles.filter((p) => p.role === role && !matched.has(p.id)).length

  // Sign-ups are accounts (since 13 November the landing form creates an account) plus
  // waiting list entries from before that. Someone in both is counted once.
  const accountEmails = new Set(users.map((u) => u.email?.toLowerCase()).filter(Boolean))
  const waitlistOnly = waitlist.filter((r) => !accountEmails.has(r.email?.toLowerCase()))
  const sources = new Map()
  const addSource = (source) => sources.set(source, (sources.get(source) ?? 0) + 1)
  for (const request of waitlistOnly) addSource(sourceOf(request))
  for (const user of users) {
    const role = roleOf.get(user.id)
    if (user.user_metadata?.signup_source && role !== 'admin') addSource(sourceOf(user.user_metadata.signup_source))
  }

  const waitlistByRole = Object.fromEntries(SEGMENTS.map((role) => [role, count(waitlist, (r) => r.role === role)]))
  const signupsByRole = Object.fromEntries(SEGMENTS.map((role) => [role, byRole[role] + count(waitlistOnly, (r) => r.role === role)]))

  return {
    accounts: {
      total: users.length,
      byRole,
      unconfirmed: count(users, (u) => !u.email_confirmed_at),
      newLast7Days: count(users, (u) => since(u.created_at, now, 7)),
    },
    matches: {
      total: matches.length,
      byStatus: Object.fromEntries(['proposed', 'active', 'completed', 'cancelled'].map((s) => [s, count(matches, (m) => m.status === s)])),
      studentsWithoutMatch: unmatched('student'),
      // Requests nobody has answered for a while: the team can nudge the mentor or match by hand.
      waitingLong: count(matches, (m) => m.status === 'proposed' && now - new Date(m.created_at).getTime() > WAITING_LONG_DAYS * DAY),
      mentorsWithoutMatch: unmatched('mentor'),
    },
    sessions: {
      total: sessions.length,
      upcoming: count(sessions, (s) => new Date(s.starts_at).getTime() >= now),
      next7Days: count(sessions, (s) => {
        const start = new Date(s.starts_at).getTime()
        return start >= now && start - now <= 7 * DAY
      }),
    },
    messages: {
      total: messages.length,
      last7Days: count(messages, (m) => since(m.created_at, now, 7)),
    },
    waitlist: {
      total: waitlist.length,
      byRole: waitlistByRole,
      last7Days: count(waitlist, (r) => since(r.created_at, now, 7)),
      bySource: [...sources].map(([source, total]) => ({ source, total })).sort((a, b) => b.total - a.total),
      targets: SEGMENTS.map((role) => ({ role, signups: signupsByRole[role], target: TARGETS[role] })),
    },
    contact: { total: contact.length },
    reports: { open: count(reports, (r) => r.status === 'open') },
    reviews: summarizeReviews(reviews),
  }
}

// Session reviews: how many, the average rating of sessions that took place, and no-shows.
export function summarizeReviews(reviews = []) {
  const rated = reviews.filter((r) => r.took_place && Number.isInteger(r.rating))
  const average = rated.length ? Math.round((rated.reduce((total, r) => total + r.rating, 0) / rated.length) * 10) / 10 : null
  return { total: reviews.length, average, notTookPlace: count(reviews, (r) => r.took_place === false) }
}

// One row per match with names and activity, newest match first.
export function matchesWithActivity({ matches = [], profiles = [], sessions = [], messages = [] }, now = Date.now()) {
  const nameOf = new Map(profiles.map((p) => [p.id, p.full_name || p.email || 'Unknown']))
  return [...matches]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((match) => {
      const own = sessions.filter((s) => s.match_id === match.id)
      const upcoming = own.filter((s) => new Date(s.starts_at).getTime() >= now).sort((a, b) => a.starts_at.localeCompare(b.starts_at))
      const chat = messages.filter((m) => m.match_id === match.id)
      const lastMessageAt = chat.reduce((latest, m) => (!latest || m.created_at > latest ? m.created_at : latest), null)
      return {
        ...match,
        student_name: nameOf.get(match.student_id) ?? 'Unknown',
        mentor_name: nameOf.get(match.mentor_id) ?? 'Unknown',
        company_name: match.company_id ? nameOf.get(match.company_id) ?? 'Unknown' : null,
        session_count: own.length,
        next_session_at: upcoming[0]?.starts_at ?? null,
        message_count: chat.length,
        last_message_at: lastMessageAt,
      }
    })
}

// Latest things that happened, across accounts, waiting list and contact form.
export function recentActivity({ users = [], profiles = [], waitlist = [], contact = [] }, limit = 10) {
  const profileOf = new Map(profiles.map((p) => [p.id, p]))
  const events = [
    ...users.map((u) => ({ type: 'account', at: u.created_at, label: profileOf.get(u.id)?.full_name || u.email, detail: profileOf.get(u.id)?.role ?? 'no profile' })),
    ...waitlist.map((r) => ({ type: 'waitlist', at: r.created_at, label: r.name || r.email, detail: r.role })),
    ...contact.map((c) => ({ type: 'contact', at: c.created_at, label: c.name || c.email, detail: 'contact form' })),
  ]
  return events.filter((e) => e.at).sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit)
}

// Match quality: matches grouped by the score they were made with, and how they turned out.
// With few matches the numbers say little, so each band says how many matches it is based on.
export const SCORE_BANDS = [
  { label: '85-100', min: 85, max: 100 },
  { label: '70-84', min: 70, max: 84 },
  { label: '50-69', min: 50, max: 69 },
  { label: '0-49', min: 0, max: 49 },
]
export const ENOUGH_MATCHES = 10

export function summarizeMatchQuality({ matches = [], reviews = [], sessions = [] }, now = Date.now()) {
  const reviewsOf = new Map()
  for (const review of reviews) reviewsOf.set(review.match_id, [...(reviewsOf.get(review.match_id) ?? []), review])
  const heldOf = new Map()
  for (const session of sessions) {
    if (new Date(session.starts_at).getTime() <= now) heldOf.set(session.match_id, (heldOf.get(session.match_id) ?? 0) + 1)
  }
  const average = (values) => (values.length ? Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10 : null)
  const share = (part, whole) => (whole ? Math.round((part / whole) * 100) : null)

  const bands = SCORE_BANDS.map((band) => {
    const inBand = matches.filter((m) => m.match_score !== null && m.match_score !== undefined && m.match_score >= band.min && m.match_score <= band.max)
    const bandReviews = inBand.flatMap((m) => reviewsOf.get(m.id) ?? [])
    const held = bandReviews.filter((r) => r.took_place)
    return {
      label: band.label,
      matches: inBand.length,
      declined: share(inBand.filter((m) => m.declined_at).length, inBand.length),
      sessions: inBand.reduce((total, m) => total + (heldOf.get(m.id) ?? 0), 0),
      reviews: bandReviews.length,
      averageRating: average(held.map((r) => r.rating).filter((r) => typeof r === 'number')),
      noShows: share(bandReviews.length - held.length, bandReviews.length),
      enough: inBand.length >= ENOUGH_MATCHES,
    }
  })
  return {
    bands,
    unscored: matches.filter((m) => m.match_score === null || m.match_score === undefined).length,
    byOrigin: {
      student: matches.filter((m) => m.proposed_by === 'student').length,
      admin: matches.filter((m) => m.proposed_by === 'admin').length,
    },
  }
}

// Supply and demand per focus sector and niche: students still looking for a mentor against listed
// mentors who still have room. Shows where the team should look for more mentors.
export function summarizeSupply({ students = [], mentors = [], matches = [] }, niches = {}, defaultMax = 2) {
  const open = matches.filter((m) => m.status === 'active' || m.status === 'proposed')
  const busyStudents = new Set(open.map((m) => m.student_id))
  const load = new Map()
  for (const m of open) load.set(m.mentor_id, (load.get(m.mentor_id) ?? 0) + 1)
  const looking = students.filter((s) => !busyStudents.has(s.id))
  const available = mentors.filter((m) => m.listed !== false && (load.get(m.id) ?? 0) < (m.max_students ?? defaultMax))
  return Object.entries(niches).map(([sector, sectorNiches]) => {
    const sectorStudents = looking.filter((s) => s.sector === sector)
    const sectorMentors = available.filter((m) => m.sector === sector)
    return {
      sector,
      students: sectorStudents.length,
      mentors: sectorMentors.length,
      niches: Object.keys(sectorNiches).map((niche) => ({
        niche,
        students: sectorStudents.filter((s) => (s.niches ?? []).includes(niche)).length,
        mentors: sectorMentors.filter((m) => (m.niches ?? []).includes(niche)).length,
      })).filter((row) => row.students || row.mentors),
    }
  })
}
