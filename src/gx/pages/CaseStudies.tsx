import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { PageLoader } from '../../components/ui'
import { getCaseStudy, listCaseStudies } from '../../lib/api'
import { setHead } from '../../lib/head'
import { useAsync } from '../../lib/session'
import { CASE_KINDS, type CaseKind, type CaseStudy } from '../../lib/types'
import { Arrow } from '../kit'

const COVER_FALLBACK: Record<CaseKind, string> = { field_work: '/images/gig-onboarding.jpg', validation: '/images/gig-focus-group.jpg' }
const startLink = (k: CaseKind) => (k === 'validation' ? '/validate#brief' : '/field-work#brief')

function CaseTile({ c }: { c: CaseStudy }) {
  const m = c.metrics?.[0]
  const [src, setSrc] = useState(c.cover_url || COVER_FALLBACK[c.kind])
  return (
    <Link className="gig rv" to={`/case-studies/${c.slug}`}>
      <figure className="gimg">
        <img src={src} alt="" loading="lazy" onError={() => setSrc(COVER_FALLBACK[c.kind])} />
        <div className="tags"><span>{CASE_KINDS[c.kind]}</span></div>
      </figure>
      {c.client && <small>{c.client}</small>}
      <h3>{c.title}</h3>
      <p>{c.summary}</p>
      {m && <div className="pay"><div><small>{m.label}</small><strong>{m.value}</strong></div></div>}
    </Link>
  )
}

/** /case-studies */
export default function CaseStudies() {
  const list = useAsync(() => listCaseStudies(), [])
  const [kind, setKind] = useState<'all' | CaseKind>('all')
  if (!list.data) return <div style={{ paddingTop: '140px' }}><PageLoader /></div>
  const all = list.data
  const shown = all.filter((c) => kind === 'all' || c.kind === kind)
  const hero = (
    <div><div className="eb">Case studies</div><h1>Real projects. <em>Real results.</em></h1><p className="lede">How businesses and founders have used Gigotter to get work done on the ground and test ideas with the right people in Ghana.</p></div>
  )
  if (!all.length) return (
    <div>
      <section className="ph"><div className="wrap">
        {hero}
        <div className="box mint rv" style={{ padding: 'clamp(28px, 4vw, 48px)', minHeight: '320px', justifyContent: 'center' }}>
          <p className="hand" style={{ fontSize: '34px', color: 'var(--green)', transform: 'rotate(-3deg)' }}>being written up…</p>
          <h3 style={{ fontSize: '32px' }}>Case studies coming soon</h3>
          <p style={{ color: 'var(--ink)' }}>We're writing up our first projects. Want yours to be one of them?</p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '12px' }}><Link to="/validate" className="xb solid">Validate an idea</Link><Link to="/field-work" className="xb ghost">Get field work done</Link></div>
        </div>
      </div></section>
    </div>
  )
  return (
    <div>
      <section className="ph" style={{ paddingBottom: '40px' }}><div className="wrap" style={{ gridTemplateColumns: 'minmax(0,1fr)' }}>{hero}</div></section>
      <section className="sec tight"><div className="wrap">
        <div className="filters" role="group" aria-label="Filter case studies">
          {(['all', 'field_work', 'validation'] as const).map((k) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>{k === 'all' ? 'All' : CASE_KINDS[k]}</button>)}
        </div>
        {shown.length
          ? <div className="gigs">{shown.map((c) => <CaseTile key={c.id} c={c} />)}</div>
          : <p className="asof">No case studies of this kind yet.</p>}
      </div></section>
    </div>
  )
}

function Block({ title, text }: { title: string; text: string | null }) {
  if (!text) return null
  return <><h3>{title}</h3>{text.split(/\n{2,}/).map((p, i) => <p key={i} style={{ whiteSpace: 'pre-line' }}>{p}</p>)}</>
}

/** /case-studies/:slug */
export function CaseStudyPage() {
  const { slug } = useParams()
  const { data: c, loading } = useAsync(() => getCaseStudy(slug!), [slug])
  useEffect(() => {
    if (c) setHead({ title: `${c.title} | Gigotter case study`, description: c.summary, path: `/case-studies/${c.slug}`, noindex: !c.published })
  }, [c?.id]) // eslint-disable-line react-hooks/exhaustive-deps
  if (loading) return <div style={{ paddingTop: '140px' }}><PageLoader /></div>
  if (!c) return (
    <section className="phc"><div className="wrap"><div className="eb">Case studies</div><h1>Case study not found</h1><p className="lede">The page you’re looking for doesn’t exist or has moved.</p><div className="acts"><Link to="/case-studies" className="xb solid">All case studies<Arrow /></Link></div></div></section>
  )
  return (
    <div>
      <section className="ph" style={{ paddingBottom: '40px' }}><div className="wrap">
        <div>
          <div className="eb"><Link to="/case-studies">Case studies</Link>&nbsp;· {CASE_KINDS[c.kind]}</div>
          {!c.published && <p className="asof" style={{ color: 'var(--ink)' }}>Draft: only admins can see this page.</p>}
          <h1 style={{ fontSize: 'clamp(36px,4.6vw,64px)' }}>{c.title}</h1>
          <p className="lede">{c.summary}</p>
          {c.client && <p className="note">{c.client}</p>}
        </div>
        <div className="vis rv" style={{ aspectRatio: '4/3' }}><img src={c.cover_url || COVER_FALLBACK[c.kind]} alt="" /></div>
      </div></section>
      <section className="sec tight"><div className="wrap gd">
        <article>
          {c.metrics?.length > 0 && <div className="facts">{c.metrics.map((m) => <div key={m.label}><small>{m.label}</small><b style={{ font: '600 26px/1.1 "Inter Tight"', letterSpacing: '-.03em' }}>{m.value}</b></div>)}</div>}
          <Block title="The challenge" text={c.problem} />
          <Block title="What we did" text={c.approach} />
          <Block title="The results" text={c.results} />
          {c.quote && <figure className="quote rv" style={{ marginTop: '32px', background: 'var(--mint)' }}><blockquote>“{c.quote}”</blockquote>{c.quote_by && <figcaption>{c.quote_by}</figcaption>}</figure>}
        </article>
        <aside className="box mint rv" style={{ position: 'sticky', top: '110px' }}>
          <h3 style={{ fontSize: '26px' }}>Have something similar?</h3>
          <p style={{ color: 'var(--ink)' }}>Tell us what you need. We reply within 1 working day with a plan and a price.</p>
          <div style={{ marginTop: '8px' }}><Link to={startLink(c.kind)} className="xb solid">Start a project<Arrow /></Link></div>
        </aside>
      </div></section>
    </div>
  )
}
