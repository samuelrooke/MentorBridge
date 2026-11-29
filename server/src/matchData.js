import { supabaseAdmin } from './supabase.js'

// The profile answers the match score uses (server/src/matching.js).
export const STUDENT_COLUMNS = 'id, sector, niches, skills_help, availability_slots, meeting_format, region, languages, field_of_study, internship_type, interests, learning_goals, internship_start, internship_start_preference'
export const MENTOR_COLUMNS = 'id, sector, niches, skills_offer, availability_slots, meeting_format, region, languages, max_students, listed, expertise'

// Students and mentors whose account still has that role (answers can stay behind when a role changes), and all matches.
export async function loadMatchingData({ studentId } = {}) {
  const studentQuery = supabaseAdmin.from('student_profiles').select(STUDENT_COLUMNS)
  const [students, mentors, matches, profiles] = await Promise.all([
    studentId ? studentQuery.eq('id', studentId) : studentQuery,
    supabaseAdmin.from('mentor_profiles').select(MENTOR_COLUMNS),
    supabaseAdmin.from('matches').select('id, student_id, mentor_id, status'),
    supabaseAdmin.from('profiles').select('id, role, full_name, email, bio, avatar_path').in('role', ['student', 'mentor']),
  ])
  const error = students.error || mentors.error || matches.error || profiles.error
  if (error) throw new Error(error.message)
  const profileOf = new Map(profiles.data.map((p) => [p.id, p]))
  return {
    students: students.data.filter((s) => profileOf.get(s.id)?.role === 'student'),
    mentors: mentors.data.filter((m) => profileOf.get(m.id)?.role === 'mentor'),
    matches: matches.data,
    profileOf,
  }
}

// Short-lived links to profile photos (the avatars bucket is private).
export async function avatarUrls(paths) {
  const wanted = [...new Set(paths.filter(Boolean))]
  if (!wanted.length) return new Map()
  const { data } = await supabaseAdmin.storage.from('avatars').createSignedUrls(wanted, 60 * 60)
  return new Map((data ?? []).filter((item) => item.signedUrl).map((item) => [item.path, item.signedUrl]))
}
