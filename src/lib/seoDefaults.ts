/**
 * Suggested search titles and descriptions for each public page, written for people searching in Ghana
 * (especially businesses). Admins can change them in Admin › SEO; these are the starting point and the fallback.
 * Shared by the website and the server functions in /api, so keep it free of browser-only code.
 */
import { METHODS } from './methods.js'

export interface SeoPage { path: string; label: string; title: string; description: string; keywords: string; noindex?: boolean }

export const SITE = 'https://gigotter.com'

export const SEO_DEFAULTS: SeoPage[] = [
  {
    path: '/', label: 'Home',
    title: 'Idea validation & field work in Ghana | Gigotter',
    description: 'Test your idea with the right people before you build it, or get customers signed up, surveys done and shops checked anywhere in Ghana. Proof and results, pay only for real work.',
    keywords: 'idea validation Ghana, focus groups Accra, user testing Ghana, field agents Ghana, market research Ghana, startup validation Africa',
  },
  {
    path: '/validate', label: 'Idea validation',
    title: 'Validate your startup idea with real people in Ghana | Gigotter',
    description: 'Focus groups, design thinking workshops, app testing and interviews with the exact people you want to reach in Ghana. Recordings, findings and next steps, before you build.',
    keywords: 'idea validation Ghana, focus group Accra, user research Ghana, usability testing Ghana, design thinking workshop Accra, test my app Ghana, Gen Z research Ghana, startup validation Africa',
  },
  {
    path: '/field-work', label: 'Field work',
    title: 'Hire field agents & do market research in Ghana | Gigotter',
    description: 'Get customers signed up, surveys done and shops visited across Ghana: Accra, Kumasi, Takoradi, Tamale and more. Verified agents, GPS-checked proof, pay only for results.',
    keywords: 'hire field agents Ghana, market research company Ghana, survey data collection Accra, customer onboarding agents, focus groups Ghana, mystery shopping Ghana, brand activation Accra, retail audit Ghana',
  },
  {
    path: '/earn', label: 'Earn (home)',
    title: 'Earn money doing small jobs in Ghana | Gigotter',
    description: 'Do paid gigs for real businesses: surveys, customer sign-ups, focus groups and interviews. Get verified in 5 minutes and get paid to MoMo.',
    keywords: 'earn money Ghana, part-time jobs Ghana, student jobs Ghana, side hustle Ghana, paid gigs Accra',
  },
  {
    path: '/gigs', label: 'Open gigs',
    title: 'Paid gigs & part-time jobs in Ghana | Gigotter',
    description: 'Find paid small jobs from real businesses in Ghana: surveys, customer sign-ups, focus groups and interviews. Get verified in 5 minutes and get paid to MoMo.',
    keywords: 'part-time jobs Ghana, paid gigs Accra, student jobs Ghana, earn money online Ghana, side hustle Ghana, jobs in Kumasi',
  },
  {
    path: '/pricing', label: 'Pricing',
    title: 'Pricing: field work & research in Ghana | Gigotter',
    description: 'Tell us what you need done (sign-ups, surveys, store checks, interviews) and where in Ghana. We reply with a plan and a price within one working day.',
    keywords: 'field work quote Ghana, outsource surveys Ghana, data collection services Ghana, hire promoters Accra',
  },
  {
    path: '/rewards', label: 'Rewards',
    title: 'Rewards: swap Gigotter points for airtime & data',
    description: 'Earn Gigotter points every day you log in and on points gigs, then swap them for airtime, data bundles and Gigotter merch.',
    keywords: 'free airtime Ghana, earn data bundles, Gigotter points',
  },
  {
    path: '/signup', label: 'Sign up',
    title: 'Join Gigotter: get paid for small jobs in Ghana',
    description: 'Sign up in 2 minutes, get verified with your Ghana Card, and start doing paid gigs for real businesses. Paid to mobile money.',
    keywords: 'sign up Gigotter, gig jobs Ghana, earn money Ghana',
  },
  {
    path: '/research', label: 'Research',
    title: 'User & market research in Ghana | Gigotter',
    description: 'User interviews, usability testing, concept testing, discovery, surveys, creative testing and pricing research with the right people across Ghana.',
    keywords: 'user research Ghana, market research Ghana, UX research Accra, research company Ghana, qualitative research Ghana, quantitative research Ghana',
  },
  ...METHODS.map((m) => ({ path: `/research/${m.slug}`, label: `Research · ${m.name}`, title: m.seoTitle, description: m.seoDescription, keywords: m.keywords })),
  {
    path: '/community', label: 'Our community',
    title: 'Get paid for your opinion in Ghana | Join Gigotter',
    description: 'Students, workers, traders, parents and professionals across Ghana get paid to MoMo for focus groups, interviews, surveys, app tests and small jobs.',
    keywords: 'paid surveys Ghana, paid focus groups Accra, earn money Ghana, get paid for opinion Ghana, student jobs Ghana, research participant Ghana',
  },
  {
    path: '/case-studies', label: 'Case studies',
    title: 'Case studies: field work & idea validation in Ghana | Gigotter',
    description: 'Real projects from Gigotter: customers signed up, surveys run and ideas tested with real people across Ghana, and what came out of them.',
    keywords: 'Gigotter case studies, market research Ghana results, focus group case study Ghana',
  },
  { path: '/privacy', label: 'Privacy', title: 'Privacy policy | Gigotter', description: 'How Gigotter collects, uses and protects your information.', keywords: '' },
  { path: '/terms', label: 'Terms', title: 'Terms of use | Gigotter', description: 'The terms for using Gigotter as a member or a business.', keywords: '' },
]

/** Pages search engines should never index (private, per-person or admin). */
export const PRIVATE_PATHS = ['/admin', '/me', '/verify', '/login', '/reset-password', '/admin-invite', '/s/']

/** Pages that moved. Titles saved in Admin › SEO under the old address still apply to the new one. */
export const MOVED: Record<string, string> = { '/field-work': '/business', '/pricing': '/brief' }

export const seoFor = (path: string, rows: Omit<SeoPage, 'label'>[] = []) => {
  const saved = rows.find((r) => r.path === path) ?? (MOVED[path] ? rows.find((r) => r.path === MOVED[path]) : undefined)
  return (saved ? { ...saved, path } : null) ?? SEO_DEFAULTS.find((r) => r.path === path) ?? null
}

/** Site-wide details used in search results and the Google knowledge panel. */
export interface SeoSettings {
  google_verification?: string | null
  bing_verification?: string | null
  phone?: string | null
  email?: string | null
  street?: string | null
  city?: string | null
  region?: string | null
  social?: string[] | null
}
export const SETTINGS_DEFAULTS: SeoSettings = { email: 'hello@gigotter.com', city: 'Accra', region: 'Greater Accra', social: [] }

/** schema.org Organization: tells Google who Gigotter is and where it serves. */
export function orgJsonLd(s: SeoSettings) {
  const x = { ...SETTINGS_DEFAULTS, ...strip(s) }
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Gigotter',
    url: SITE,
    logo: `${SITE}/icon-512.png`,
    description: 'Gigotter helps founders and businesses in Ghana validate ideas with the right people (focus groups, design thinking workshops, app testing, interviews) and get field work done (customer sign-ups, surveys, store visits) by verified people.',
    areaServed: { '@type': 'Country', name: 'Ghana' },
    address: { '@type': 'PostalAddress', addressCountry: 'GH', addressLocality: x.city || 'Accra', addressRegion: x.region || undefined, streetAddress: x.street || undefined },
    contactPoint: { '@type': 'ContactPoint', contactType: 'sales', email: x.email || undefined, telephone: x.phone || undefined, areaServed: 'GH', availableLanguage: ['English'] },
    sameAs: (x.social ?? []).filter((u) => /^https:\/\//.test(u)),
  }
}

const strip = <T extends object>(o: T) => Object.fromEntries(Object.entries(o ?? {}).filter(([, v]) => v != null && v !== '')) as Partial<T>
