/**
 * Shared pieces of the redesign (src/gx). Markup and copy follow the design file one for one;
 * the photos are ours. Everything renders inside a `.gx` root so its styles never leak.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { CATEGORIES, GIG_TYPES, type Listing, type Testimonial } from '../lib/types'
import { coverFor, isOpen, maxEarn, money, payLine, spotsLeft, timeLeft } from '../lib/format'
import { audienceOf, isApply } from '../lib/audience'
import { GIG_COVERS } from '../lib/images'

export const Arrow = ({ w = '1.8' }: { w?: string }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={w} aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
)

/* ---------- small icons (24×24 line) ---------- */
const I: Record<string, ReactNode> = {
  users: <><path d="M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1" /><circle cx="9.5" cy="7" r="3.5" /><path d="M19 8v6M22 11h-6" /></>,
  chat: <path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.1-4.6A8 8 0 1 1 21 12z" />,
  shop: <><path d="M4 10h16l-1.5-5h-13z" /><path d="M5 10v9h14v-9M10 19v-5h4v5" /></>,
  list: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 9h6M9 13h6M9 17h3" /></>,
  phone: <><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></>,
  pin: <><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  id: <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="11" r="2.2" /><path d="M6 16c.6-1.4 1.7-2 3-2s2.4.6 3 2M14 10h4M14 13h3" /></>,
  cam: <><path d="M4 8h3l2-2.5h6L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.2" /></>,
  target: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r=".8" /></>,
  sheet: <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M4 10h16M4 15h16M10 4v16" /></>,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M6 11a6 6 0 0 0 12 0M12 17v4" /></>,
  coin: <><circle cx="12" cy="12" r="8" /><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1.1 0-2-.5-2.5-1.5M12 6.5v1.5M12 16v1.5" /></>,
  brief: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5h6v2M3 12h18" /></>,
  globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3 2" /></>,
  lock: <><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></>,
  shield: <><path d="M12 3l7 3v5.5c0 4.5-3 7.8-7 9.5-4-1.7-7-5-7-9.5V6z" /><path d="M9 12l2 2 4-4" /></>,
}
export const Ico = ({ k, style }: { k: string; style?: React.CSSProperties }) => <svg className="ico" viewBox="0 0 24 24" aria-hidden="true" style={style}>{I[k]}</svg>
/** A row of icon + heading + text, as in the design's `.work` grids. */
export const IconRows = ({ rows }: { rows: [string, string, string][] }) => <>{rows.map(([k, h, p]) => <div key={h}><Ico k={k} /><h3>{h}</h3><p>{p}</p></div>)}</>

/* ---------- line illustrations (64×64, green line + one yellow accent) ---------- */
const ILL: Record<string, ReactNode> = {
  focus: <><path className="y" d="M41 5h15a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-8l-5 4v-4h-2a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z" /><circle cx="14" cy="27" r="5" /><circle cx="32" cy="22" r="5" /><circle cx="50" cy="30" r="5" /><path d="M6 44c0-6 3.5-10 8-10s8 4 8 10M24 44c0-7 3.5-12 8-12s8 5 8 12M42 44c0-5 3.5-8 8-8s8 3 8 8" /><path d="M4 44h56M12 44v14M52 44v14" /></>,
  workshop: <><rect x="8" y="6" width="48" height="36" rx="3" /><path d="M20 42l-7 16M44 42l7 16M32 42v8" /><rect x="14" y="12" width="10" height="10" rx="1.5" /><rect x="27" y="12" width="10" height="10" rx="1.5" /><rect className="y" x="40" y="12" width="10" height="10" rx="1.5" transform="rotate(6 45 17)" /><rect x="14" y="26" width="10" height="10" rx="1.5" /><path d="M29 31h19" /></>,
  app: <><rect x="18" y="5" width="26" height="50" rx="5" /><path d="M27 49h8M24 15h14M24 21h9" /><rect x="24" y="27" width="14" height="9" rx="2" /><circle className="y" cx="46" cy="44" r="6" /><path d="M53 35a11 11 0 0 1 2.5 9M56 30a16 16 0 0 1 4 14" /></>,
  interview: <><path d="M7 6h20a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H16l-6 5v-5H7a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z" /><path className="y" d="M57 14H37a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h11l6 5v-5h3a3 3 0 0 0 3-3v-8a3 3 0 0 0-3-3z" /><circle cx="15" cy="37" r="6" /><circle cx="49" cy="41" r="6" /><path d="M4 60c0-8 5-13 11-13s11 5 11 13M38 60c0-7 5-11 11-11s11 4 11 11" /></>,
  survey: <><rect x="13" y="9" width="38" height="49" rx="4" /><rect x="24" y="5" width="16" height="8" rx="2" /><rect className="y" x="20" y="21" width="7" height="7" rx="1.5" /><path d="M21.5 24.5l2 2 3.5-4M32 25h13" /><rect x="20" y="33" width="7" height="7" rx="1.5" /><path d="M32 37h13" /><rect x="20" y="45" width="7" height="7" rx="1.5" /><path d="M32 49h9" /></>,
  discovery: <><circle cx="27" cy="27" r="17" /><path d="M39.5 39.5L56 56" /><path className="y" d="M27 37s-7-6.5-7-11.5a7 7 0 0 1 14 0C34 30.5 27 37 27 37z" /><circle cx="27" cy="25.5" r="2.2" /></>,
  concept: <><rect x="5" y="10" width="23" height="34" rx="3" /><rect x="36" y="10" width="23" height="34" rx="3" /><path d="M10 18h13M10 24h9M10 36h13M41 18h13M41 24h9M41 36h13" /><circle className="y" cx="47.5" cy="52" r="7" /><path d="M44.5 52l2.2 2.2 4-4.2" /></>,
  creative: <><path d="M8 25v14h8l18 11V14L16 25z" /><path d="M41 24a10 10 0 0 1 0 16" /><path d="M17 39l3 13h7l-2.5-11" /><path className="y" d="M53 6l2.2 4.6 5 .7-3.6 3.5.8 5-4.4-2.4-4.4 2.4.8-5-3.6-3.5 5-.7z" /></>,
  pricing: <><path d="M7 31V9a2 2 0 0 1 2-2h22l25 25-24 24z" /><circle cx="18" cy="18" r="4" /><circle className="y" cx="47" cy="49" r="10" /><path d="M50 45.5a4.5 4.5 0 1 0 0 7" /><path d="M47 42.5v13" /></>,
  idea: <><path className="y" d="M32 6a16 16 0 0 0-9 29.2c2 1.4 3 3.4 3 5.8h12c0-2.4 1-4.4 3-5.8A16 16 0 0 0 32 6z" /><path d="M26 47h12M27 53h10M30 59h4" /><path d="M8 22H3M61 22h-5M13 8l-3.5-3.5M51 8l3.5-3.5" /></>,
}
export const Ill = ({ k }: { k: string }) => <span className="ill" aria-hidden="true"><svg viewBox="0 0 64 64">{ILL[k]}</svg></span>

/* ---------- photo strips (flat, slow loop, pause on hover) ---------- */
const P: Record<string, string> = {
  chart: '/images/gig-focus-group.jpg', clipboard: '/images/photos/clipboard.jpg', concept: '/images/validate/surveys.jpg',
  fieldint: '/images/photos/field-interview.jpg', folders: '/images/methods/pricing-conjoint.jpg', 'g-cocoa': '/images/people/farmer.jpg',
  hallway: '/images/methods/discovery-research.jpg', interview: '/images/photos/interview.jpg', interview2: '/images/validate/interviews.jpg',
  laptop: '/images/validate/app-testing.jpg', listen: '/images/community-picked.jpg', overhead: '/images/photos/team-table.jpg',
  phones: '/images/photos/phones.jpg', plans: '/images/photos/charts.jpg', reading: '/images/photos/community.jpg', shop: '/images/step-field.jpg',
  sofa: '/images/validate/focus-groups.jpg', standing: '/images/photos/team-review.jpg', stickies: '/images/photos/workshop.jpg',
  street: '/images/photos/street-chat.jpg', workshop: '/images/validate/design-thinking.jpg',
}
export const photo = (k: string) => P[k]
const D: Record<string, [string, string, string]> = {
  fg: ['Focus group', 'Six to ten of the exact people you want to reach, talking through your idea.', '/validate'],
  ui: ['User interview', 'One-to-one conversations that show what people need, and why.', '/research/user-interviews'],
  ws: ['Design workshop', 'Map the problem, sketch ideas and test them with real users.', '/validate'],
  ct: ['Concept test', 'Test the idea or prototype before you spend on building it.', '/research/concept-prototype-testing'],
  at: ['App testing', 'People try your app or website while we watch where they get stuck.', '/research/usability-testing'],
  fw: ['Field work', 'Customer sign-ups, surveys and shop visits, with a photo and location for every job.', '/field-work'],
  pw: ['Proof of work', 'Photos, locations, contact details or answers. We block repeats.', '/field-work'],
  dr: ['Discovery research', 'Find the real problems worth solving, before you decide what to build.', '/research/discovery-research'],
  rs: ['Results', 'Recordings, notes, the main findings and what we’d do next.', '/validate'],
  sv: ['Surveys', 'Answers from many people, in person, by phone or online.', '/research/surveys'],
  pr: ['Pricing research', 'Find the price people will pay, and the features that matter most.', '/research/pricing-conjoint'],
  cr: ['Creative testing', 'Test ads, packaging and campaigns before you spend on them.', '/research/creative-concept-testing'],
  rt: ['Research team', 'We find your people, run the sessions and send you the results.', '/research'],
  e_st: ['Students', 'University and college students across Ghana.', '/community'],
  e_yp: ['Young professionals', 'Bankers, marketers, developers and office workers.', '/community'],
  e_tr: ['Traders', 'Market traders, shop owners and small business owners.', '/community'],
  e_fa: ['Farmers', 'Farmers and people in farming communities.', '/gigs'],
  e_ap: ['App users', 'Mobile money, music, ride-hailing and shopping app users.', '/gigs'],
  e_fg: ['Focus groups', 'Share your opinion in a small group discussion. Paid for your time.', '/gigs'],
  e_iv: ['Interviews', 'A one-to-one chat, in person, by phone or on video.', '/gigs'],
  e_fj: ['Field jobs', 'Sign up customers and visit shops near you. Paid per job.', '/gigs'],
}
const SETS: Record<string, [string, string][]> = {
  biz: [['standing', 'ct'], ['street', 'fw'], ['sofa', 'fg'], ['interview', 'ui'], ['overhead', 'ws'], ['fieldint', 'sv'], ['clipboard', 'pw'], ['plans', 'dr'], ['listen', 'fg'], ['chart', 'rs']],
  earn: [['phones', 'e_ap'], ['concept', 'e_st'], ['street', 'e_fj'], ['shop', 'e_tr'], ['g-cocoa', 'e_fa'], ['hallway', 'e_yp'], ['listen', 'e_fg'], ['interview2', 'e_iv']],
  validate: [['workshop', 'ws'], ['standing', 'ct'], ['sofa', 'fg'], ['interview', 'ui'], ['stickies', 'ws'], ['overhead', 'ws'], ['reading', 'at'], ['listen', 'fg']],
  field: [['street', 'fw'], ['fieldint', 'sv'], ['clipboard', 'pw'], ['shop', 'fw'], ['phones', 'at'], ['chart', 'rs'], ['laptop', 'rt'], ['folders', 'rs']],
  research: [['hallway', 'rt'], ['interview2', 'ui'], ['reading', 'at'], ['interview', 'ui'], ['concept', 'ct'], ['stickies', 'cr'], ['chart', 'pr'], ['sofa', 'fg']],
  community: [['concept', 'e_st'], ['hallway', 'e_yp'], ['shop', 'e_tr'], ['g-cocoa', 'e_fa'], ['phones', 'e_ap'], ['listen', 'e_fg'], ['interview2', 'e_iv'], ['street', 'e_fj']],
  'm-user-interviews': [['interview', 'ui'], ['interview2', 'ui'], ['listen', 'fg'], ['fieldint', 'sv'], ['sofa', 'fg'], ['reading', 'at']],
  'm-usability-testing': [['phones', 'at'], ['reading', 'at'], ['concept', 'ct'], ['laptop', 'rt'], ['interview2', 'ui'], ['standing', 'ct']],
  'm-concept-prototype-testing': [['standing', 'ct'], ['concept', 'ct'], ['stickies', 'ws'], ['reading', 'at'], ['workshop', 'ws'], ['overhead', 'ws']],
  'm-discovery-research': [['plans', 'dr'], ['fieldint', 'sv'], ['street', 'fw'], ['shop', 'fw'], ['listen', 'fg'], ['sofa', 'fg']],
  'm-surveys': [['clipboard', 'pw'], ['street', 'fw'], ['fieldint', 'sv'], ['phones', 'at'], ['chart', 'rs'], ['g-cocoa', 'fw']],
  'm-creative-concept-testing': [['stickies', 'cr'], ['sofa', 'fg'], ['standing', 'ct'], ['reading', 'at'], ['workshop', 'ws'], ['folders', 'rs']],
  'm-pricing-conjoint': [['chart', 'pr'], ['folders', 'rs'], ['interview2', 'ui'], ['laptop', 'rt'], ['hallway', 'rt'], ['clipboard', 'pw']],
}

export function Strip({ set, className = 'strip md', id, label }: { set: string; className?: string; id?: string; label: string }) {
  const items = SETS[set] ?? []
  const card = ([img, key]: [string, string], dup: boolean, i: number) => {
    const [t, d, to] = D[key]
    return (
      <li className="sitem" key={`${dup ? 'd' : 'o'}${i}`} aria-hidden={dup || undefined}>
        <Link className="scard" to={to} tabIndex={dup ? -1 : undefined}>
          <img src={P[img]} alt={dup ? '' : t} loading="lazy" decoding="async" draggable={false} />
          <i className="sbadge" aria-hidden="true"><img src="/logo-otter.png" alt="" style={{ position: 'static', width: '16px', height: 'auto' }} /></i>
          <span className="sveil"><b>{t}</b><small>{d}</small><em aria-hidden="true"><Arrow w="2" /></em></span>
        </Link>
      </li>
    )
  }
  return (
    <div className={className} id={id} aria-label={label}>
      <div className="sview">
        <ul className="strack" style={{ animationDuration: `${items.length * 8}s` }}>
          {items.map((p, i) => card(p, false, i))}{items.map((p, i) => card(p, true, i))}
        </ul>
      </div>
    </div>
  )
}

/* ---------- FAQ (one open at a time, the first one open to start) ---------- */
export function Faq({ items }: { items: [string, string][] }) {
  const ref = useRef<HTMLDivElement>(null)
  const onToggle = (e: React.SyntheticEvent<HTMLDetailsElement>) => {
    const d = e.currentTarget
    if (d.open) ref.current?.querySelectorAll('details').forEach((o) => { if (o !== d) o.open = false })
  }
  return <div className="qa rv" ref={ref}>{items.map(([q, a], i) => <details key={q} open={i === 0 || undefined} onToggle={onToggle}><summary>{q}</summary><p>{a}</p></details>)}</div>
}

export const FAQ: Record<string, [string, string][]> = {
  homebiz: [['What can Gigotter do for my business or idea?', 'Two things. We test ideas with the right people (focus groups, design thinking sessions, app testing, interviews), and we do work on the ground (customer sign-ups, surveys, shop visits). You get proof and results either way.'], ['How much does it cost?', 'It depends on the size of the project. Tell us what you need and we’ll send a fixed price within 1 working day. You only pay for work that passes our check.'], ['How quickly can you start?', 'We reply within 1 working day. Surveys and sign-ups can usually start within 48 hours. Focus groups need a few days to find the right people.'], ['Where do you work?', 'Mainly Accra, plus Kumasi, Tema and other cities if you ask. Phone, online and app work can be done from anywhere in Ghana.'], ['How do you know the work is real?', 'Each job asks for proof, like a photo, a location or contact details. We block repeats and check every piece before it counts.'], ['Can you sign an NDA?', 'Yes. Tell us and we’ll sign before we start. People taking part only see what they need to.']],
  homeearn: [['Who can join?', 'Students and anyone else in Ghana. Students show a student ID, an ID card and a selfie. Everyone else shows a Ghana Card and a selfie.'], ['How do jobs with an application work?', 'Some jobs, like focus groups, need certain people. You answer a few questions, we pick who takes part, and you’re paid after you take part.'], ['Why do you need my ID and a selfie?', 'We pay real money for real businesses, so every account must be a real person. Only our team sees your documents.'], ['When do I get paid?', 'We usually check work within 24 hours. Your money goes to your MoMo once a week.'], ['Can I do more than one job?', 'Yes, as many as you can manage. If you can’t finish one, give up your spot from your dashboard.'], ['What counts as finished work?', 'Each job lists exactly what to send, usually a name, a phone number and a photo. We only pay for work that matches.']],
  validate: [['Do I need a finished product?', 'No. A sketch, a slide, a landing page or a rough prototype is enough. The earlier you test, the cheaper it is to change course.'], ['Who can you find?', 'People across Ghana: students, young professionals, traders, parents, drivers, farmers and more. Tell us who you need, and we’ll say honestly if it’s hard to find.'], ['Can I watch or join the session?', 'Yes. Join in person, or watch on a call. We can also run it without you so people speak freely.'], ['How long does it take?', 'We reply within 1 working day with a plan and a price. Finding the right people usually takes a few days, depending on who you need.'], ['How much does it cost?', 'It depends on how many people, who they are and the format. You get a fixed price before anything starts.'], ['Can you sign an NDA?', 'Yes. Tell us and we’ll sign before we start. People taking part only see what they need to.']],
  business: [['How quickly can you start?', 'We reply within 1 working day. Surveys and sign-ups can usually start within 48 hours. Focus groups need a few days to find the right people.'], ['Where do you work?', 'Mainly Accra, plus Kumasi, Tema and other cities if you ask. Phone, online and app work can be done from anywhere in Ghana.'], ['Who does the work?', 'Students from universities across Ghana, plus other adults, like workers or parents, when you need them. We check everyone’s ID and selfie.'], ['How do you know the work is real?', 'Each job asks for proof, like a photo, a location or contact details. We block repeats and check every piece before it counts.'], ['What if the work isn’t good enough?', 'We agree what counts as finished work before we start. Anything that falls short is redone or not charged.'], ['How does pricing and payment work?', 'You pay per approved job, with a total price that won’t go up. New clients usually pay upfront for a pilot. Repeat clients can pay part later.'], ['Can you sign an NDA or data agreement?', 'Yes. Tell us and we’ll sign before we start. Our people only see what they need to do the work.']],
  community: [['Who can join Gigotter?', 'Anyone in Ghana aged 18 or over. Students show a student ID, an ID card and a selfie. Everyone else shows a Ghana Card and a selfie.'], ['How much can I earn?', 'It depends on the gig. Every gig shows exactly what it pays and what you need to do before you join. Some gigs pay in Gigotter points, which you can swap for airtime and data.'], ['What kinds of gigs are there?', 'Focus groups, interviews, surveys, app and website tests, customer sign-ups, shop visits and errands. Some are remote, some are in person.'], ['How do I get picked for a study?', 'Some gigs are open to everyone who’s verified. Others, like focus groups, need certain people: you answer a few questions and we pick who fits.'], ['How and when do I get paid?', 'We usually check your work within 24 hours. Your money goes to your MoMo once a week, and you get an emailed receipt.'], ['Is Gigotter legit?', 'Yes. Every gig is posted by our team for a real business, you never pay anything to join or take part, and we pay for every piece of work that passes our check.'], ['What’s the difference between a focus group and an interview?', 'A focus group is a small group discussing a topic together, usually for an hour or more. An interview is just you and one researcher, and is often shorter.'], ['Do I need special skills or experience?', 'No. Most gigs just need your honest opinion or a phone. Some ask for certain jobs or experience, and say so clearly.']],
}

/** FAQ section: heading on the left, answers on the right. */
export function FaqSection({ k, title, tight, reply }: { k: string; title: ReactNode; tight?: boolean; reply?: boolean }) {
  return (
    <section className={`sec${tight ? ' tight' : ''}`}><div className="wrap faq">
      <div className="l rv"><div className="eb">FAQ</div><h2>{title}</h2>
        {reply ? <p>Anything else? Email <a href="mailto:hello@gigotter.com">hello@gigotter.com</a> and we'll reply within 1 working day.</p>
          : <p>Can't find what you need? Email <a href="mailto:hello@gigotter.com">hello@gigotter.com</a>.</p>}</div>
      <Faq items={FAQ[k]} />
    </div></section>
  )
}

/* ---------- numbers that count up the first time they're seen ---------- */
export function Count({ v }: { v: string }) {
  const m = v.match(/^(\D*)([\d,]+(?:\.\d+)?)(.*)$/)
  const end = m ? parseFloat(m[2].replace(/,/g, '')) : 0
  const ref = useRef<HTMLSpanElement>(null)
  const [shown, setShown] = useState(v)
  const ran = useRef(false) // counts up once; later changes (e.g. a click) just show the new number
  useEffect(() => {
    if (ran.current || !m || !end || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(v); return }
    const el = ref.current; if (!el) return
    let raf = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect(); ran.current = true
      const t0 = performance.now()
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / 1400), ease = 1 - Math.pow(1 - k, 3)
        setShown(m[1] + Math.round(end * ease).toLocaleString('en-GB') + m[3])
        if (k < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }, { threshold: 0.35 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [v]) // eslint-disable-line react-hooks/exhaustive-deps
  return <span ref={ref}>{shown}</span>
}

/* ---------- pricing tiers ---------- */
const TIERS: [string, string, string, string[]][] = [
  ['Try us', 'Pilot', 'One small project to see how we work.', ['One location or audience', 'Up to about 50 jobs done', 'Results within days']],
  ['Most popular', 'Project', 'One project of any size.', ['Several areas or groups of people', 'We find and pick the right people', 'Focus groups and studies over several days', 'Updates as work comes in']],
  ['Every month', 'Ongoing', 'Research or sales support all year.', ['One Gigotter contact person', 'First pick of our people', 'Monthly reports']],
]
export function Tiers({ bare, onQuote }: { bare?: boolean; onQuote: (pkg: string) => void }) {
  return (
    <div className="wrap">
      {!bare && <div className="head rv"><div><div className="eb">Pricing</div><h2>Pay per finished job.<br />Priced for your project.</h2></div><p>You get a price per job and a total that won't go up. You never pay for work that fails our check.</p></div>}
      <div className="tiers">
        {TIERS.map(([t, n, d, l], i) => (
          <div className={`tier rv${i === 1 ? ' pop' : ''}`} key={n}>
            <span className="tag">{t}</span><h3 style={{ fontSize: '28px' }}>{n}</h3><p style={{ opacity: 0.75 }}>{d}</p>
            <div className="price">Contact us<small>for a quote</small></div>
            <ul className="ticks">{l.map((x) => <li key={x}>{x}</li>)}</ul>
            <button type="button" className={`xb${i === 1 ? '' : ' solid'}`} onClick={() => onQuote(n)}>Get a quote</button>
          </div>
        ))}
      </div>
      <p className="fine">Venue, food, transport and samples are charged at what they cost us. Prefer to talk first? Email hello@gigotter.com.</p>
    </div>
  )
}

/* ---------- research: how it works ---------- */
const RHOW: [string, string][] = [['Brief us', 'Tell us what you want to learn and who you need to hear from.'], ['We find the right people', 'We screen by age, place, job, habits or your own questions. You approve who takes part.'], ['Everyone is checked', 'Every person has shown an ID and a selfie, and has one account only.'], ['We run it and report', 'We run the sessions, pay the people taking part, and send you the results.']]
export const ResearchHow = () => (
  <section className="sec dark"><div className="wrap">
    <div className="head rv"><div><div className="eb">How it works</div><h2>We find your people.<br /><em>You ask them anything.</em></h2></div></div>
    <div className="steps4">{RHOW.map(([h, p], i) => <div className="step rv" key={h}><b>{i + 1}</b><div><h3>{h}</h3><p>{p}</p></div></div>)}</div>
  </div></section>
)

/* ---------- gig card (live gigs from the database) ---------- */
const closes = (iso?: string | null) => iso ? `Closes ${new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}` : null
export function GigTile({ l }: { l: Listing }) {
  const left = spotsLeft(l)
  const aud = audienceOf(l)
  const t = timeLeft(l.expires_at)
  const [src, setSrc] = useState(coverFor(l))
  return (
    <Link className="gig rv" to={`/gigs/${l.id}`} style={isOpen(l) ? undefined : { opacity: 0.6 }}>
      <figure className="gimg">
        <img src={src} alt="" loading="lazy" onError={() => setSrc(GIG_COVERS[l.type])} />
        <div className="tags"><span>{GIG_TYPES[l.type].label}</span>{isApply(l) && <span>Apply</span>}{aud !== 'students' && <span>{aud === 'everyone' ? 'Open to everyone' : 'Non-students'}</span>}{l.status !== 'live' && <span style={{ textTransform: 'capitalize' }}>{l.status}</span>}</div>
      </figure>
      <small>{l.category && CATEGORIES[l.category] ? `${CATEGORIES[l.category].label} · ` : ''}{l.client_name}</small>
      <h3>{l.title}</h3>
      <p>{l.summary}</p>
      <div className="meta"><span>{l.is_remote ? 'Remote' : l.location}</span><span>{t.expired ? t.label : (closes(l.expires_at) ?? t.label)}</span><span>{left > 0 ? `${left} of ${l.slots} spots left` : 'Full'}</span></div>
      <div className="pay"><div><small>Earn up to</small><strong>{money(maxEarn(l), l.currency)}</strong></div><small>{payLine(l)}</small></div>
    </Link>
  )
}

/* ---------- quotes (testimonials from admin) ---------- */
export function Quotes({ items }: { items: Testimonial[] }) {
  if (!items.length) return null
  return <div className="quotes">{items.map((t) => <figure className="quote rv" key={t.id}><blockquote>“{t.quote}”</blockquote><figcaption><b>{t.name}</b>{t.school && <> · {t.school}</>}</figcaption></figure>)}</div>
}

/** Scroll to this page's brief section (and optionally preselect a kind of work). */
export const toBrief = () => document.querySelector('.gx .briefsec')?.scrollIntoView({ behavior: 'smooth' })
