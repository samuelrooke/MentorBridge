import { Router } from 'express'
import { avatarUrls, loadMatchingData } from '../matchData.js'
import { mentorOptions, respondToMatch } from '../matching.js'
import { requireAuth } from '../middleware/auth.js'
import { supabaseAdmin } from '../supabase.js'

const router = Router()
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

router.use(requireAuth)
router.use((_req, res, next) => (supabaseAdmin ? next() : res.status(503).json({ error: 'Matching needs the server service-role key.' })))

const firstSentences = (text, max = 240) => {
  const clean = (text ?? '').trim()
  return clean.length > max ? `${clean.slice(0, max).replace(/\s+\S*$/, '')}…` : clean
}

// A student's top mentors to choose from, with the reasons. Only mentors who are listed and have room.
router.get('/options', async (req, res) => {
  if (req.profile?.role !== 'student') return res.status(403).json({ error: 'Only students choose a mentor.' })
  try {
    const { students, mentors, matches, profileOf } = await loadMatchingData({ studentId: req.user.id })
    const student = students[0]
    if (!student) return res.json({ options: [], needsProfile: true, hasOpenMatch: false })
    const hasOpenMatch = matches.some((m) => m.student_id === student.id && (m.status === 'active' || m.status === 'proposed'))
    const options = mentorOptions(student, mentors, matches)
    const mentorOf = new Map(mentors.map((m) => [m.id, m]))
    const urls = await avatarUrls(options.map((o) => profileOf.get(o.mentor_id)?.avatar_path))
    res.json({
      hasOpenMatch,
      needsProfile: !student.sector,
      options: options.map((option) => {
        const person = profileOf.get(option.mentor_id)
        const mentor = mentorOf.get(option.mentor_id)
        return {
          mentor_id: option.mentor_id,
          name: person?.full_name?.trim() || 'Mentor',
          bio: firstSentences(person?.bio),
          avatar_url: urls.get(person?.avatar_path) ?? null,
          sector: mentor?.sector ?? null,
          niches: mentor?.niches ?? [],
          score: option.score,
          reasons: option.reasons,
        }
      }),
    })
  } catch (error) {
    console.error('Mentor options failed:', error.message)
    res.status(500).json({ error: 'Could not load your mentor suggestions.' })
  }
})

// The student picks one of their options. The mentor then accepts or declines.
router.post('/choose', async (req, res) => {
  if (req.profile?.role !== 'student') return res.status(403).json({ error: 'Only students choose a mentor.' })
  const mentorId = req.body?.mentor_id
  if (!UUID.test(mentorId ?? '')) return res.status(400).json({ error: 'Choose a mentor.' })
  try {
    const { students, mentors, matches } = await loadMatchingData({ studentId: req.user.id })
    const student = students[0]
    if (!student) return res.status(400).json({ error: 'Fill in your profile first.' })
    const option = mentorOptions(student, mentors, matches).find((o) => o.mentor_id === mentorId)
    if (!option) return res.status(409).json({ error: 'This mentor is no longer available. Pick another one.' })
    const { data, error } = await supabaseAdmin.from('matches').insert({
      student_id: student.id,
      mentor_id: mentorId,
      status: 'proposed',
      proposed_by: 'student',
      match_score: option.score,
      match_reasons: option.reasons,
      student_accepted_at: new Date().toISOString(),
      created_by: req.user.id,
    }).select('id').single()
    if (error) throw new Error(error.message)
    res.status(201).json(data)
  } catch (error) {
    console.error('Choosing a mentor failed:', error.message)
    res.status(500).json({ error: 'Could not send your request. Try again.' })
  }
})

// Accept or decline a proposed match. Both have to accept before it becomes active.
router.post('/:id/respond', async (req, res) => {
  if (!UUID.test(req.params.id)) return res.status(400).json({ error: 'Unknown match.' })
  if (typeof req.body?.accept !== 'boolean') return res.status(400).json({ error: 'Say whether you accept.' })
  const { data: match, error } = await supabaseAdmin.from('matches')
    .select('id, student_id, mentor_id, status, student_accepted_at, mentor_accepted_at')
    .eq('id', req.params.id).maybeSingle()
  if (error) return res.status(500).json({ error: 'Could not load the match.' })
  const side = match?.student_id === req.user.id ? 'student' : match?.mentor_id === req.user.id ? 'mentor' : null
  if (!side) return res.status(404).json({ error: 'Unknown match.' })
  const result = respondToMatch(match, side, req.body.accept)
  if (result.error) return res.status(409).json({ error: result.error })
  const { data, error: updateError } = await supabaseAdmin.from('matches').update(result.update).eq('id', match.id).select('id, status').single()
  if (updateError) return res.status(500).json({ error: 'Could not save your answer.' })
  res.json(data)
})

export default router
