// Internship leads from the Adzuna job search API (https://developer.adzuna.com), for admins and mentors.
// LinkedIn and Indeed don't allow scraping, so we use an API that lets us search its listings.
// MentorBridge is not a job board: this is a tool for the team and mentors, not a page for students.

export const COUNTRIES = ['nl', 'be']

// Words that mark a listing as an internship (Dutch, English, French).
export const INTERNSHIP_TERMS = ['stage', 'stagiair', 'stagiaire', 'stagair', 'internship', 'afstudeerstage', 'meewerkstage', 'werkstudent', 'traineeship']

// Keywords per sector (the same sector list as the profiles and the waiting list). Mentors can change them per search.
export const SECTOR_KEYWORDS = {
  ict: ['software', 'developer', 'ict', 'data', 'programmeur', 'devops', 'cyber', 'web', 'cloud'],
  engineering: ['engineer', 'engineering', 'werktuigbouw', 'elektrotechniek', 'mechanical', 'technisch', 'process', 'r&d'],
  construction: ['bouw', 'construction', 'civiele', 'werkvoorbereider', 'uitvoerder', 'architect', 'infra'],
  logistics: ['logistiek', 'logistics', 'supply chain', 'warehouse', 'transport', 'planning', 'inkoop'],
  healthcare: ['zorg', 'healthcare', 'verpleging', 'apotheek', 'pharmacy', 'medisch', 'care', 'fysiotherapie'],
  business: ['marketing', 'sales', 'business', 'hr', 'communicatie', 'communication', 'management', 'project'],
  finance: ['finance', 'financieel', 'accounting', 'controller', 'audit', 'boekhouding', 'administratie', 'fiscaal'],
  law: ['juridisch', 'legal', 'law', 'advocaat', 'notaris', 'compliance', 'jurist'],
  education: ['onderwijs', 'education', 'docent', 'leraar', 'pedagogiek', 'teaching', 'kinderopvang'],
  government: ['gemeente', 'overheid', 'government', 'beleid', 'policy', 'ministerie', 'provincie'],
  media: ['media', 'design', 'content', 'video', 'ux', 'grafisch', 'journalistiek', 'social media'],
  hospitality: ['hospitality', 'horeca', 'hotel', 'event', 'toerisme', 'tourism', 'restaurant'],
  other: [],
}

const clean = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '')
const plain = (value) => String(value ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
const lower = (value) => plain(value).toLocaleLowerCase()
const hasWord = (text, word) => new RegExp(`(^|[^\\p{L}\\p{N}])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^\\p{L}\\p{N}]|$)`, 'u').test(text)

// Turns the query string into search options, or { error }.
export function parseSearch(query) {
  const country = COUNTRIES.includes(query?.country) ? query.country : 'nl'
  const sector = Object.hasOwn(SECTOR_KEYWORDS, query?.sector) ? query.sector : ''
  const where = clean(query?.where, 80)
  const distance = [10, 25, 50, 100].includes(Number(query?.distance)) ? Number(query.distance) : 25
  const page = Math.min(Math.max(Number.parseInt(query?.page, 10) || 1, 1), 5)
  const keywords = clean(query?.keywords, 300)
    .split(',')
    .map((keyword) => keyword.trim().toLocaleLowerCase())
    .filter((keyword) => keyword && keyword.length <= 40)
    .slice(0, 15)
  const finalKeywords = keywords.length ? keywords : (SECTOR_KEYWORDS[sector] ?? [])
  if (!finalKeywords.length) return { error: 'Choose a sector or enter at least one keyword.' }
  return { country, sector, where, distance, page, keywords: finalKeywords }
}

// The Adzuna request: listings with the word "stage" (used in Dutch and French internship ads) and at least one keyword.
// Adzuna allows only one "any of these" list per search, so the other internship words are checked here afterwards.
export function buildAdzunaUrl({ country, where, distance, page, keywords }, { appId, appKey }) {
  const params = new URLSearchParams({
    app_id: appId,
    app_key: appKey,
    results_per_page: '50',
    what: 'stage',
    what_or: keywords.join(' '),
    max_days_old: '60',
    sort_by: 'date',
    'content-type': 'application/json',
  })
  if (where) {
    params.set('where', where)
    params.set('distance', String(distance))
  }
  return `https://api.adzuna.com/v1/api/jobs/${country}/search/${page}?${params}`
}

// Keeps listings that look like internships. Adzuna already checked the keywords against the full ad (we only get a
// preview), so the keywords found here only decide the order: a keyword in the title counts most.
export function rankListings(results, keywords) {
  return (results ?? [])
    .map((job) => {
      const title = lower(job.title)
      const text = `${title} ${lower(job.description)} ${lower(job.category?.label)}`
      const isInternship = INTERNSHIP_TERMS.some((term) => hasWord(text, term))
      const found = keywords.filter((keyword) => hasWord(text, keyword))
      const inTitle = keywords.filter((keyword) => hasWord(title, keyword)).length
      return {
        id: String(job.id ?? job.redirect_url),
        title: plain(job.title),
        company: plain(job.company?.display_name) || null,
        location: plain(job.location?.display_name) || null,
        created: job.created ?? null,
        url: job.redirect_url,
        snippet: plain(job.description).slice(0, 240),
        keywords: found,
        relevance: found.length + inTitle * 2,
        isInternship,
      }
    })
    .filter((job) => job.isInternship && /^https:\/\//.test(job.url ?? ''))
    .sort((a, b) => b.relevance - a.relevance || String(b.created).localeCompare(String(a.created)))
    .map((job) => {
      const listing = { ...job }
      delete listing.isInternship
      delete listing.relevance
      return listing
    })
}

// Results are kept for 30 minutes, so the same search doesn't use up the API's free limit.
const cache = new Map()
const CACHE_MS = 30 * 60 * 1000

export async function searchInternships(search, credentials, fetchImpl = fetch) {
  const url = buildAdzunaUrl(search, credentials)
  const key = `${search.country}|${search.where.toLowerCase()}|${search.distance}|${search.page}|${search.keywords.join(',')}`
  let entry = cache.get(key)
  if (!entry || Date.now() - entry.at > CACHE_MS) {
    const response = await fetchImpl(url, { headers: { accept: 'application/json' } })
    if (!response.ok) throw new Error(`Adzuna answered ${response.status}`)
    const body = await response.json()
    entry = { at: Date.now(), results: body.results ?? [], total: body.count ?? 0 }
    cache.set(key, entry)
    if (cache.size > 200) cache.delete(cache.keys().next().value)
  }
  return { listings: rankListings(entry.results, search.keywords), scanned: entry.results.length, total: entry.total }
}
