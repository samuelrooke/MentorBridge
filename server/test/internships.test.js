import request from 'supertest'
import { describe, expect, it } from 'vitest'
import app from '../src/app.js'
import { buildAdzunaUrl, parseSearch, rankListings, searchInternships } from '../src/internships.js'

const job = (id, title, description, extra = {}) => ({
  id, title, description, redirect_url: `https://www.adzuna.nl/details/${id}`,
  company: { display_name: 'Acme' }, location: { display_name: 'Den Haag' }, created: '2026-11-20T10:00:00Z', ...extra,
})

describe('parseSearch', () => {
  it('uses the sector keywords unless the mentor enters their own', () => {
    expect(parseSearch({ sector: 'ict' }).keywords).toContain('software')
    expect(parseSearch({ sector: 'ict', keywords: 'React,  Node ,' }).keywords).toEqual(['react', 'node'])
  })

  it('falls back to safe defaults and needs a sector or keywords', () => {
    expect(parseSearch({ sector: 'ict', country: 'us', distance: '7', page: '99' })).toMatchObject({ country: 'nl', distance: 25, page: 5 })
    expect(parseSearch({ sector: 'other' }).error).toMatch(/keyword/)
    expect(parseSearch({}).error).toBeTruthy()
  })
})

describe('buildAdzunaUrl', () => {
  it('asks for internships in the chosen country and place', () => {
    const url = new URL(buildAdzunaUrl({ country: 'be', where: 'Gent', distance: 10, page: 2, keywords: ['data', 'software'] }, { appId: 'id', appKey: 'key' }))
    expect(url.pathname).toBe('/v1/api/jobs/be/search/2')
    expect(url.searchParams.get('where')).toBe('Gent')
    expect(url.searchParams.get('distance')).toBe('10')
    expect(url.searchParams.get('what')).toBe('stage')
    expect(url.searchParams.get('what_or')).toBe('data software')
  })
})

describe('rankListings', () => {
  it('keeps internships with a safe link, keyword in the title first', () => {
    const results = [
      job(1, 'Stage marketing', 'Help ons team met <b>content</b>.'),
      job(2, 'Senior software developer', 'Vaste baan voor een developer.'),
      job(3, 'Afstudeerstage data', 'Software en data voor logistiek.'),
      job(4, 'Stagiair backend', 'Je werkt aan onze software.'),
      job(5, 'Internship', 'Software role', { redirect_url: 'javascript:alert(1)' }),
    ]
    const listings = rankListings(results, ['software', 'data'])
    expect(listings.map((l) => l.id)).toEqual(['3', '4', '1'])
    expect(listings[0]).toMatchObject({ title: 'Afstudeerstage data', company: 'Acme', keywords: ['software', 'data'] })
    expect(listings[0]).not.toHaveProperty('relevance')
  })
})

describe('searchInternships', () => {
  it('calls the API once per search and reuses the answer', async () => {
    let calls = 0
    const fakeFetch = async () => {
      calls += 1
      return { ok: true, json: async () => ({ count: 1, results: [job(9, 'Stage software', 'Bij ons team')] }) }
    }
    const search = { country: 'nl', where: 'Delft', distance: 25, page: 1, keywords: ['software'] }
    const first = await searchInternships(search, { appId: 'a', appKey: 'b' }, fakeFetch)
    const again = await searchInternships(search, { appId: 'a', appKey: 'b' }, fakeFetch)
    await searchInternships({ ...search, keywords: ['data'] }, { appId: 'a', appKey: 'b' }, fakeFetch)
    expect(first.listings).toHaveLength(1)
    expect(again.listings).toEqual(first.listings)
    expect(calls).toBe(2)
  })
})

describe('GET /api/internships', () => {
  it('needs a login', async () => {
    expect((await request(app).get('/api/internships?sector=ict')).status).toBe(401)
  })
})
