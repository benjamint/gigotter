import { ArrowLeft, ArrowRight, Quote } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { SplitReveal } from '../components/motion'
import { Empty, PageLoader, Reveal, SectionHead } from '../components/ui'
import { getCaseStudy, listCaseStudies } from '../lib/api'
import { setHead } from '../lib/head'
import { useAsync } from '../lib/session'
import { CASE_KINDS, type CaseKind, type CaseStudy } from '../lib/types'

const COVER_FALLBACK: Record<CaseKind, string> = { field_work: '/images/gig-onboarding.jpg', validation: '/images/gig-focus-group.jpg' }
const startLink = (k: CaseKind) => (k === 'validation' ? '/validate#brief' : '/business#brief')

/** A card used on /case-studies and on the homepage. */
export function CaseCard({ c }: { c: CaseStudy }) {
  const m = c.metrics?.[0]
  return (
    <Link to={`/case-studies/${c.slug}`} className="group flex h-full flex-col overflow-hidden rounded-[24px] border border-line bg-white transition duration-500 hover:-translate-y-1">
      <div className="aspect-[16/10] overflow-hidden bg-sand">
        <img src={c.cover_url || COVER_FALLBACK[c.kind]} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="chip bg-brand-50 text-brand-700">{CASE_KINDS[c.kind]}</span>
          {c.client && <span className="text-ink-muted">{c.client}</span>}
        </div>
        <h3 className="mt-3 text-xl leading-snug tracking-[-0.02em]">{c.title}</h3>
        <p className="mt-2 line-clamp-3 flex-1 text-[15px] leading-relaxed text-ink-muted">{c.summary}</p>
        {m && <div className="mt-5 border-t border-line pt-4"><div className="font-display text-2xl font-semibold tracking-[-0.03em]">{m.value}</div><div className="text-xs text-ink-muted">{m.label}</div></div>}
      </div>
    </Link>
  )
}

/** /case-studies */
export default function CaseStudies() {
  const list = useAsync(() => listCaseStudies(), [])
  const [kind, setKind] = useState<'all' | CaseKind>('all')
  if (!list.data) return <PageLoader />
  const all = list.data
  const shown = all.filter((c) => kind === 'all' || c.kind === kind)
  return (
    <div className="container-x pb-8 pt-16 md:pt-24">
      <SectionHead eyebrow="Case studies" title={<SplitReveal>Real projects. <span className="em">Real results.</span></SplitReveal>}
        body="How businesses and founders have used Gigotter to get work done on the ground and test ideas with the right people in Ghana." />
      {all.length > 0 && (
        <div className="mt-10 flex flex-wrap gap-2" role="tablist" aria-label="Filter case studies">
          {(['all', 'field_work', 'validation'] as const).map((k) => (
            <button key={k} role="tab" aria-selected={kind === k} onClick={() => setKind(k)}
              className={`rounded-full border px-4 py-2 text-sm font-medium ${kind === k ? 'border-brand-700 bg-brand-700 text-white' : 'border-line bg-white hover:border-ink/40'}`}>
              {k === 'all' ? 'All' : CASE_KINDS[k]}
            </button>
          ))}
        </div>
      )}
      {shown.length ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((c, i) => <Reveal key={c.id} delay={(i % 3) * 0.06} className="h-full"><CaseCard c={c} /></Reveal>)}
        </div>
      ) : (
        <div className="mt-12"><Empty title="Case studies coming soon" body="We’re writing up our first projects. Want yours to be one of them?"
          action={<div className="flex flex-wrap justify-center gap-2"><Link to="/validate" className="btn-primary btn-sm">Validate an idea</Link><Link to="/business" className="btn-ghost btn-sm">Get field work done</Link></div>} /></div>
      )}
    </div>
  )
}

function Block({ title, text }: { title: string; text: string | null }) {
  if (!text) return null
  return (
    <section className="mt-12">
      <h2 className="text-2xl tracking-[-0.025em]">{title}</h2>
      <div className="mt-3 space-y-4 text-[17px] leading-relaxed text-ink-soft">{text.split(/\n{2,}/).map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}</div>
    </section>
  )
}

/** /case-studies/:slug */
export function CaseStudyPage() {
  const { slug } = useParams()
  const { data: c, loading } = useAsync(() => getCaseStudy(slug!), [slug])
  useEffect(() => {
    if (c) setHead({ title: `${c.title} | Gigotter case study`, description: c.summary, path: `/case-studies/${c.slug}`, noindex: !c.published })
  }, [c?.id]) // eslint-disable-line react-hooks/exhaustive-deps
  if (loading) return <PageLoader />
  if (!c) return <div className="container-x max-w-xl py-20"><Empty title="Case study not found" action={<Link to="/case-studies" className="btn-primary">All case studies</Link>} /></div>

  return (
    <article className="container-x max-w-3xl pb-8 pt-12 md:pt-16">
      <Link to="/case-studies" className="inline-flex items-center gap-2 text-sm text-ink-muted hover:text-ink"><ArrowLeft className="h-4 w-4" />All case studies</Link>
      {!c.published && <div className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Draft: only admins can see this page.</div>}
      <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
        <span className="chip bg-brand-50 text-brand-700">{CASE_KINDS[c.kind]}</span>
        {c.client && <span className="text-ink-muted">{c.client}</span>}
      </div>
      <h1 className="mt-4 text-[clamp(2.1rem,5vw,3.6rem)] font-semibold leading-[1.04] tracking-[-0.04em]">{c.title}</h1>
      <p className="mt-5 text-xl leading-relaxed text-ink-muted">{c.summary}</p>
      <img src={c.cover_url || COVER_FALLBACK[c.kind]} alt="" className="mt-10 aspect-[16/9] w-full rounded-[24px] object-cover" />

      {c.metrics?.length > 0 && (
        <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3">
          {c.metrics.map((m) => (
            <div key={m.label} className="rounded-[20px] border border-line bg-white p-5">
              <div className="font-display text-[clamp(1.6rem,4vw,2.2rem)] font-semibold leading-none tracking-[-0.04em]">{m.value}</div>
              <div className="mt-2 text-sm text-ink-muted">{m.label}</div>
            </div>
          ))}
        </div>
      )}

      <Block title="The challenge" text={c.problem} />
      <Block title="What we did" text={c.approach} />
      <Block title="The results" text={c.results} />

      {c.quote && (
        <figure className="mt-12 rounded-[24px] bg-brand-50 p-7 md:p-10">
          <Quote className="h-6 w-6 text-brand-700" />
          <blockquote className="mt-4 text-xl leading-relaxed">“{c.quote}”</blockquote>
          {c.quote_by && <figcaption className="mt-4 text-sm text-ink-muted">— {c.quote_by}</figcaption>}
        </figure>
      )}

      <div className="mt-14 rounded-[28px] bg-brand-900 p-8 text-white md:p-12">
        <h2 className="text-[clamp(1.7rem,3.6vw,2.4rem)] leading-[1.08] tracking-[-0.03em] text-white">Have something similar?</h2>
        <p className="mt-3 max-w-md text-white/65">Tell us what you need. We reply within 1 working day with a plan and a price.</p>
        <Link to={startLink(c.kind)} className="btn mt-7 bg-white text-ink hover:bg-brand-50">Start a project <ArrowRight className="h-4 w-4" /></Link>
      </div>
    </article>
  )
}
