import { Check, CheckCircle2, Circle, ExternalLink, Globe2, RotateCcw, Save, Search } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { PageLoader, Spinner, useToast } from '../../components/ui'
import { seo, type SeoRow } from '../../lib/api'
import { SEO_DEFAULTS, SITE, type SeoSettings } from '../../lib/seoDefaults'
import { setSeoRows } from '../../lib/head'
import { useAsync } from '../../lib/session'

/** Search words businesses and job seekers in Ghana actually type. Use them in page text, posts and Google Business Profile. */
const KEYWORDS: { group: string; words: string[] }[] = [
  { group: 'Businesses hiring', words: ['field agents Ghana', 'market research company in Ghana', 'data collection services Ghana', 'survey company Accra', 'mystery shopping Ghana', 'brand activation agency Accra', 'merchandisers Ghana', 'retail audit Ghana', 'customer onboarding agents', 'focus group Ghana', 'hire promoters Accra', 'door to door sales agents Ghana'] },
  { group: 'By city', words: ['field agents Kumasi', 'survey agents Takoradi', 'data collectors Tamale', 'promoters Cape Coast', 'market research Ho'] },
  { group: 'People looking for work', words: ['part time jobs in Ghana', 'student jobs Accra', 'side hustle Ghana', 'paid surveys Ghana', 'earn money with MoMo', 'weekend jobs Kumasi', 'jobs for university students Ghana'] },
]

/** Off-site steps that move rankings more than anything on the page. */
const CHECKLIST: { k: string; title: string; body: string; href?: string }[] = [
  { k: 'gsc', title: 'Add gigotter.com to Google Search Console', body: 'Choose "URL prefix", pick the "HTML tag" method, copy only the code inside content="…" into Google verification below and save. Then press Verify in Search Console.', href: 'https://search.google.com/search-console' },
  { k: 'sitemap', title: 'Submit the sitemap', body: `In Search Console › Sitemaps, submit ${SITE}/sitemap.xml. It lists every page and live gig and updates itself.` },
  { k: 'gbp', title: 'Create a Google Business Profile', body: 'Category "Employment agency" plus "Market researcher", service area Greater Accra, Ashanti and other regions you cover. Add the logo, photos of agents at work and the same phone number as below. This is what shows on Google Maps and the right-hand panel.', href: 'https://business.google.com' },
  { k: 'bing', title: 'Add the site to Bing Webmaster Tools', body: 'You can import straight from Search Console. Paste the Bing code below if it asks for one.', href: 'https://www.bing.com/webmasters' },
  { k: 'dirs', title: 'List Gigotter on Ghana business directories', body: 'Ghana Yellow Pages, BusinessGhana, Ghanaweb business directory and Jiji services. Use exactly the same name, phone and address everywhere.' },
  { k: 'links', title: 'Get links from partners and press', body: 'Ask businesses you have worked with to mention you on their site, pitch a short story to tech and business sites (e.g. Techpoint Africa, TechCabal, Myjoyonline business) and link from university career pages.' },
  { k: 'reviews', title: 'Ask happy businesses for Google reviews', body: 'After every finished job, send the client your Google review link. Reviews and replies help you rank in local results.' },
  { k: 'content', title: 'Post a case study every month', body: 'e.g. "How we signed up 1,200 customers in Kumasi in 2 weeks". Share it on LinkedIn and link back to /business.' },
]
const CHECK_KEY = 'gigotter-seo-checklist'
const readChecks = (): string[] => { try { return JSON.parse(localStorage.getItem(CHECK_KEY) ?? '[]') } catch { return [] } }

const PAGE_LIMITS = { title: 60, description: 160 }

export default function Seo() {
  const toast = useToast()
  const data = useAsync(async () => {
    const [pages, settings] = await Promise.all([seo.pages(), seo.settings()])
    return { pages, settings }
  }, [])
  const [done, setDone] = useState<string[]>(readChecks)
  const toggle = (k: string) => setDone((d) => {
    const n = d.includes(k) ? d.filter((x) => x !== k) : [...d, k]
    try { localStorage.setItem(CHECK_KEY, JSON.stringify(n)) } catch { /* ignore */ }
    return n
  })

  if (data.error) return <div className="card p-6 text-sm text-ink-soft">SEO settings aren’t set up yet: run migration <b>0026_seo.sql</b> in the Supabase SQL editor, then refresh.</div>
  if (!data.data) return <PageLoader />
  const saved = (rows: SeoRow[]) => { setSeoRows(rows); data.reload() }

  return (
    <div className="space-y-8">
      <div className="card flex flex-wrap items-start gap-4 p-6">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-50 text-brand-700"><Search className="h-5 w-5" /></span>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold">How Gigotter shows up on Google</h2>
          <p className="mt-1 max-w-2xl text-sm text-ink-muted">Each public page already has a title and description written for people searching in Ghana. Change them here; Google picks up changes the next time it visits (usually within days). Gig pages use the gig’s own title and are added to the sitemap automatically while they are live.</p>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <a className="btn-ghost btn-sm" href={`${SITE}/sitemap.xml`} target="_blank" rel="noreferrer">Sitemap <ExternalLink className="h-3.5 w-3.5" /></a>
            <a className="btn-ghost btn-sm" href={`https://www.google.com/search?q=site:gigotter.com`} target="_blank" rel="noreferrer">What Google has indexed <ExternalLink className="h-3.5 w-3.5" /></a>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section className="min-w-0 space-y-4">
          <h3 className="text-lg font-semibold">Pages</h3>
          {SEO_DEFAULTS.map((d) => <PageEditor key={d.path} path={d.path} label={d.label} row={data.data!.pages.find((r) => r.path === d.path)} onSaved={saved} all={data.data!.pages} />)}
        </section>
        <aside className="min-w-0 space-y-6">
          <Settings initial={data.data.settings} onSaved={data.reload} />
          <div className="card p-6">
            <h3 className="font-semibold">To-do list for ranking in Ghana</h3>
            <p className="mt-1 text-xs text-ink-muted">{done.filter((k) => CHECKLIST.some((c) => c.k === k)).length} of {CHECKLIST.length} done · ticks are saved on this device</p>
            <ul className="mt-4 space-y-3">
              {CHECKLIST.map((c) => {
                const on = done.includes(c.k)
                return (
                  <li key={c.k} className="flex gap-3">
                    <button type="button" onClick={() => toggle(c.k)} aria-pressed={on} aria-label={`Mark "${c.title}" ${on ? 'not done' : 'done'}`} className="mt-0.5 shrink-0 text-brand-700">
                      {on ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5 text-ink-muted" />}
                    </button>
                    <div className="min-w-0 text-sm">
                      <div className={`font-medium ${on ? 'text-ink-muted line-through' : ''}`}>{c.title}{c.href && <a href={c.href} target="_blank" rel="noreferrer" className="ml-1 inline-flex text-brand-700" aria-label="Open"><ExternalLink className="h-3.5 w-3.5" /></a>}</div>
                      <p className="mt-0.5 text-ink-muted">{c.body}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
          <div className="card p-6">
            <h3 className="font-semibold">Keyword ideas</h3>
            <p className="mt-1 text-xs text-ink-muted">Words people in Ghana search for. Click one to copy it, then use it in page text, posts and your Google Business Profile.</p>
            {KEYWORDS.map((g) => (
              <div key={g.group} className="mt-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-ink-muted">{g.group}</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {g.words.map((w) => <button type="button" key={w} onClick={() => { navigator.clipboard?.writeText(w); toast(`Copied "${w}"`) }} className="chip bg-sand text-ink-soft hover:bg-brand-50">{w}</button>)}
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  )
}

function Count({ n, max }: { n: number; max: number }) {
  return <span className={`text-xs ${n > max ? 'font-medium text-red-600' : 'text-ink-muted'}`}>{n}/{max}</span>
}

function PageEditor({ path, label, row, all, onSaved }: { path: string; label: string; row?: SeoRow; all: SeoRow[]; onSaved: (rows: SeoRow[]) => void }) {
  const toast = useToast()
  const def = SEO_DEFAULTS.find((d) => d.path === path)!
  const start = () => ({ title: row?.title ?? def.title, description: row?.description ?? def.description, keywords: row?.keywords ?? def.keywords, noindex: row?.noindex ?? !!def.noindex })
  const [f, setF] = useState(start)
  const [busy, setBusy] = useState<'save' | 'reset' | null>(null)
  useEffect(() => setF(start()), [row?.updated_at]) // eslint-disable-line react-hooks/exhaustive-deps
  const changed = f.title !== start().title || f.description !== start().description || f.keywords !== start().keywords || f.noindex !== start().noindex

  const save = async (e: FormEvent) => {
    e.preventDefault()
    if (f.title.trim().length < 5) return toast('Title is too short', 'err')
    if (f.description.trim().length < 20) return toast('Description should be at least 20 characters', 'err')
    setBusy('save')
    try {
      const r: SeoRow = { path, ...f }
      await seo.savePage(r); toast(`${label} saved`)
      onSaved([...all.filter((x) => x.path !== path), r])
    } catch (e: any) { toast(e.message, 'err') } finally { setBusy(null) }
  }
  const reset = async () => {
    if (!confirm(`Go back to the suggested title and description for ${label}?`)) return
    setBusy('reset')
    try { await seo.resetPage(path); toast(`${label} reset`); onSaved(all.filter((x) => x.path !== path)) }
    catch (e: any) { toast(e.message, 'err') } finally { setBusy(null) }
  }

  return (
    <form onSubmit={save} className="card p-5" data-seo-page={path}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold">{label}</span>
        <code className="text-xs text-ink-muted">{path}</code>
        {row ? <span className="chip bg-brand-50 text-brand-700">Edited</span> : <span className="chip bg-sand text-ink-soft">Suggested</span>}
        {f.noindex && <span className="chip bg-red-50 text-red-700">Hidden from Google</span>}
      </div>
      {/* how it looks in Google */}
      <div className="mt-4 rounded-xl border border-line bg-paper p-4" aria-label="Google preview">
        <div className="flex items-center gap-2 text-xs text-ink-soft"><Globe2 className="h-3.5 w-3.5" />gigotter.com{path === '/' ? '' : ` › ${path.slice(1)}`}</div>
        <div className="mt-1 truncate text-[17px] leading-snug text-[#1a0dab]">{f.title || 'Title'}</div>
        <div className="mt-0.5 line-clamp-2 text-sm text-ink-soft">{f.description.length > 160 ? `${f.description.slice(0, 157)}…` : f.description}</div>
      </div>
      <div className="mt-4 space-y-3">
        <div>
          <div className="flex items-baseline justify-between"><label className="label" htmlFor={`t${path}`}>Title</label><Count n={f.title.length} max={PAGE_LIMITS.title} /></div>
          <input id={`t${path}`} className="input" maxLength={120} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
        </div>
        <div>
          <div className="flex items-baseline justify-between"><label className="label" htmlFor={`d${path}`}>Description</label><Count n={f.description.length} max={PAGE_LIMITS.description} /></div>
          <textarea id={`d${path}`} className="input min-h-[84px]" maxLength={320} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor={`k${path}`}>Keywords <span className="font-normal text-ink-muted">(comma separated; a reminder for you, Google mostly reads the title and page text)</span></label>
          <input id={`k${path}`} className="input" maxLength={500} value={f.keywords} onChange={(e) => setF({ ...f, keywords: e.target.value })} />
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.noindex} onChange={(e) => setF({ ...f, noindex: e.target.checked })} />Hide this page from search engines</label>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn-brand btn-sm" disabled={!changed || !!busy}>{busy === 'save' ? <Spinner /> : <Save className="h-4 w-4" />}Save</button>
        {row && <button type="button" className="btn-ghost btn-sm" onClick={reset} disabled={!!busy}>{busy === 'reset' ? <Spinner /> : <RotateCcw className="h-4 w-4" />}Reset to suggested</button>}
      </div>
    </form>
  )
}

function Settings({ initial, onSaved }: { initial: SeoSettings; onSaved: () => void }) {
  const toast = useToast()
  const [s, setS] = useState({ ...initial, socialText: (initial.social ?? []).join('\n') })
  const [busy, setBusy] = useState(false)
  const code = (v?: string | null) => {
    // people often paste the whole <meta …> tag: keep only what's inside content="…"
    const m = /content\s*=\s*["']([^"']+)["']/i.exec(v ?? '')
    return (m ? m[1] : v ?? '').trim()
  }
  const save = async (e: FormEvent) => {
    e.preventDefault()
    const g = code(s.google_verification), b = code(s.bing_verification)
    for (const [n, v] of [['Google', g], ['Bing', b]] as const) if (v && !/^[A-Za-z0-9_-]{10,100}$/.test(v)) return toast(`${n} code doesn’t look right: paste just the code`, 'err')
    const social = s.socialText.split(/\s+/).map((x) => x.trim()).filter(Boolean)
    if (social.some((u) => !/^https:\/\/[^\s]+$/.test(u))) return toast('Social links must start with https://', 'err')
    setBusy(true)
    try {
      await seo.saveSettings({ ...s, google_verification: g, bing_verification: b, social })
      setS((x) => ({ ...x, google_verification: g, bing_verification: b }))
      toast('Search settings saved'); onSaved()
    } catch (e: any) { toast(e.message, 'err') } finally { setBusy(false) }
  }
  const field = (k: 'phone' | 'email' | 'street' | 'city' | 'region', label: string, ph: string) => (
    <div><label className="label" htmlFor={`s-${k}`}>{label}</label><input id={`s-${k}`} className="input" maxLength={k === 'email' ? 254 : 120} value={s[k] ?? ''} onChange={(e) => setS({ ...s, [k]: e.target.value })} placeholder={ph} /></div>
  )
  return (
    <form onSubmit={save} className="card space-y-3 p-6">
      <h3 className="font-semibold">Search settings</h3>
      <p className="text-xs text-ink-muted">Used on every page so Google knows who Gigotter is and that you serve Ghana. Keep the name, phone and address the same as on your Google Business Profile.</p>
      <div><label className="label" htmlFor="s-g">Google Search Console code</label><input id="s-g" className="input font-mono text-sm" maxLength={300} value={s.google_verification ?? ''} onChange={(e) => setS({ ...s, google_verification: e.target.value })} placeholder="e.g. AbC123…" /></div>
      <div><label className="label" htmlFor="s-b">Bing code <span className="font-normal text-ink-muted">(optional)</span></label><input id="s-b" className="input font-mono text-sm" maxLength={300} value={s.bing_verification ?? ''} onChange={(e) => setS({ ...s, bing_verification: e.target.value })} /></div>
      {field('phone', 'Business phone', '+233 …')}
      {field('email', 'Business email', 'hello@gigotter.com')}
      {field('street', 'Street address', 'e.g. 12 Oxford St, Osu')}
      <div className="grid grid-cols-2 gap-3">{field('city', 'City', 'Accra')}{field('region', 'Region', 'Greater Accra')}</div>
      <div><label className="label" htmlFor="s-social">Social pages <span className="font-normal text-ink-muted">(one per line)</span></label><textarea id="s-social" className="input min-h-[84px] text-sm" value={s.socialText} onChange={(e) => setS({ ...s, socialText: e.target.value })} placeholder={'https://www.linkedin.com/company/…\nhttps://www.instagram.com/…'} /></div>
      <button className="btn-brand w-full" disabled={busy}>{busy ? <Spinner /> : <Check className="h-4 w-4" />}Save settings</button>
    </form>
  )
}
