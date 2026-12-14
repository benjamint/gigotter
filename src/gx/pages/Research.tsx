import { PeopleStrip, peopleFor } from '../../components/People'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import type { BriefPreset } from '../../components/BriefForm'
import { METHODS, METHOD_GROUPS, methodBySlug, type Method, type MethodGroup } from '../../lib/methods'
import BriefSection from '../Brief'
import { Arrow, Ill, ResearchHow, toBrief } from '../kit'

/** The design's drawing and longer intro line for each method (the rest of the copy comes from lib/methods). */
const GX: Record<string, { ill: string; sub: string }> = {
  'user-interviews': { ill: 'interview', sub: 'One-to-one conversations with the right people in Ghana, in person, by phone or on video. Hear what they need in their own words.' },
  'usability-testing': { ill: 'app', sub: 'Watch real people in Ghana use your app, website or USSD flow, say what they think out loud, and show you where they get stuck.' },
  'concept-prototype-testing': { ill: 'concept', sub: 'Put your concept, prototype or message in front of the people you want to reach, while changes still cost an afternoon, not a month.' },
  'discovery-research': { ill: 'discovery', sub: 'Spend time with the people you want to serve: how they live, work, buy and pay today. Start from what’s real, not from guesses.' },
  surveys: { ill: 'survey', sub: 'Ask the right people in Ghana, in person, by phone or online. Every answer is checked, and you get one clean spreadsheet.' },
  'creative-concept-testing': { ill: 'creative', sub: 'Show your ads, packaging, names and campaigns to the people you want to reach, and learn what stands out before the money goes out.' },
  'pricing-conjoint': { ill: 'pricing', sub: 'Learn what people in Ghana will pay and which features they’d trade for a lower price, before you set a number, raise a price or launch a new plan.' },
}
const GROUP_TEXT: Record<MethodGroup, string> = {
  customer: 'Understand the people you build for: what they need, how they use your product and what they\'ll pick.',
  market: 'Numbers you can plan with: demand, reactions to your creative and the price people will pay.',
}
const BRIEF_TEXT = "Tell us what you want to learn and who you need. We'll call or WhatsApp you within 1 working day with a plan and a fixed price. Nothing is final until you say go."
const BRIEF_TICKS = ['The right people, checked by us', 'A fixed price before anything starts', 'Recordings and results you can share']

const MethodCard = ({ m, rv }: { m: Method; rv?: boolean }) => (
  <Link to={`/research/${m.slug}`} className={`mcard${rv ? ' rv' : ''}`}><Ill k={GX[m.slug]?.ill ?? 'idea'} /><h3>{m.name}</h3><p>{m.card}</p><span className="go">Learn more <Arrow /></span></Link>
)

export default function Research() {
  return (
    <div>
      <section className="phc"><div className="wrap"><div className="eb">Research</div><h1>Research with real people <em>across Ghana.</em></h1><p className="lede">Interviews, usability tests, concept tests, surveys and pricing studies with the exact people you need. We find them, check them, run it and send you the results.</p><div className="acts"><button type="button" className="xb solid" onClick={toBrief}>Plan a study<Arrow /></button><button type="button" className="xb ghost" onClick={() => document.getElementById('rmethods')?.scrollIntoView({ behavior: 'smooth' })}>See methods</button></div><p className="note">Everyone is checked with an ID and a selfie.</p></div>
        <div className="ibw rv"><PeopleStrip label="People you can hear from. Tap a person to see what you could ask them." /></div></section>
      <section className="sec tight" id="rmethods"><div className="wrap">
        <div className="head rv"><div><div className="eb">Methods</div><h2>Pick how you<br />want to learn.</h2></div><p>Not sure which? Tell us what you want to find out and we'll suggest the right mix.</p></div>
        {(Object.keys(METHOD_GROUPS) as MethodGroup[]).map((g) => (
          <div className="group rv" key={g}><div><h3>{METHOD_GROUPS[g].label}</h3><p>{GROUP_TEXT[g]}</p></div><div className="grid2">{METHODS.filter((m) => m.group === g).map((m) => <MethodCard key={m.slug} m={m} />)}</div></div>
        ))}
        <p className="fine">Testing a brand-new idea? <Link to="/validate" className="lnk">See idea validation</Link>. Need work done on the ground? <Link to="/field-work" className="lnk">See field work</Link>.</p>
      </div></section>
      <ResearchHow />
      <BriefSection title="What do you want to learn?" text={BRIEF_TEXT} ticks={BRIEF_TICKS} tag="Research"
        placeholder="e.g. Interview 10 small shop owners in Kumasi about how they restock" />
    </div>
  )
}

export function ResearchMethod() {
  const { slug } = useParams()
  const m = methodBySlug(slug ?? '')
  const [preset, setPreset] = useState<BriefPreset>()
  if (!m) return (
    <section className="phc"><div className="wrap"><div className="eb">Research</div><h1>Page not found</h1><p className="lede">The page you’re looking for doesn’t exist or has moved.</p><div className="acts"><Link to="/research" className="xb solid">All research methods<Arrow /></Link></div></div></section>
  )
  const gx = GX[m.slug]
  const plan = () => { setPreset((p) => ({ work_type: m.workType, n: (p?.n ?? 0) + 1 })); toBrief() }
  return (
    <div key={m.slug}>
      <section className="phc"><div className="wrap"><div className="eb"><Link to="/research">Research</Link>&nbsp;· {METHOD_GROUPS[m.group].label}</div><h1>{m.h1}</h1><p className="lede">{gx?.sub ?? m.sub}</p><div className="acts"><button type="button" className="xb solid" onClick={plan}>Plan a study<Arrow /></button><Link to="/research" className="xb ghost">All methods</Link></div></div>
        <div className="ibw"><PeopleStrip key={m.slug} items={peopleFor(m.slug)} label="People often picked for this method. Tap a person to see what you could ask them." /></div></section>
      <section className="sec tight"><div className="wrap">
        <div className="head rv"><h2 style={{ maxWidth: '820px' }}>{m.why}</h2></div>
        <div className="grid4">{m.types.map(([h, p]) => <div className="box rv" key={h}><h3>{h}</h3><p>{p}</p></div>)}</div>
        <div className="grid2" style={{ marginTop: '18px' }}>
          <div className="box mint rv" style={{ padding: '30px' }}><h3>When to use it</h3><ul className="ticks" style={{ color: 'var(--ink)' }}>{m.when.map((x) => <li key={x}>{x}</li>)}</ul></div>
          <div className="box rv" style={{ padding: '30px' }}><h3>What you get</h3><ul className="ticks">{m.get.map((x) => <li key={x}>{x}</li>)}</ul></div>
        </div>
        <div className="head rv" style={{ margin: '64px 0 24px' }}><div><div className="eb">More methods</div></div></div>
        <div className="grid3">{METHODS.filter((x) => x !== m).slice(0, 3).map((x) => <MethodCard key={x.slug} m={x} rv />)}</div>
      </div></section>
      <ResearchHow />
      <BriefSection title={`Plan your ${m.name.toLowerCase()}.`} text={BRIEF_TEXT} ticks={BRIEF_TICKS} preset={preset} tag={m.name}
        placeholder={`e.g. ${m.name} with 8 young professionals in Accra who use mobile banking`} />
    </div>
  )
}
