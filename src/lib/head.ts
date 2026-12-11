/**
 * Page title, description and search settings for the page being shown. The server writes these into the HTML
 * for public pages (api/page.ts); this keeps them right as people move around the app without a reload.
 */
import { PRIVATE_PATHS, SITE, seoFor, type SeoPage } from './seoDefaults'

let rows: Omit<SeoPage, 'label'>[] = []
/** Admin › SEO overrides, loaded once (see Layout). */
export const setSeoRows = (r: Omit<SeoPage, 'label'>[]) => { rows = r }

function meta(attr: 'name' | 'property', key: string, value: string | null) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (value == null) { el?.remove(); return }
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el) }
  el.content = value
}
function canonical(href: string | null) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!href) { el?.remove(); return }
  if (!el) { el = document.createElement('link'); el.rel = 'canonical'; document.head.appendChild(el) }
  el.href = href
}

export function setHead(h: { title: string; description?: string; path?: string; noindex?: boolean }) {
  document.title = h.title
  if (h.description) { meta('name', 'description', h.description); meta('property', 'og:description', h.description) }
  meta('property', 'og:title', h.title)
  meta('name', 'robots', h.noindex ? 'noindex' : null)
  canonical(h.path && !h.noindex ? `${SITE}${h.path}` : null)
}

/** Head for a route. Gig pages set their own once the gig loads. */
export function headForPath(path: string) {
  const clean = path.length > 1 ? path.replace(/\/+$/, '') : path
  if (PRIVATE_PATHS.some((p) => clean === p.replace(/\/$/, '') || clean.startsWith(p.endsWith('/') ? p : `${p}/`))) {
    return setHead({ title: 'Gigotter', noindex: true })
  }
  if (/^\/(gigs|case-studies)\/[^/]+$/.test(clean)) return
  const s = seoFor(clean, rows)
  if (s) setHead({ title: s.title, description: s.description, path: clean, noindex: s.noindex })
  else setHead({ title: 'Gigotter: get paid for small jobs in Ghana', path: clean })
}
