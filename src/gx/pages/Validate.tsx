import { PeopleStrip } from '../../components/People'
import { useRef, useState } from 'react'
import { Link } from 'react-router'
import type { BriefPreset } from '../../components/BriefForm'
import type { GigType } from '../../lib/types'
import BriefSection from '../Brief'
import { Arrow, Count, FaqSection, Ill, photo, toBrief } from '../kit'

/** "Who it's for" tabs: an example brief for each kind of customer. */
const FOR: { tab: string; who: string; icon: string; q: string; kind: string; type: GigType; meta: string; img: string }[] = [
  { tab: 'Founders', who: 'Founders with a new idea', icon: 'idea', q: 'Talk to 8 Gen Z music-streaming users in Accra about whether they’d pay for a student plan.', kind: 'Focus group', type: 'focus_group', meta: '8 people · Gen Z · Accra', img: 'workshop' },
  { tab: 'App builders', who: 'People building apps (vibe coding included)', icon: 'app', q: 'Watch 6 first-time users sign up on our app and show us where they get stuck.', kind: 'App testing', type: 'app_testing', meta: '6 people · first-time users · remote', img: 'phones' },
  { tab: 'Product & design teams', who: 'Product and design teams', icon: 'pd', q: 'Put our two checkout designs in front of 10 mobile money users and find out which one is easier.', kind: 'App testing', type: 'app_testing', meta: '10 people · MoMo users · in person', img: 'laptop' },
  { tab: 'Agencies & researchers', who: 'Agencies and researchers', icon: 'ag', q: 'Run 12 one-to-one interviews with traders in Makola about how they restock.', kind: 'Interview', type: 'interview', meta: '12 people · traders · Makola', img: 'interview' },
  { tab: 'Brands', who: 'Brands launching something new', icon: 'br', q: 'Ask 300 shoppers in Accra and Kumasi which pack they’d pick off the shelf.', kind: 'Survey', type: 'survey', meta: '300 people · shoppers · Accra and Kumasi', img: 'sofa' },
]
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

type Person = { i: string; n: string; d: string; s: 'Selected' | 'Shortlisted' | 'Applied' }
const SL: Person[] = [{ i: 'EA', n: 'Efua A.', d: '29 · Product designer', s: 'Selected' }, { i: 'KM', n: 'Kofi M.', d: '21 · Student, UG', s: 'Selected' }, { i: 'NB', n: 'Naa B.', d: '34 · Trader', s: 'Shortlisted' }, { i: 'YO', n: 'Yaw O.', d: '25 · Nurse', s: 'Applied' }]

export default function Validate() {
  const [preset, setPreset] = useState<BriefPreset>()
  const plan = (work_type?: GigType) => { setPreset((p) => ({ work_type, n: (p?.n ?? 0) + 1 })); toBrief() }

  // who it's for
  const [fi, setFi] = useState(0)
  const [shown, setShown] = useState(0)
  const [fade, setFade] = useState(false)
  const tabs = useRef<HTMLDivElement>(null)
  const pickFor = (n: number) => {
    setFi(n)
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setFade(true)
    window.setTimeout(() => { setShown(n); setFade(false) }, still ? 0 : 180)
  }
  const onKey = (e: React.KeyboardEvent) => {
    const k = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[e.key]
    if (!k) return
    e.preventDefault()
    const n = (fi + k + FOR.length) % FOR.length
    pickFor(n); tabs.current?.querySelectorAll('button')[n]?.focus()
  }
  const f = FOR[shown]
  const useThis = () => {
    const x = FOR[fi]
    setPreset((p) => ({ work_type: x.type, need: x.q, n: (p?.n ?? 0) + 1 }))
    toBrief()
    window.setTimeout(() => document.querySelector<HTMLTextAreaElement>('.gx .briefsec textarea')?.focus({ preventScroll: true }), 600)
  }

  // example shortlist
  const [sl, setSl] = useState(SL)
  const selected = sl.filter((p) => p.s === 'Selected').length
  const flip = (i: number) => setSl(sl.map((p, j) => (j === i ? { ...p, s: p.s === 'Selected' ? 'Shortlisted' : 'Selected' } : p)))

  return (
    <div>
      <section className="phc"><div className="wrap"><div className="eb">Idea validation</div><h1>Know if your idea works <em>before you build it.</em></h1><p className="lede">Tell us who you want to hear from, like Gen Z who stream music in Accra, and what you need to learn. We find the right people, run the session and send you the recordings and results.</p><div className="acts"><button type="button" className="xb solid" onClick={toBrief}>Tell us what to test<Arrow /></button><button type="button" className="xb ghost" onClick={() => document.getElementById('methods')?.scrollIntoView({ behavior: 'smooth' })}>What we run</button></div></div>
        <div className="ibw rv"><PeopleStrip label="People you can test your idea with. Tap a person to see what you could ask them." /></div></section>

      <section className="sec tight"><div className="wrap">
        <div className="head rv"><div><div className="eb">Who it's for</div><h2>Whatever you're building,<br />we find who to ask.</h2></div><p>Pick the one that sounds like you to see the kind of brief we run.</p></div>
        <div className="forbox rv">
          <div className="ftabs" role="tablist" aria-label="Who it's for" ref={tabs} onKeyDown={onKey}>
            {FOR.map((x, i) => <button key={x.tab} type="button" role="tab" id={`ft${i}`} aria-controls="fcard" aria-selected={i === fi} tabIndex={i === fi ? 0 : -1} onClick={() => pickFor(i)}>{x.tab}</button>)}
          </div>
          <div className="fbody"><figure className="fimg" aria-hidden="true"><img className={fade ? 'out' : undefined} src={photo(f.img)} alt="" /></figure>
            <div className="fcard" role="tabpanel" id="fcard" aria-live="polite">
              <small><span>For {lowerFirst(f.who)}</span><span>Example brief</span></small>
              <p className={`fq${fade ? ' out' : ''}`}>“{f.q}”</p>
              <div className="fmeta"><span className="tag">{f.kind}</span><span>{f.meta}</span></div>
              <button className="xb solid" type="button" onClick={useThis}>Use this brief<Arrow /></button>
            </div></div>
        </div>
      </div></section>

      <section className="sec tight" id="methods"><div className="wrap">
        <div className="head rv"><div><div className="eb">What we run</div><h2>Pick how you<br />want to learn.</h2></div><p>Not sure which? Tell us what you're trying to find out and we'll suggest the right mix.</p></div>
        <div className="grid3">
          <div className="box rv"><Ill k="focus" /><span className="tag">In a room or on a call</span><h3>Focus groups</h3><p>Six to ten of the exact people you want to reach, in one room or on a call, talking through your idea.</p><button type="button" className="xb ghost" onClick={() => plan('focus_group')}>Plan this</button></div>
          <div className="box rv"><Ill k="workshop" /><span className="tag">Hands-on</span><h3>Design thinking workshops</h3><p>A hands-on session to map the problem, sketch ideas and test them with real users, run by a facilitator with a product, design and tech background.</p><button type="button" className="xb ghost" onClick={() => plan('focus_group')}>Plan this</button></div>
          <div className="box rv"><Ill k="app" /><span className="tag">Watch them use it</span><h3>App and prototype testing</h3><p>People try your app, website or clickable prototype while we watch where they get stuck.</p><button type="button" className="xb ghost" onClick={() => plan('app_testing')}>Plan this</button></div>
          <div className="box rv"><Ill k="interview" /><span className="tag">One to one</span><h3>One-to-one interviews</h3><p>Deeper conversations, in person, by phone or as recorded video answers.</p><button type="button" className="xb ghost" onClick={() => plan('interview')}>Plan this</button></div>
          <div className="box rv"><Ill k="survey" /><span className="tag">A few hundred people</span><h3>Quick demand surveys</h3><p>Ask a few hundred people the questions that tell you whether it's worth building.</p><button type="button" className="xb ghost" onClick={() => plan('survey')}>Plan this</button></div>
          <div className="box mint rv"><IllWhite /><span className="tag" style={{ background: '#fff' }}>Example brief</span><p className="hand" style={{ fontSize: '30px', lineHeight: 1.05, color: 'var(--green)' }}>“Talk to 8 Gen Z music-streaming users in Accra about whether they'd pay for a student plan.”</p></div>
        </div>
      </div></section>

      <section className="sec"><div className="wrap split">
        <div className="rv"><div className="eb">Who takes part</div><h2>You approve<br />every person.</h2><p style={{ color: 'var(--mute)', margin: '18px 0 22px', maxWidth: '440px' }}>We screen by age, location, habits or your own questions. You approve the shortlist.</p>
          <ul className="ticks" style={{ fontSize: '16px' }}><li>Everyone is checked with an ID and a selfie</li><li>See who took part, and why they fit</li><li>Join in person, watch on a call, or let us run it without you</li></ul></div>
        <div className="slist rv" aria-label="Example applicant shortlist">
          <div className="shead"><div><small>Applicants · Example</small><h3>Gen Z music streamers</h3></div><div className="scount"><b><Count v={String(selected)} /></b><span>of 12 selected</span></div></div>
          <div className="smeter"><i style={{ width: `${(selected / 12) * 100}%` }} /></div>
          <div>{sl.map((p, i) => <button key={p.i} type="button" className={`srow${p.s === 'Selected' ? ' on' : ''}`} aria-pressed={p.s === 'Selected'} onClick={() => flip(i)}><i>{p.i}</i><span>{p.n}<small>{p.d}</small></span><em>{p.s}</em></button>)}</div>
          <p className="shint">Tap a person to select them.</p>
        </div>
      </div></section>

      <section className="sec dark"><div className="wrap">
        <div className="head rv"><div><div className="eb">How it works</div><h2>From idea to answer<br /><em>in four steps.</em></h2></div></div>
        <div className="steps4">
          <div className="step rv"><b>1</b><div><h3>Tell us your idea</h3><p>What you want to learn, and who you want to hear from.</p></div></div>
          <div className="step rv"><b>2</b><div><h3>We find the right people</h3><p>We screen by age, location, habits or your own questions. You approve the shortlist.</p></div></div>
          <div className="step rv"><b>3</b><div><h3>We run the session</h3><p>In person or remote, recorded, with you watching if you like.</p></div></div>
          <div className="step rv"><b>4</b><div><h3>You get the results</h3><p>Recordings, notes, the main findings and what we'd do next.</p></div></div>
        </div>
      </div></section>

      <section className="sec"><div className="wrap split">
        <div className="rv"><div className="eb">What you get</div><h2>Answers you<br />can act on.</h2><p style={{ color: 'var(--mute)', margin: '18px 0 22px', maxWidth: '440px' }}>Not just opinions. You see who said what, and why it matters for your idea.</p>
          <ul className="ticks" style={{ fontSize: '16px' }}><li>Who took part, and why they fit</li><li>Recordings, and notes or transcripts</li><li>A short summary of what we learned</li><li>Clear next steps: build, change or stop</li></ul>
          <p className="fine">Want a specific method, like usability testing or pricing research? <Link to="/research" className="lnk">See all research methods</Link>. Need field work instead? <Link to="/field-work" className="lnk">See field work</Link>.</p></div>
        <div className="box rv" style={{ padding: '32px' }}><small style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--mute)', fontSize: '13px' }}><span>Checkout test · findings</span><span>Example</span></small><h3 style={{ fontSize: '28px', margin: '4px 0 14px' }}>Where did checkout go wrong?</h3>
          <div className="bars">{([['Delivery fee was a surprise', '46%'], ['MoMo payment failed', '28%'], ["Couldn't find my size", '18%'], ['Something else', '8%']] as const).map(([l, v]) => <div className="bar" key={l}><div><span>{l}</span><b>{v}</b></div><i style={{ '--w': v } as React.CSSProperties} /></div>)}</div></div>
      </div></section>

      <FaqSection k="validate" title={<>Questions from<br />founders.</>} tight reply />
      <BriefSection tight title="What do you want to test?" text="Share your idea and who it's for. We'll call or WhatsApp you within 1 working day with a plan and a fixed price. Nothing is final until you say go."
        ticks={['The right people, checked by us', 'A fixed price before anything starts', 'Recordings and results you can share']}
        preset={preset} tag="Idea validation" placeholder="e.g. Ask 8 Gen Z music streamers in Accra if they’d pay for a student plan" />
    </div>
  )
}

/** The lightbulb drawing on a white tile, as on the example-brief card. */
const IllWhite = () => <span className="ill" style={{ background: '#fff' }} aria-hidden="true"><svg viewBox="0 0 64 64"><path className="y" d="M32 6a16 16 0 0 0-9 29.2c2 1.4 3 3.4 3 5.8h12c0-2.4 1-4.4 3-5.8A16 16 0 0 0 32 6z" /><path d="M26 47h12M27 53h10M30 59h4" /><path d="M8 22H3M61 22h-5M13 8l-3.5-3.5M51 8l3.5-3.5" /></svg></span>
