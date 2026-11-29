// Match suggestions: filters first, then a score from 0 to 100 with the reasons behind it.
// A person always decides: the student picks from their top mentors, both accept, or the team matches by hand.
// The weights are starting guesses, to adjust with the "Match quality" tab once session reviews show what works.
import { nicheGroup, nicheLabel } from './sectors.js'

export const WEIGHTS = { sector: 30, niche: 15, skills: 15, topics: 15, availability: 15, urgency: 10 }
export const DEFAULT_MAX_STUDENTS = 2
// How many mentors a student sees to choose from.
export const OPTIONS_PER_STUDENT = 3

const SECTOR_LABELS = {
  ict: 'ICT', engineering: 'Engineering', construction: 'Construction', logistics: 'Logistics', healthcare: 'Healthcare',
  business: 'Business', finance: 'Finance', law: 'Law', education: 'Education', government: 'Government',
  media: 'Media', hospitality: 'Hospitality', other: 'Other',
}
const SLOT_LABELS = { weekdays: 'weekdays', evenings: 'evenings', weekends: 'weekends' }

// Different words for the same topic count as one.
const SYNONYMS = {
  ux: 'user experience', 'ux design': 'user experience', js: 'javascript', it: 'ict',
  'information technology': 'ict', programming: 'software development', coding: 'software development',
  cv: 'cv and applications', 'cv feedback': 'cv and applications', interviews: 'interview practice',
  'data analytics': 'data analysis', pm: 'project management', verpleegkunde: 'nursing', zorg: 'healthcare',
  werktuigbouwkunde: 'mechanical engineering', elektrotechniek: 'electrical engineering',
}

export function normaliseKeyword(value) {
  const plain = value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
  return SYNONYMS[plain] ?? plain
}

function collectKeywords(profile, fields) {
  return new Set(fields
    .flatMap((field) => String(profile?.[field] ?? '').split(/[,;|\n]+/))
    .map(normaliseKeyword)
    .filter(Boolean))
}

const list = (value) => (Array.isArray(value) ? value.filter(Boolean) : [])
const formats = (value) => (value === 'online' ? ['online'] : value === 'in_person' ? ['in_person'] : ['online', 'in_person'])
const isOpen = (match) => match.status === 'active' || match.status === 'proposed'

// Days until the student wants to start. A season counts from its first day (spring 1 March, summer 1 June, autumn 1 September).
export function daysUntilStart(student, now = Date.now()) {
  let start = null
  if (student?.internship_start) start = new Date(student.internship_start).getTime()
  else {
    const month = { spring: 2, summer: 5, autumn: 8 }[student?.internship_start_preference]
    if (month !== undefined) {
      const today = new Date(now)
      let candidate = Date.UTC(today.getUTCFullYear(), month, 1)
      if (candidate < now - 30 * 864e5) candidate = Date.UTC(today.getUTCFullYear() + 1, month, 1)
      start = candidate
    }
  }
  if (start === null || Number.isNaN(start)) return null
  return Math.round((start - now) / 864e5)
}

// Can this pair be matched at all? Returns the reason when not.
export function filterPair(student, mentor, context = {}) {
  const { load = 0, taken = false } = context
  if (taken) return 'Already matched'
  if (load >= (mentor.max_students ?? DEFAULT_MAX_STUDENTS)) return 'Mentor has no room for another student'
  const shared = formats(student.meeting_format).filter((format) => formats(mentor.meeting_format).includes(format))
  if (!shared.length) return 'One wants online only, the other in person only'
  if (shared.length === 1 && shared[0] === 'in_person' && student.region && mentor.region && student.region !== mentor.region) {
    return 'In person only, but in different regions'
  }
  const studentLanguages = list(student.languages)
  const mentorLanguages = list(mentor.languages)
  if (studentLanguages.length && mentorLanguages.length && !studentLanguages.some((language) => mentorLanguages.includes(language))) {
    return 'No shared language'
  }
  return null
}

// Same niche: full points. A related niche (same group, for example backend and full-stack): half.
export function nicheOverlap(studentNiches, mentorNiches) {
  const same = studentNiches.filter((niche) => mentorNiches.includes(niche))
  if (same.length) return { points: 1, same, related: [] }
  const mentorGroups = new Set(mentorNiches.map(nicheGroup).filter(Boolean))
  const related = studentNiches.filter((niche) => mentorGroups.has(nicheGroup(niche)))
  return { points: related.length ? 0.5 : 0, same, related }
}

// Score a pair that passed the filters. Every part adds points and a reason; missing answers are listed so the team can ask.
export function scorePair(student, mentor, now = Date.now()) {
  const reasons = []
  const missing = []
  const parts = {}
  let score = 0
  const add = (part, points) => { parts[part] = points; score += points }

  if (student.sector && mentor.sector) {
    if (student.sector === mentor.sector) {
      add('sector', WEIGHTS.sector)
      reasons.push(`Same sector: ${SECTOR_LABELS[student.sector] ?? student.sector}`)
    }
  } else missing.push(student.sector ? 'mentor sector' : 'student sector')

  const studentNiches = list(student.niches)
  const mentorNiches = list(mentor.niches)
  if (studentNiches.length && mentorNiches.length) {
    const niche = nicheOverlap(studentNiches, mentorNiches)
    if (niche.points) {
      add('niche', Math.round(WEIGHTS.niche * niche.points))
      reasons.push(niche.same.length
        ? `Same niche: ${niche.same.map(nicheLabel).join(', ')}`
        : `Related niche: ${niche.related.map(nicheLabel).join(', ')}`)
    }
  } else if (['ict', 'healthcare', 'engineering'].includes(student.sector)) {
    missing.push(studentNiches.length ? 'mentor niche' : 'student niche')
  }

  const need = student.skills_help
  const offer = mentor.skills_offer
  if (need && offer) {
    const covered = need === 'both' ? (offer === 'both' ? 1 : 0.5) : (offer === need || offer === 'both' ? 1 : 0)
    if (covered) {
      add('skills', Math.round(WEIGHTS.skills * covered))
      const what = { soft: 'soft skills', hard: 'hard skills', both: 'soft and hard skills' }[need]
      reasons.push(covered === 1 ? `Mentor helps with ${what}` : `Mentor helps with part of what the student needs (${what})`)
    }
  } else missing.push(need ? 'mentor skills' : 'student skills')

  const studentKeywords = collectKeywords(student, ['field_of_study', 'internship_type', 'interests', 'learning_goals'])
  const mentorKeywords = collectKeywords(mentor, ['expertise'])
  const keywords = [...studentKeywords].filter((keyword) => mentorKeywords.has(keyword))
  if (keywords.length) {
    add('topics', Math.min(WEIGHTS.topics, keywords.length * 5))
    reasons.push(`${keywords.length} shared ${keywords.length === 1 ? 'topic' : 'topics'}: ${keywords.join(', ')}`)
  }

  // Sector, niche, skills and topics say whether the mentor fits; time and urgency only order the pairs that do.
  const fit = score > 0

  const studentSlots = list(student.availability_slots)
  const mentorSlots = list(mentor.availability_slots)
  if (studentSlots.length && mentorSlots.length) {
    const overlap = studentSlots.filter((slot) => mentorSlots.includes(slot))
    if (overlap.length) {
      add('availability', Math.round(WEIGHTS.availability * overlap.length / studentSlots.length))
      reasons.push(`Both free on ${overlap.map((slot) => SLOT_LABELS[slot] ?? slot).join(' and ')}`)
    }
  } else missing.push(studentSlots.length ? 'mentor availability' : 'student availability')

  const days = daysUntilStart(student, now)
  if (days !== null) {
    add('urgency', days <= 60 ? WEIGHTS.urgency : days <= 120 ? Math.round(WEIGHTS.urgency * 0.6) : Math.round(WEIGHTS.urgency * 0.2))
    if (days <= 60) reasons.push(days < 0 ? 'Internship has already started' : `Internship starts in about ${days} days`)
  }

  return { score: Math.min(100, score), fit, parts, keywords, reasons, missing }
}

function mentorLoads(matches) {
  const load = new Map()
  for (const m of matches) if (isOpen(m)) load.set(m.mentor_id, (load.get(m.mentor_id) ?? 0) + 1)
  return load
}

// All pairs that pass the filters, best first. With equal scores, mentors with fewer students come first.
// `matches` are existing matches; only active and proposed ones count towards a mentor's load.
export function suggestMatches(students, mentors, matches = [], now = Date.now()) {
  const taken = new Set(matches.filter((m) => m.status !== 'cancelled').map((m) => `${m.student_id}:${m.mentor_id}`))
  const load = mentorLoads(matches)
  const suggestions = []
  for (const student of students) {
    for (const mentor of mentors) {
      const context = { load: load.get(mentor.id) ?? 0, taken: taken.has(`${student.id}:${mentor.id}`) }
      if (filterPair(student, mentor, context)) continue
      const { fit, ...result } = scorePair(student, mentor, now)
      if (!fit) continue
      suggestions.push({ student_id: student.id, mentor_id: mentor.id, mentor_load: context.load, ...result })
    }
  }
  return suggestions.sort((a, b) => b.score - a.score || a.mentor_load - b.mentor_load)
}

// The mentors a student can choose from: the best few listed mentors. Empty while the student has an open match.
export function mentorOptions(student, mentors, matches = [], now = Date.now()) {
  if (matches.some((m) => m.student_id === student.id && isOpen(m))) return []
  const listed = mentors.filter((mentor) => mentor.listed !== false)
  return suggestMatches([student], listed, matches, now).slice(0, OPTIONS_PER_STUDENT)
}

// What happens when someone answers a proposed match. Returns the fields to update.
export function respondToMatch(match, side, accept, now = new Date().toISOString()) {
  if (match.status !== 'proposed') return { error: 'This match is not waiting for an answer.' }
  if (!accept) return { update: { status: 'cancelled', declined_at: now, declined_by_side: side } }
  const update = { [`${side}_accepted_at`]: now }
  const studentDone = side === 'student' || Boolean(match.student_accepted_at)
  const mentorDone = side === 'mentor' || Boolean(match.mentor_accepted_at)
  if (studentDone && mentorDone) update.status = 'active'
  return { update }
}
