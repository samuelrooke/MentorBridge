import request from 'supertest'
import { describe, expect, it } from 'vitest'
import app from '../src/app.js'
import { summarizeMatchQuality } from '../src/adminStats.js'
import { daysUntilStart, filterPair, mentorOptions, nicheOverlap, respondToMatch, scorePair, suggestMatches } from '../src/matching.js'
import { ALL_NICHES, NICHES, nicheGroup } from '../src/sectors.js'

const now = Date.UTC(2026, 10, 29)

const lisa = {
  id: 's1', sector: 'ict', niches: ['backend'], skills_help: 'hard', availability_slots: ['evenings', 'weekends'], meeting_format: 'online',
  region: 'zuid-holland', languages: ['nl', 'en'], learning_goals: 'JavaScript, UX', internship_start: '2027-01-10',
}
const daan = {
  id: 'm1', sector: 'ict', niches: ['backend', 'cloud-devops'], skills_offer: 'both', availability_slots: ['evenings'], meeting_format: 'either',
  region: 'utrecht', languages: ['en'], expertise: 'javascript; user experience, Python', max_students: 2,
}

describe('filterPair', () => {
  it('lets a compatible pair through', () => {
    expect(filterPair(lisa, daan)).toBeNull()
  })

  it('stops full mentors, existing pairs, clashing formats, distant in-person pairs and missing languages', () => {
    expect(filterPair(lisa, daan, { load: 2 })).toMatch(/no room/)
    expect(filterPair(lisa, { ...daan, max_students: null }, { load: 2 })).toMatch(/no room/)
    expect(filterPair(lisa, daan, { taken: true })).toMatch(/Already/)
    expect(filterPair(lisa, { ...daan, meeting_format: 'in_person' })).toMatch(/online only/)
    expect(filterPair({ ...lisa, meeting_format: 'in_person' }, daan)).toMatch(/different regions/)
    expect(filterPair({ ...lisa, meeting_format: 'in_person' }, { ...daan, region: 'zuid-holland' })).toBeNull()
    expect(filterPair({ ...lisa, languages: ['fr'] }, daan)).toMatch(/language/)
  })

  it('does not exclude anyone for answers that are missing', () => {
    expect(filterPair({ id: 's2' }, { id: 'm2' })).toBeNull()
  })
})

describe('niches', () => {
  it('has unique niche ids, each in a group', () => {
    const ids = Object.values(NICHES).flatMap((niches) => Object.keys(niches))
    expect(new Set(ids).size).toBe(ids.length)
    expect(ALL_NICHES.size).toBe(ids.length)
    expect(nicheGroup('fullstack')).toBe('software')
  })

  it('gives full points for the same niche and half for a related one', () => {
    expect(nicheOverlap(['backend'], ['backend']).points).toBe(1)
    expect(nicheOverlap(['backend'], ['fullstack'])).toMatchObject({ points: 0.5, related: ['backend'] })
    expect(nicheOverlap(['backend'], ['nursing']).points).toBe(0)
  })
})

describe('scorePair', () => {
  it('adds up sector, niche, skills, topics, time and urgency, with a reason for each', () => {
    const result = scorePair(lisa, daan, now)
    // 30 sector + 15 niche + 15 skills + 10 for 2 topics + 8 for 1 of 2 slots + 10 for a start within 60 days.
    expect(result.score).toBe(88)
    expect(result.parts).toEqual({ sector: 30, niche: 15, skills: 15, topics: 10, availability: 8, urgency: 10 })
    expect(result.reasons).toEqual([
      'Same sector: ICT',
      'Same niche: backend',
      'Mentor helps with hard skills',
      '2 shared topics: javascript, user experience',
      'Both free on evenings',
      'Internship starts in about 42 days',
    ])
    expect(result.missing).toEqual([])
  })

  it('gives half the niche points for a related niche, and half the skill points for part of the need', () => {
    expect(scorePair({ niches: ['backend'] }, { niches: ['fullstack'] }, now).parts.niche).toBe(8)
    expect(scorePair({ skills_help: 'both' }, { skills_offer: 'soft' }, now).parts.skills).toBe(8)
  })

  it('lists missing answers and has no fit without sector, niche, skills or topics', () => {
    const result = scorePair({ sector: 'ict', availability_slots: ['evenings'] }, { availability_slots: ['evenings'] }, now)
    expect(result.fit).toBe(false)
    expect(result.missing).toEqual(['mentor sector', 'student niche', 'student skills'])
  })
})

describe('daysUntilStart', () => {
  it('uses the date, or the first day of the next chosen season', () => {
    expect(daysUntilStart({ internship_start: '2026-12-29' }, now)).toBe(30)
    expect(daysUntilStart({ internship_start_preference: 'spring' }, now)).toBe(92)
    expect(daysUntilStart({ internship_start_preference: 'autumn' }, now)).toBe(276)
    expect(daysUntilStart({}, now)).toBeNull()
  })
})

describe('suggestMatches', () => {
  it('sorts by score, then by the mentor with fewer students, and skips pairs that do not fit', () => {
    const busy = { ...daan, id: 'm2', max_students: 3 }
    const unrelated = { id: 'm3', sector: 'law', expertise: 'contracts' }
    const suggestions = suggestMatches([lisa], [busy, daan, unrelated], [{ student_id: 'x', mentor_id: 'm2', status: 'active' }], now)
    expect(suggestions.map((s) => [s.mentor_id, s.score, s.mentor_load])).toEqual([['m1', 88, 0], ['m2', 88, 1]])
  })
})

describe('mentorOptions', () => {
  const mentors = [daan, { ...daan, id: 'm2' }, { ...daan, id: 'm3' }, { ...daan, id: 'm4' }, { ...daan, id: 'm5', listed: false }]

  it('gives a student their top 3 listed mentors', () => {
    const options = mentorOptions(lisa, mentors, [], now)
    expect(options).toHaveLength(3)
    expect(options.map((o) => o.mentor_id)).not.toContain('m5')
  })

  it('gives nothing while the student has an open match', () => {
    expect(mentorOptions(lisa, mentors, [{ student_id: 's1', mentor_id: 'm9', status: 'proposed' }], now)).toEqual([])
    expect(mentorOptions(lisa, mentors, [{ student_id: 's1', mentor_id: 'm9', status: 'cancelled' }], now)).toHaveLength(3)
  })
})

describe('respondToMatch', () => {
  const proposed = { status: 'proposed', student_accepted_at: '2026-11-28T10:00:00Z', mentor_accepted_at: null }
  const at = '2026-11-29T10:00:00Z'

  it('activates the match when the second person accepts', () => {
    expect(respondToMatch(proposed, 'mentor', true, at).update).toEqual({ mentor_accepted_at: at, status: 'active' })
    expect(respondToMatch({ ...proposed, student_accepted_at: null }, 'mentor', true, at).update).toEqual({ mentor_accepted_at: at })
  })

  it('cancels on a decline, and refuses answers to matches that are not proposed', () => {
    expect(respondToMatch(proposed, 'mentor', false, at).update).toEqual({ status: 'cancelled', declined_at: at, declined_by_side: 'mentor' })
    expect(respondToMatch({ status: 'active' }, 'mentor', true, at).error).toBeTruthy()
  })
})

describe('summarizeMatchQuality', () => {
  it('groups matches by score and shows how they turned out', () => {
    const summary = summarizeMatchQuality({
      matches: [
        { id: 'a', match_score: 90, proposed_by: 'student' },
        { id: 'b', match_score: 88, proposed_by: 'admin', declined_at: '2026-11-01' },
        { id: 'c', match_score: 40, proposed_by: 'admin' },
        { id: 'd', match_score: null },
      ],
      reviews: [
        { match_id: 'a', took_place: true, rating: 5 },
        { match_id: 'a', took_place: true, rating: 4 },
        { match_id: 'c', took_place: false, rating: null },
      ],
      sessions: [{ match_id: 'a', starts_at: '2026-11-20T10:00:00Z' }, { match_id: 'a', starts_at: '2027-01-01T10:00:00Z' }],
    }, now)
    expect(summary.bands[0]).toMatchObject({ label: '85-100', matches: 2, declined: 50, sessions: 1, reviews: 2, averageRating: 4.5, noShows: 0, enough: false })
    expect(summary.bands[3]).toMatchObject({ label: '0-49', matches: 1, noShows: 100, averageRating: null })
    expect(summary.unscored).toBe(1)
    expect(summary.byOrigin).toEqual({ student: 1, admin: 2 })
  })
})

describe('matching routes', () => {
  it('need a login', async () => {
    expect((await request(app).get('/api/matching/options')).status).toBe(401)
    expect((await request(app).post('/api/matching/choose')).status).toBe(401)
  })
})
