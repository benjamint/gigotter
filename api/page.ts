// Public pages (/, /earn, /field-work, /pricing, /validate, /case-studies[/<slug>], /gigs, /gigs/<id>, /rewards, /signup, /privacy, /terms) are rewritten here
// by vercel.json. It serves the normal app page with that page's own title, description, link-preview tags and
// structured data written into the HTML, so Google, Bing and link previews see them without running JavaScript.
// Titles and descriptions come from Admin › SEO (table seo_pages), falling back to src/lib/seoDefaults.ts.
// If anything goes wrong it serves the plain app page, so the site never breaks because of this.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { SEO_DEFAULTS, SITE, orgJsonLd, seoFor, type SeoPage, type SeoSettings } from '../src/lib/seoDefaults.js'
import { COVER, describe, esc, liveGig, type Gig } from './_gig.js'

const PAGES = new Set(SEO_DEFAULTS.map((p) => p.path))
type CaseRow = { slug: string; title: string; client: string | null; summary: string; cover_url: string | null; created_at: string; updated_at: string }

let shell: string | null = null
async function appShell(origin: string): Promise<string> {
  if (shell) return shell
  for (const f of ['dist/app.html', 'dist/index.html']) {
    try { shell = readFileSync(join(process.cwd(), f), 'utf8'); return shell } catch { /* try next */ }
  }
  const r = await fetch(`${origin}/app.html`)
  shell = await r.text()
  return shell
}

async function fromDb<T>(path: string): Promise<T[]> {
  const url = process.env.VITE_SUPABASE_URL, key = process.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) return []
  try {
    const r = await fetch(`${url}/rest/v1/${path}`, { headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(2500) })
    return r.ok ? ((await r.json()) as T[]) : []
  } catch { return [] }
}

/** schema.org JobPosting, so live gigs can show up in Google's job search. */
function jobJsonLd(g: Gig) {
  const cash = g.currency !== 'PTS'
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: g.title,
    description: `<p>${esc(g.summary ?? '')}</p>${g.description ? `<p>${esc(g.description).replace(/\n+/g, '</p><p>')}</p>` : ''}`,
    datePosted: (g.created_at ?? new Date().toISOString()).slice(0, 10),
    validThrough: g.expires_at,
    employmentType: ['CONTRACTOR', 'PART_TIME'],
    hiringOrganization: { '@type': 'Organization', name: g.client_name || 'Gigotter', sameAs: SITE },
    directApply: true,
    ...(g.is_remote
      ? { jobLocationType: 'TELECOMMUTE', applicantLocationRequirements: { '@type': 'Country', name: 'Ghana' } }
      : { jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: (g.location || 'Accra').split(/[—,·-]/)[0].trim(), addressCountry: 'GH' } } }),
    ...(cash ? { baseSalary: { '@type': 'MonetaryAmount', currency: g.currency, value: { '@type': 'QuantitativeValue', value: g.rate, unitText: g.pay_model === 'fixed' ? 'TOTAL' : 'PIECE' } } } : {}),
  }
}

function setMeta(html: string, attr: 'name' | 'property', key: string, value: string) {
  const tag = `<meta ${attr}="${key}" content="${esc(value)}" />`
  const re = new RegExp(`<meta ${attr}="${key.replace(/[:.]/g, '\\$&')}" content="[^"]*"\\s*/?>`)
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', `    ${tag}\n  </head>`)
}

export default async function handler(req: any, res: any) {
  const origin = `https://${req.headers['x-forwarded-host'] || req.headers.host || 'gigotter.com'}`
  const raw = String((req.query && req.query.path) || '/')
  const path = raw === '' ? '/' : raw.startsWith('/') ? raw : `/${raw}`
  let html = ''
  try {
    html = await appShell(origin)
    const gigId = path.match(/^\/gigs\/([0-9a-f-]{36})$/i)?.[1] ?? null
    const caseSlug = path.match(/^\/case-studies\/([a-z0-9-]{3,80})$/)?.[1] ?? null
    const [rows, settingsRows, gig, cases] = await Promise.all([
      fromDb<SeoPage>('seo_pages?select=path,title,description,keywords,noindex'),
      fromDb<SeoSettings>('seo_settings?select=*&id=eq.1'),
      gigId ? liveGig(gigId) : Promise.resolve(null),
      caseSlug ? fromDb<CaseRow>(`case_studies?select=slug,title,client,summary,cover_url,created_at,updated_at&published=eq.true&slug=eq.${caseSlug}`) : Promise.resolve([] as CaseRow[]),
    ])
    const cs = cases[0] ?? null
    const settings = settingsRows[0] ?? {}
    const fallback = path.startsWith('/case-studies') ? '/case-studies' : path.startsWith('/research') ? '/research' : '/gigs'
    const page = gig || cs ? null : seoFor(PAGES.has(path) ? path : fallback, rows)
    const title = gig ? `${gig.title} | ${gig.currency === 'PTS' ? 'Gig' : 'Paid gig'} in Ghana · Gigotter`
      : cs ? `${cs.title} | Gigotter case study` : page!.title
    const description = gig ? `${gig.summary ? `${gig.summary} ` : ''}${describe(gig)}`.slice(0, 300) : cs ? cs.summary : page!.description
    const canonical = `${SITE}${gig ? `/gigs/${gig.id}` : cs ? `/case-studies/${cs.slug}` : path === '/' ? '/' : path}`
    const image = gig ? `${SITE}${gig.cover_url ? `/g/${gig.id}/image` : COVER[gig.type] || COVER.other}`
      : cs?.cover_url ? (cs.cover_url.startsWith('/') ? `${SITE}${cs.cover_url}` : cs.cover_url) : `${SITE}/og-default.jpg`

    html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    html = setMeta(html, 'name', 'description', description)
    if (page?.keywords) html = setMeta(html, 'name', 'keywords', page.keywords)
    html = setMeta(html, 'property', 'og:title', title)
    html = setMeta(html, 'property', 'og:description', description)
    html = setMeta(html, 'property', 'og:url', canonical)
    html = setMeta(html, 'property', 'og:image', image)
    html = setMeta(html, 'property', 'og:locale', 'en_GH')
    if (settings.google_verification) html = setMeta(html, 'name', 'google-site-verification', settings.google_verification)
    if (settings.bing_verification) html = setMeta(html, 'name', 'msvalidate.01', settings.bing_verification)
    if (page?.noindex || (path.startsWith('/gigs/') && !gig) || (path.startsWith('/case-studies/') && !cs) || (path.startsWith('/research/') && !PAGES.has(path))) html = setMeta(html, 'name', 'robots', 'noindex')

    const ld: object[] = [orgJsonLd(settings)]
    if (path === '/') ld.push({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Gigotter', url: SITE })
    if (gig) ld.push(jobJsonLd(gig))
    if (cs) ld.push({
      '@context': 'https://schema.org', '@type': 'Article', headline: cs.title, description: cs.summary,
      datePublished: cs.created_at, dateModified: cs.updated_at, image, url: canonical,
      author: { '@type': 'Organization', name: 'Gigotter', url: SITE }, publisher: { '@type': 'Organization', name: 'Gigotter', logo: { '@type': 'ImageObject', url: `${SITE}/icon-512.png` } },
    })
    const extra = `    <link rel="canonical" href="${esc(canonical)}" />\n`
      + ld.map((x) => `    <script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>\n`).join('')
    html = html.replace('</head>', `${extra}  </head>`)

    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400')
    res.status(200).send(html)
  } catch {
    // never break the site: serve the app as it is
    try { if (!html) html = await appShell(origin) } catch { /* below */ }
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60')
    res.status(html ? 200 : 503).send(html || '<!doctype html><title>Gigotter</title><p>Please refresh the page.</p>')
  }
}

