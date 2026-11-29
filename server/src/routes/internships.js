import { Router } from 'express'
import { SECTOR_KEYWORDS, parseSearch, searchInternships } from '../internships.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

// Searches per person per hour. Repeated searches come from the cache and don't count against Adzuna,
// but this stops one account from using up the shared quota.
export const SEARCHES_PER_HOUR = 30
const searches = new Map()
export function allowSearch(userId, now = Date.now()) {
  const recent = (searches.get(userId) ?? []).filter((at) => now - at < 60 * 60 * 1000)
  if (recent.length >= SEARCHES_PER_HOUR) {
    searches.set(userId, recent)
    return false
  }
  recent.push(now)
  searches.set(userId, recent)
  return true
}

// Admins and mentors only: mentors look for leads for the student they mentor.
router.use(requireAuth, requireRole('admin', 'mentor'))

// The default keywords per sector, so the page can show and edit them.
router.get('/keywords', (_req, res) => res.json(SECTOR_KEYWORDS))

router.get('/', async (req, res) => {
  const appId = process.env.ADZUNA_APP_ID
  const appKey = process.env.ADZUNA_APP_KEY
  if (!appId || !appKey) {
    return res.status(503).json({ error: 'The internship search is not set up yet: the server needs ADZUNA_APP_ID and ADZUNA_APP_KEY.' })
  }
  const search = parseSearch(req.query)
  if (search.error) return res.status(400).json({ error: search.error })
  if (!allowSearch(req.user.id)) return res.status(429).json({ error: 'You have searched a lot in the last hour. Try again later.' })
  try {
    res.json({ ...(await searchInternships(search, { appId, appKey })), keywords: search.keywords })
  } catch (error) {
    console.error('Internship search failed:', error.message)
    res.status(502).json({ error: 'The job search service did not answer. Try again in a minute.' })
  }
})

export default router
