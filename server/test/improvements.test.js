import request from 'supertest'
import { describe, expect, it } from 'vitest'
import app, { SECURITY_HEADERS } from '../src/app.js'
import { summarizeOverview, summarizeSupply } from '../src/adminStats.js'
import { SEARCHES_PER_HOUR, allowSearch } from '../src/routes/internships.js'
import { profileFromWaitlist } from '../src/waitlist.js'

const now = Date.UTC(2026, 10, 29)
const daysAgo = (days) => new Date(now - days * 864e5).toISOString()

describe('profileFromWaitlist', () => {
  const rows = [
    { role: 'student', sector: 'law', skills_help: 'soft', availability: ['weekdays'], created_at: '2026-11-01' },
    { role: 'student', sector: 'ict', skills_help: 'hard', availability: ['evenings'], created_at: '2026-11-10' },
    { role: 'mentor', sector: 'healthcare', availability: [], hours_per_month: '3-5', created_at: '2026-11-05' },
  ]

  it('uses the newest row for the same role', () => {
    expect(profileFromWaitlist('student', rows)).toEqual({
      table: 'student_profiles',
      fields: { sector: 'ict', skills_help: 'hard', availability_slots: ['evenings'] },
    })
  })

  it('turns mentor hours into the profile wording and skips empty lists', () => {
    expect(profileFromWaitlist('mentor', rows)).toEqual({
      table: 'mentor_profiles',
      fields: { sector: 'healthcare', availability_slots: null, availability: '3–5 hours a month' },
    })
  })

  it('gives nothing for other roles or without a row', () => {
    expect(profileFromWaitlist('company', [{ role: 'company', sector: 'ict' }])).toBeNull()
    expect(profileFromWaitlist('student', [])).toBeNull()
  })
})

describe('allowSearch', () => {
  it('allows a fixed number of searches per person per hour', () => {
    for (let i = 0; i < SEARCHES_PER_HOUR; i++) expect(allowSearch('busy-user', now)).toBe(true)
    expect(allowSearch('busy-user', now)).toBe(false)
    expect(allowSearch('other-user', now)).toBe(true)
    expect(allowSearch('busy-user', now + 61 * 60 * 1000)).toBe(true)
  })
})

describe('summarizeSupply', () => {
  it('counts students still looking and mentors with room, per niche', () => {
    const supply = summarizeSupply({
      students: [
        { id: 's1', sector: 'ict', niches: ['backend'] },
        { id: 's2', sector: 'ict', niches: ['backend'] },
        { id: 's3', sector: 'ict', niches: ['frontend'] },
      ],
      mentors: [
        { id: 'm1', sector: 'ict', niches: ['backend'], max_students: 1 },
        { id: 'm2', sector: 'ict', niches: ['frontend'], max_students: 2 },
        { id: 'm3', sector: 'ict', niches: ['backend'], listed: false },
      ],
      matches: [{ student_id: 's3', mentor_id: 'm1', status: 'active' }],
    }, { ict: { frontend: 'software', backend: 'software', mobile: 'software' } })
    expect(supply).toEqual([{
      sector: 'ict',
      students: 2,
      mentors: 1,
      niches: [{ niche: 'frontend', students: 0, mentors: 1 }, { niche: 'backend', students: 2, mentors: 0 }],
    }])
  })
})

describe('summarizeOverview', () => {
  it('counts match requests that have waited more than five days', () => {
    const summary = summarizeOverview({
      matches: [
        { status: 'proposed', created_at: daysAgo(6) },
        { status: 'proposed', created_at: daysAgo(2) },
        { status: 'active', created_at: daysAgo(30) },
      ],
    }, now)
    expect(summary.matches.waitingLong).toBe(1)
  })
})

describe('the API', () => {
  it('sends security headers and hides the framework', async () => {
    const response = await request(app).get('/api/health')
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) expect(response.headers[name.toLowerCase()]).toBe(value)
    expect(response.headers['x-powered-by']).toBeUndefined()
  })

  it('answers the new admin and matching routes only after a login', async () => {
    // Without the service-role key (as in tests) admin routes refuse before checking the login.
    expect([401, 503]).toContain((await request(app).get('/api/admin/supply')).status)
    expect((await request(app).post('/api/matching/00000000-0000-0000-0000-000000000000/respond')).status).toBe(401)
  })
})
