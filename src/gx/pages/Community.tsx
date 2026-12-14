import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import People, { PeopleStrip } from '../../components/People'
import { listListings } from '../../lib/api'
import { isOpen } from '../../lib/format'
import { useAsync } from '../../lib/session'
import { Arrow, FaqSection, GigTile, Ill, photo } from '../kit'

/* Panel figures from the design. They are marked "Sample figures" on the page until we swap in real numbers. */
const NUMS: [string, string][] = [['10,000+', 'verified members'], ['40+', 'universities and colleges'], ['24h', 'to check submitted work'], ['₵480K+', 'paid out to MoMo']]
const BRK: Record<string, [string, [string, number][]]> = {
  Age: ['Skews young, with every adult age group represented.', [['18–24', 44], ['25–34', 31], ['35–44', 14], ['45–54', 7], ['55+', 4]]],
  Work: ['Students lead, with workers and traders well represented.', [['Student', 55], ['Full-time', 22], ['Self-employed / trader', 14], ['Part-time', 6], ['Not working', 3]]],
  Region: ['Strongest in Greater Accra, reaching every region by phone and online.', [['Greater Accra', 49], ['Ashanti', 19], ['Central', 8], ['Western', 7], ['Northern', 5], ['Other regions', 12]]],
  Phone: ['Android-first, like Ghana.', [['Android', 78], ['iPhone', 22]]],
}
const SEGS: [string, string, string][] = [['focus', 'Students', 'University, polytechnic and college students.'], ['interview', 'Professionals', 'Bankers, marketers, developers and health workers.'], ['survey', 'Traders', 'Market traders, shop owners and small businesses.'], ['app', 'Households', 'Parents, farmers and everyday app users.']]
const PERSONAS = ['Student', 'Market trader', 'Nurse', 'Cocoa farmer', 'Shop owner', 'Banker', 'Pharmacist', 'Parent', 'Developer', 'Marketer', 'Salon owner', 'Driver', 'Home chef', 'Office worker', 'Designer', 'Food vendor', 'MoMo user', 'Music streamer', 'Farmer', 'Young professional', 'Small business owner', 'Health worker', 'Postgraduate', 'Ride-hailing user']
const initials = (p: string) => p.split(' ').map((w) => w[0]).join('').slice(0, 2)

function Track({ list, dir }: { list: string[]; dir: 1 | -1 }) {
  return (
    <div className="ptrack" data-dir={dir}>
      {list.map((p) => <span key={p}><i>{initials(p)}</i>{p}</span>)}
      {list.map((p) => <span key={`d-${p}`} aria-hidden="true"><i>{initials(p)}</i>{p}</span>)}
    </div>
  )
}

function Breakdown() {
  const [k, setK] = useState('Age')
  const [cap, rows] = BRK[k]
  const top = rows.reduce((a, b) => (b[1] > a[1] ? b : a))
  // bars grow from zero each time the tab changes, as in the design
  const [grown, setGrown] = useState(false)
  useEffect(() => { setGrown(false); const r = requestAnimationFrame(() => requestAnimationFrame(() => setGrown(true))); return () => cancelAnimationFrame(r) }, [k])
  return (
    <div className="brk2 rv">
      <div className="filters" role="group" aria-label="Breakdown">{Object.keys(BRK).map((x) => <button key={x} type="button" aria-pressed={x === k} onClick={() => setK(x)}>{x}</button>)}</div>
      <div className="brkbody">
        <div className="brklead"><strong>{top[1]}%</strong><p><b style={{ color: 'var(--ink)', fontWeight: 600 }}>{top[0]}</b> is the largest group. {cap}</p></div>
        <div className="bars">{rows.map(([l, v]) => <div className="bar" key={`${k}-${l}`}><div><span>{l}</span><b>{v}%</b></div><i style={{ '--w': grown ? `${v}%` : '0%' } as React.CSSProperties} /></div>)}</div>
      </div>
    </div>
  )
}

export default function Community() {
  const gigs = useAsync(() => listListings(), [])
  const live = (gigs.data ?? []).filter(isOpen)
  return (
    <div>
      <section className="phc"><div className="wrap"><div className="eb">Our community</div><h1>Real people across Ghana. <em>Get paid for being you.</em></h1><p className="lede">Students, workers, traders, parents and professionals earn money sharing their opinions and doing small jobs for real businesses. Paid to your MoMo.</p><div className="acts"><Link to="/signup?type=general" className="xb solid">Sign up free<Arrow /></Link><Link to="/signup" className="xb ghost">I'm a student</Link></div><p className="note">Free to join · 10 welcome points when you're verified</p></div>
        <div className="ibw rv"><PeopleStrip mode="earn" label="People on Gigotter. Tap a person to see gigs that fit." /></div></section>

      <section className="sec"><div className="wrap">
        <div className="chead rv"><div className="eb">By the numbers</div><h2>A panel we recruit<br />and check ourselves.</h2><p>Every member shows an ID and a matching selfie before they take part. <span className="sample">Sample figures</span></p></div>
        <div className="nums rv">{NUMS.map(([v, t]) => <div key={t}><strong>{v}</strong><span>{t}</span></div>)}</div>
      </div></section>

      <section className="personas" aria-label="Kinds of people on Gigotter"><Track list={PERSONAS} dir={1} /><Track list={[...PERSONAS].reverse()} dir={-1} /></section>

      <section className="sec"><div className="wrap">
        <div className="chead rv"><div className="eb">Segments</div><h2>Reach exactly<br />who you need.</h2><p>Screen by age, place, school, job or your own questions.</p></div>
        <div className="segs4">{SEGS.map(([il, h, p]) => <article className="sg4 rv" key={h}><Ill k={il} /><h3>{h}</h3><p>{p}</p></article>)}</div>
        <div className="ccta rv"><Link to="/field-work#brief" className="xb solid">Recruit from the panel<Arrow /></Link></div>
      </div></section>

      <section className="sec tight"><div className="wrap">
        <div className="chead rv"><div className="eb">Panel breakdown</div><h2>Who's in the panel.</h2><p><span className="sample">Sample figures</span></p></div>
        <Breakdown />
      </div></section>

      <section className="sec dark"><div className="wrap">
        <div className="head rv"><div><div className="eb">How it works</div><h2>From sign-up to<br /><em>first payment.</em></h2></div><p style={{ color: 'rgba(243,245,238,.65)' }}>Get checked once. Then pick gigs that fit you, or get picked for studies that need someone like you.</p></div>
        <div className="grid3" style={{ gap: '14px' }}>
          <div className="step rv"><b>1</b><div><h3>Sign up in 2 minutes</h3><p>Free. Add your ID, a selfie and your MoMo number once, and we check it, usually within 24 hours.</p></div></div>
          <div className="step rv"><b>2</b><div><h3>Pick gigs that fit you</h3><p>Every gig shows the pay, what to do and where. For studies that need certain people, answer a few questions and we pick who fits.</p></div></div>
          <div className="step rv"><b>3</b><div><h3>Get paid to MoMo</h3><p>Do the work and send it in. Once we've checked it, the money goes to your MoMo, with an emailed receipt.</p></div></div>
        </div>
      </div></section>

      {live.length > 0 && (
        <section className="sec"><div className="wrap">
          <div className="head rv"><div><div className="eb">{live.length} open now</div><h2>Gigs you could<br />join today.</h2></div><p>Real gigs, with the real pay. <Link to="/gigs" className="lnk">See all gigs</Link></p></div>
          <div className="gigs">{live.slice(0, 3).map((l) => <GigTile key={l.id} l={l} />)}</div>
        </div></section>
      )}

      <section className={`sec${live.length ? ' tight' : ''}`}>
        <div className="wrap"><div className="chead rv"><div className="eb">Who’s on Gigotter</div><h2>Student. Trader. Nurse. Farmer.<br /><em style={{ fontStyle: 'normal', color: 'var(--green)' }}>And you.</em></h2><p>Tap a person to see gigs that fit.</p></div></div>
        <People mode="earn" gx />
      </section>

      <section className="sec"><div className="wrap split safe2">
        <div className="rv"><div className="eb">Safe and real</div><h2>Everyone<br />is checked.</h2><p style={{ color: 'var(--mute)', margin: '20px 0 24px', maxWidth: '420px', fontSize: '17px' }}>We check every account once. Joining is free, and only our team ever sees your ID.</p>
          <ul className="ticks" style={{ fontSize: '16px', gap: '12px' }}><li>Ghana Card or student ID</li><li>A selfie that matches your ID</li><li>Your MoMo number, so you get paid</li><li>Checked by a real person on our team</li></ul></div>
        <figure className="rv"><img src={photo('street')} alt="A Gigotter field team going over a form" loading="lazy" /></figure>
      </div></section>

      <FaqSection k="community" title={<>Questions about<br />joining.</>} tight />
    </div>
  )
}
