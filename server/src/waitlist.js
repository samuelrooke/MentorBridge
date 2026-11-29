import { supabaseAdmin } from './supabase.js'

// When someone from the waiting list creates an account, their waiting list answers start their profile,
// so they don't have to answer the same questions twice. Only answers that use the same lists move over.
// The waiting list row itself stays as it is (it is deleted with the rest at the end of the project).

const HOURS = { '1-2': '1–2 hours a month', '3-5': '3–5 hours a month', '6-10': '6–10 hours a month', '10+': 'More than 10 hours a month' }

// The profile fields to fill in from the latest waiting list row with the same role, or null.
export function profileFromWaitlist(role, rows = []) {
  const row = rows
    .filter((r) => r.role === role)
    .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))[0]
  if (!row) return null
  const slots = Array.isArray(row.availability) && row.availability.length ? row.availability : null
  if (role === 'student') {
    const fields = { sector: row.sector ?? null, skills_help: row.skills_help ?? null, availability_slots: slots }
    return Object.values(fields).some(Boolean) ? { table: 'student_profiles', fields } : null
  }
  if (role === 'mentor') {
    const fields = { sector: row.sector ?? null, availability_slots: slots, availability: HOURS[row.hours_per_month] ?? null }
    return Object.values(fields).some(Boolean) ? { table: 'mentor_profiles', fields } : null
  }
  return null
}

// Fills in the new account's profile. Never fails the sign-up: at worst the person answers the questions again.
export async function carryOverWaitlist(userId, email, role) {
  try {
    const { data } = await supabaseAdmin.from('pilot_requests')
      .select('role, sector, availability, skills_help, hours_per_month, created_at')
      .eq('email', email)
    const profile = profileFromWaitlist(role, data ?? [])
    if (!profile) return false
    const fields = Object.fromEntries(Object.entries(profile.fields).filter(([, value]) => value !== null))
    const { error } = await supabaseAdmin.from(profile.table).upsert({ id: userId, ...fields })
    return !error
  } catch {
    return false
  }
}
