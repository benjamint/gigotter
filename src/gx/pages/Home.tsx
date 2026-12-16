import { PeopleStrip } from '../../components/People'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { listListings, listRewardItems, listTestimonials } from '../../lib/api'
import { isOpen } from '../../lib/format'
import { useAsync } from '../../lib/session'
import type { RewardItem } from '../../lib/types'
import { Arrow, FaqSection, GigTile, Ill, Quotes, photo } from '../kit'

type Mode = 'biz' | 'earn'
const MODES: Record<Mode, { h: [string, string]; s: string }> = {
  biz: { h: ['Get things done on the ground', 'in Ghana.'], s: 'Reach real people for customer outreach, idea testing, shop visits and more. We recruit and verify our network ourselves, so you can find the right people and get reliable results.' },
  earn: { h: ['Do gigs.', 'Get paid straight to MoMo.'], s: 'Students and non-students across Ghana: find paid gigs near you. Join focus groups, test apps or visit local shops. See the pay before you start. It’s free to join.' },
}

/** Up to four rewards for the teaser, like the design: the welcome airtime, a voucher, the T-shirt and the tote when we have them. */
function pickRewards(all: RewardItem[]): RewardItem[] {
  const want = [/airtime/i, /melcom/i, /t-?shirt/i, /tote/i]
  const out: RewardItem[] = []
  for (const re of want) { const r = all.find((x) => re.test(x.name) && !out.includes(x)); if (r) out.push(r) }
  for (const r of all) { if (out.length >= 4) break; if (!out.includes(r)) out.push(r) }
  return out.slice(0, 4).sort((a, b) => a.points_cost - b.points_cost)
}
const shortName = (n: string) => n.replace(/\s*\(.*?\)\s*/g, ' ').replace(/\bUGift\s+/i, '').trim()

/** Home, for businesses ("/") or earners ("/earn"). The switch swaps the hero, the photo strip and the sections below. */
export default function Home() {
  const loc = useLocation()
  const initial: Mode = 'earn' // the home page opens on "I want to earn"; businesses switch with the toggle
  const [mode, setMode] = useState<Mode>(initial)
  const [out, setOut] = useState(false)
  const [swapped, setSwapped] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const swap = (m: Mode) => {
    if (m === mode) return
    clearTimeout(timer.current)
    setSwapped(true)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setMode(m); window.dispatchEvent(new CustomEvent('gx-mode', { detail: m })); return }
    setOut(true)
    timer.current = window.setTimeout(() => { setMode(m); setOut(false) }, 250)
    window.dispatchEvent(new CustomEvent('gx-mode', { detail: m }))
  }
  useEffect(() => () => clearTimeout(timer.current), [])

  const gigs = useAsync(() => listListings(), [])
  const live = (gigs.data ?? []).filter(isOpen).slice(0, 3)
  const quotes = useAsync(() => listTestimonials(), [])
  const rewards = useAsync(() => listRewardItems(), [])
  const chips = pickRewards(rewards.data ?? [])
  const m = MODES[mode]
  const sw = (extra: string) => `${extra} swap${out ? ' out' : ''}`

  return (
    <div>
      <section className="hero2">
        <div className="wrap">
          <div className="who in2" role="group" aria-label="I am here to">
            <button type="button" aria-pressed={mode === 'earn'} onClick={() => swap('earn')}>I want to earn</button>
            <button type="button" aria-pressed={mode === 'biz'} onClick={() => swap('biz')}>I need work done</button>
          </div>
          <h1 className={sw('h1x')}>{m.h.map((x) => <span key={x} style={swapped ? { animation: 'none' } : undefined}>{x}</span>)}</h1>
          <p className={sw('hsub in3')}>{m.s}</p>
          <div className={sw('hcta in5')}>
            {mode === 'biz'
              ? <><Link className="xb solid" to="/validate">Validate an idea<Arrow /></Link><Link className="xb ghost" to="/field-work">Get field work done</Link></>
              : <><Link className="xb solid" to="/gigs">Find paid work<Arrow /></Link><Link className="xb ghost" to="/signup">Sign up free</Link></>}
          </div>
        </div>
        <PeopleStrip key={mode} mode={mode === 'earn' ? 'earn' : 'business'} className={sw('strip md in6')} id="hstrip" label="People on Gigotter. Hover a card for details, tap to see more." />
      </section>

      {mode === 'biz' ? (
        <div className={`mode${out ? ' out' : ''}`} key="biz">
          <section className="sec">
            <div className="wrap">
              <div className="chead rv"><div className="eb">What we do</div><h2>Three ways to get<br />real answers.</h2><p>One network of checked people across Ghana, for founders, businesses and research teams.</p></div>
              <div className="paths">
                <article className="path rv"><figure><img src={photo('workshop')} alt="Young people planning around a table" loading="lazy" /></figure><div className="b"><span className="tag">Idea validation</span><h3>Know if it works before you build it.</h3><ul className="ticks"><li>Focus groups and design workshops</li><li>App and prototype testing</li><li>Recordings, findings and next steps</li></ul><Link className="xb solid" to="/validate">Validate an idea</Link></div></article>
                <article className="path rv"><figure><img src={photo('hallway')} alt="A research team talking in a hallway" loading="lazy" /></figure><div className="b"><span className="tag">Research</span><h3>Talk to exactly the people you need.</h3><ul className="ticks"><li>Interviews and usability tests</li><li>Surveys and pricing studies</li><li>Recordings and results you can share</li></ul><Link className="xb solid" to="/research">Plan a study</Link></div></article>
                <article className="path rv"><figure><img src={photo('street')} alt="A field team going over a form outside" loading="lazy" /></figure><div className="b"><span className="tag">Field work</span><h3>Work done on the ground, anywhere in Ghana.</h3><ul className="ticks"><li>Customer sign-ups, surveys and shop visits</li><li>A photo and location with every job</li><li>Pay only for work that passes our check</li></ul><Link className="xb solid" to="/field-work">Get field work done</Link></div></article>
              </div>
            </div>
          </section>
          <section className="sec dark">
            <div className="wrap">
              <div className="head rv"><div><div className="eb">How it works</div><h2>You tell us. We find the people.<br /><em>You get the proof.</em></h2></div></div>
              <div className="how">
                <div className="steps">
                  <div className="step rv"><b>1</b><div><h3>Tell us what you need</h3><p>What you want to learn or get done, who you want to reach and where.</p></div></div>
                  <div className="step rv"><b>2</b><div><h3>We find the right people and run it</h3><p>Checked people across Ghana, picked for your project. You approve who takes part.</p></div></div>
                  <div className="step rv"><b>3</b><div><h3>You get proof and results</h3><p>Recordings, photos, locations and findings. You only pay for work that's real.</p></div></div>
                </div>
                <aside className="result rv" aria-label="Example focus group result">
                  <small><span>Focus group · results</span><span>Example</span></small>
                  <h3>Gen Z music streamers</h3>
                  <div className="row"><div><span>Took part</span><strong>8 of 8</strong></div><i style={{ '--w': '100%' } as React.CSSProperties} /></div>
                  <div className="row"><div><span>Would pay for it</span><strong>5 of 8</strong></div><i style={{ '--w': '62.5%' } as React.CSSProperties} /></div>
                  <p className="hand">recording + findings attached</p>
                </aside>
              </div>
            </div>
          </section>
          <section className="sec"><div className="wrap">
            <div className="chead rv"><div className="eb">Pricing</div><h2>Pay only for<br />what's real.</h2><p>A price per job and a total that won't go up. You never pay for work that fails our check.</p></div>
            <div className="ccta rv" style={{ gap: '12px' }}><Link className="xb solid" to="/field-work#brief">Start a project<Arrow /></Link><Link className="xb ghost" to="/pricing">See pricing</Link></div>
          </div></section>
          <FaqSection k="homebiz" title={<>Questions from<br />businesses.</>} tight />
        </div>
      ) : (
        <div className={`mode${out ? ' out' : ''}`} key="earn">
          <section className="sec"><div className="wrap">
            <div className="chead rv"><div className="eb">Why Gigotter</div><h2>Real gigs.<br />Real money.</h2><p>For students and anyone in Ghana aged 18 or over. No fees, no chasing anyone.</p></div>
          </div></section>
          <section className="sec tight"><div className="wrap">
            <div className="head rv"><div><div className="eb">Open now</div><h2>Gigs you could<br />start this week.</h2></div><p>Every gig shows the pay, what to do and where, before you join. <Link className="lnk" to="/gigs">See all gigs</Link></p></div>
            {live.length ? <div className="gigs">{live.map((l) => <GigTile key={l.id} l={l} />)}</div> : gigs.loading ? null : <p className="asof">No open gigs right now. New ones are added every week.</p>}
          </div></section>
          <section className="sec"><div className="wrap">
            <div className="chead rv"><div className="eb">Ways to earn</div><h2>Pick what fits<br />your day.</h2><p>Between lectures, after work or at weekends. From home or around town.</p></div>
            <div className="segs4">
              <article className="sg4 rv"><Ill k="focus" /><h3>Focus groups</h3><p>Share your opinion in a small group. Paid for your time.</p></article>
              <article className="sg4 rv"><Ill k="interview" /><h3>Interviews</h3><p>A one-to-one chat, in person, by phone or on video.</p></article>
              <article className="sg4 rv"><Ill k="app" /><h3>App tests</h3><p>Try new apps and websites and say what works.</p></article>
              <article className="sg4 rv"><Ill k="survey" /><h3>Field jobs</h3><p>Sign up shops and run surveys near you. Paid per job.</p></article>
            </div>
          </div></section>
          <section className="sec dark"><div className="wrap">
            <div className="head rv"><div><div className="eb">How it works</div><h2>From sign-up to<br /><em>first payment.</em></h2></div></div>
            <div className="grid3" style={{ gap: '14px' }}>
              <div className="step rv"><b>1</b><div><h3>Get checked once</h3><p>Add your ID, a selfie and your MoMo number. Students also add a student ID. Usually checked within 24 hours.</p></div></div>
              <div className="step rv"><b>2</b><div><h3>Pick a gig</h3><p>Near you or from home. Every gig shows the pay and exactly what to send.</p></div></div>
              <div className="step rv"><b>3</b><div><h3>Get paid to MoMo</h3><p>Once we've checked your work, the money goes to your MoMo, with a receipt by email.</p></div></div>
            </div>
            <div className="rv" style={{ marginTop: '40px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}><Link className="xb" style={{ background: 'var(--sun)', color: 'var(--night)' }} to="/signup">Sign up free<Arrow /></Link><Link className="xb ghost" style={{ background: 'transparent', color: '#F3F5EE', boxShadow: 'inset 0 0 0 1px rgba(243,245,238,.3)' }} to="/gigs">Browse gigs first</Link></div>
          </div></section>
          <section className="sec"><div className="wrap">
            <div className="rwt rv"><div><div className="eb">Rewards</div><h2>Earn points too.</h2><p>Get a point every day you log in, and more on some gigs. Swap them for airtime, data, vouchers and Gigotter merch.</p><Link className="xb solid" to="/rewards">See rewards</Link></div>
              {chips.length > 0 && <div className="rwt-chips">{chips.map((r) => <span key={r.id}><b>{r.points_cost.toLocaleString('en-GB')} pts</b>{shortName(r.name)}</span>)}</div>}</div>
          </div></section>
          {(quotes.data?.length ?? 0) > 0 && (
            <section className="sec tight"><div className="wrap">
              <div className="chead rv"><div className="eb">From students</div><h2>In their own words.</h2></div>
              <Quotes items={quotes.data ?? []} />
            </div></section>
          )}
          <FaqSection k="homeearn" title={<>Questions about<br />earning.</>} />
        </div>
      )}
    </div>
  )
}
