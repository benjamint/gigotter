// gigotter.com/sitemap.xml  →  rewritten here by vercel.json.
// Lists the public pages, published case studies and every live gig, so search engines find new gigs quickly.
import { SEO_DEFAULTS, SITE } from '../src/lib/seoDefaults.js'

export const config = { runtime: 'edge' }

async function rows<T>(path: string): Promise<T[]> {
  const url = process.env.VITE_SUPABASE_URL, key = process.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) return []
  try {
    const r = await fetch(`${url}/rest/v1/${path}`, { headers: { apikey: key, Authorization: `Bearer ${key}` } })
    return r.ok ? ((await r.json()) as T[]) : []
  } catch { return [] }
}

export default async function handler() {
  const now = new Date().toISOString()
  const [gigs, hidden, cases] = await Promise.all([
    rows<{ id: string; created_at: string }>(`listings?select=id,created_at&status=eq.live&expires_at=gt.${encodeURIComponent(now)}&order=created_at.desc&limit=500`),
    rows<{ path: string }>('seo_pages?select=path&noindex=eq.true'),
    rows<{ slug: string; updated_at: string }>('case_studies?select=slug,updated_at&published=eq.true&limit=200'),
  ])
  const skip = new Set(hidden.map((h) => h.path))
  const pages = SEO_DEFAULTS.filter((p) => !skip.has(p.path) && !['/privacy', '/terms'].includes(p.path))
  const prio: Record<string, string> = { '/': '1.0', '/field-work': '0.9', '/pricing': '0.8', '/earn': '0.8', '/validate': '0.9', '/research': '0.9', '/community': '0.7', '/case-studies': '0.7', '/gigs': '0.9' }
  const url = (loc: string, extra = '') => `  <url><loc>${loc}</loc>${extra}</url>`
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[
    ...pages.map((p) => url(`${SITE}${p.path}`, `<changefreq>${p.path === '/gigs' ? 'daily' : 'weekly'}</changefreq><priority>${prio[p.path] ?? (p.path.startsWith('/research/') ? '0.8' : '0.5')}</priority>`)),
    url(`${SITE}/privacy`, '<priority>0.2</priority>'), url(`${SITE}/terms`, '<priority>0.2</priority>'),
    ...cases.map((c) => url(`${SITE}/case-studies/${c.slug}`, `<lastmod>${c.updated_at.slice(0, 10)}</lastmod><priority>0.6</priority>`)),
    ...gigs.map((g) => url(`${SITE}/gigs/${g.id}`, `<lastmod>${g.created_at.slice(0, 10)}</lastmod><priority>0.8</priority>`)),
  ].join('\n')}
</urlset>`
  return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400' } })
}
