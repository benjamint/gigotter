import { motion } from 'framer-motion'
import { ArrowRight, BadgeCheck, Ban, Briefcase, Camera, Clock, GraduationCap, HeartHandshake, IdCard, MapPin, MessagesSquare, ShieldCheck, Smartphone, Sprout, Store, Stethoscope, UserRound, Users, Wallet } from 'lucide-react'
import { Link } from 'react-router'
import FAQ from '../components/Faq'
import GigCard from '../components/GigCard'
import { Magnetic, SplitReveal } from '../components/motion'
import { Reveal, SectionHead } from '../components/ui'
import { HeroOlive, ZoomPhoto } from '../components/v2'
import { listListings } from '../lib/api'
import { isOpen } from '../lib/format'
import { IMG } from '../lib/images'
import { useAsync, useSession } from '../lib/session'
import { WELCOME_POINTS } from '../lib/types'

const EASE = [0.22, 1, 0.36, 1] as const

const PEOPLE: [any, string, string][] = [
  [GraduationCap, 'Students', 'University and college students across Ghana.'],
  [Briefcase, 'Young professionals', 'Bankers, marketers, developers and office workers.'],
  [Store, 'Traders', 'Market traders, shop owners and small business owners.'],
  [Stethoscope, 'Health workers', 'Nurses, pharmacists and other health workers.'],
  [HeartHandshake, 'Parents', 'Mums and dads who know what families need.'],
  [Sprout, 'Farmers', 'Farmers and people in farming communities.'],
  [Smartphone, 'App users', 'Mobile money, music, ride-hailing and shopping app users.'],
  [UserRound, 'And you', 'If you live in Ghana, there’s a place for you.'],
]

const STUDIES: [any, string, string][] = [
  [Users, 'Focus groups', 'Share your opinion in a small group discussion.'],
  [MessagesSquare, 'Interviews', 'A one-to-one chat, in person, by phone or on video.'],
  [Smartphone, 'App and website tests', 'Try something new and say what works.'],
  [Camera, 'Surveys and field jobs', 'Answer questions, or help sign up customers and visit shops.'],
]

const CHECKS: [any, string][] = [
  [IdCard, 'Ghana Card or other ID'],
  [Camera, 'A selfie that matches your ID'],
  [GraduationCap, 'Student ID, for students'],
  [Wallet, 'Your MoMo number, so you get paid'],
  [BadgeCheck, 'Checked by a real person on our team'],
]

const WORTH: [any, string, string][] = [
  [Wallet, 'Get paid for your opinion', 'Every job shows the pay before you start. Money goes to your MoMo.'],
  [Briefcase, 'Real businesses', 'Every gig is posted by our team for a real business or research project.'],
  [MapPin, 'From anywhere', 'Many gigs are remote. Others are near you, on campus or in town.'],
  [Clock, 'When it suits you', 'Between lectures, after work or at weekends. You choose.'],
  [Ban, 'Never pay to join', 'Joining Gigotter is free. We will never ask you for money.'],
  [ShieldCheck, 'Your details stay private', 'Only our team sees your ID. Businesses never get your documents.'],
]

const QA: [string, string][] = [
  ['Who can join Gigotter?', 'Anyone in Ghana: students aged 16 and over, and everyone else aged 18 and over. Students show a student ID, an ID card and a selfie. Everyone else shows a Ghana Card and a selfie.'],
  ['How much can I earn?', 'It depends on the gig. Every gig shows exactly what it pays and what you need to do before you join. Some gigs pay in Gigotter points, which you can swap for airtime and data.'],
  ['What kinds of gigs are there?', 'Focus groups, interviews, surveys, app and website tests, customer sign-ups, shop visits and errands. Some are remote, some are in person.'],
  ['How do I get picked for a study?', 'Some gigs are open to everyone who’s verified. Others, like focus groups, need certain people: you answer a few questions and we pick who fits.'],
  ['How and when do I get paid?', 'We usually check your work within 24 hours. Your money goes to your MoMo once a week, and you get an emailed receipt.'],
  ['Is Gigotter legit?', 'Yes. Every gig is posted by our team for a real business, you never pay anything to join or take part, and we pay for every piece of work that passes our check.'],
  ['What’s the difference between a focus group and an interview?', 'A focus group is a small group discussing a topic together, usually for an hour or more. An interview is just you and one researcher, and is often shorter.'],
  ['Do I need special skills or experience?', 'No. Most gigs just need your honest opinion or a phone. Some ask for certain jobs or experience, and say so clearly.'],
]

/** /community: who's on Gigotter, and an invitation to join. */
export default function Community() {
  const { user } = useSession()
  const gigs = useAsync(() => listListings(), [])
  const live = (gigs.data ?? []).filter(isOpen)
  const cta = user ? '/gigs' : '/signup?type=general'

  return (
    <>
      <HeroOlive>
        <div className="grid items-center gap-12 md:grid-cols-[1.05fr_.95fr] md:gap-16">
          <div className="min-w-0">
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="eyebrow">Our community</motion.div>
            <h1 className="mt-6 text-[clamp(2.6rem,6.2vw,5rem)] font-semibold leading-[1] tracking-[-0.045em]">
              <SplitReveal delay={0.1}>Real people across Ghana. <span className="em">Get paid for being you.</span></SplitReveal>
            </h1>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.7, ease: EASE }} className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted md:text-xl">
              Students, workers, traders, parents and professionals earn money sharing their opinions and doing small jobs for real businesses. Paid to your MoMo.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.7, ease: EASE }} className="mt-9 flex flex-wrap gap-3">
              <Magnetic><Link to={cta} className="btn-primary px-7 py-3.5">{user ? 'See open gigs' : 'Sign up free'} <ArrowRight className="h-4 w-4" /></Link></Magnetic>
              {!user && <Link to="/signup" className="btn-ghost px-7 py-3.5">I’m a student</Link>}
            </motion.div>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75 }} className="mt-5 text-sm text-ink-muted">Free to join · {WELCOME_POINTS} welcome points when you’re verified</motion.p>
          </div>
          <div className="min-w-0">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 1.1, ease: EASE }}>
              <ZoomPhoto src={IMG.hero} alt="Young people in Accra, smiling, phones in hand" eager className="aspect-[4/4.6] w-full" />
            </motion.div>
          </div>
        </div>
      </HeroOlive>

      {/* how it works */}
      <section className="container-x py-24 md:py-32">
        <Reveal><SectionHead eyebrow="How it works" title={<SplitReveal inView>From sign-up to <span className="em">first payment.</span></SplitReveal>}
          body="Get checked once. Then pick gigs that fit you, or get picked for studies that need someone like you." /></Reveal>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {[
            ['Sign up in 2 minutes', 'Free. Add your ID, a selfie and your MoMo number once, and we check it, usually within 24 hours.'],
            ['Pick gigs that fit you', 'Every gig shows the pay, what to do and where. For studies that need certain people, answer a few questions and we pick who fits.'],
            ['Get paid to MoMo', 'Do the work and send it in. Once we’ve checked it, the money goes to your MoMo, with an emailed receipt.'],
          ].map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.06} className="h-full">
              <div className={`h-full rounded-[28px] p-8 ${['bg-white border border-line', 'bg-[#d6e4d9]', 'bg-brand-50'][i]}`}>
                <span className="text-xs tracking-[0.08em] text-ink-muted">STEP {i + 1}</span>
                <h3 className="mt-6 text-2xl tracking-[-0.03em]">{t}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* open gigs (real) */}
      {live.length > 0 && (
        <section className="bg-sand py-20 md:py-24">
          <div className="container-x">
            <Reveal className="flex flex-wrap items-end justify-between gap-6">
              <SectionHead eyebrow={`${live.length} open now`} title={<SplitReveal inView>Gigs you could join <span className="em">today.</span></SplitReveal>} body="Real gigs, with the real pay." />
              <Link to="/gigs" className="group inline-flex items-center gap-2 text-sm font-medium">See all gigs <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link>
            </Reveal>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {live.slice(0, 3).map((l, i) => <GigCard key={l.id} l={l} i={i} />)}
            </div>
          </div>
        </section>
      )}

      {/* who's on gigotter */}
      <section className="container-x py-24 md:py-32">
        <Reveal><SectionHead eyebrow="Who’s on Gigotter" title={<SplitReveal inView>Student. Trader. Nurse. Farmer. <span className="em">And you.</span></SplitReveal>}
          body="Our community is made of people with real lives, real jobs and real opinions that businesses want to hear." /></Reveal>
        <div className="mt-12 grid gap-px overflow-hidden rounded-[28px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {PEOPLE.map(([I, t, d], i) => (
            <Reveal key={t} delay={(i % 4) * 0.05} className="h-full">
              <div className={`flex h-full min-h-[180px] flex-col p-6 ${t === 'And you' ? 'bg-brand-900 text-white' : 'bg-white'}`}>
                <I className={`h-6 w-6 ${t === 'And you' ? 'text-brand-200' : 'text-brand-700'}`} strokeWidth={1.6} />
                <h3 className={`mt-auto pt-8 text-lg font-semibold tracking-[-0.02em] ${t === 'And you' ? 'text-white' : ''}`}>{t}</h3>
                <p className={`mt-1.5 text-[15px] leading-relaxed ${t === 'And you' ? 'text-white/70' : 'text-ink-muted'}`}>{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* kinds of studies */}
      <section className="container-x pb-24 md:pb-32">
        <Reveal><SectionHead eyebrow="What you’ll do" title={<>Opinions, tests and <span className="em">small jobs.</span></>} /></Reveal>
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STUDIES.map(([I, t, d], i) => (
            <Reveal key={t} delay={i * 0.05} className="h-full">
              <div className="h-full rounded-[22px] border border-line bg-white p-6">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-50 text-brand-700"><I className="h-5 w-5" strokeWidth={1.6} /></span>
                <h3 className="mt-6 text-lg font-semibold tracking-[-0.02em]">{t}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink-muted">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* verification + why it's worth it */}
      <section className="mx-2 rounded-[clamp(28px,4vw,44px)] bg-brand-900 py-20 text-white md:mx-3 md:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-[.9fr_1.1fr]">
          <Reveal>
            <div className="eyebrow !text-white/60 before:!bg-brand-200">Safe and real</div>
            <h2 className="mt-4 text-[clamp(2rem,4.4vw,3.2rem)] leading-[1.05] tracking-[-0.035em] text-white">Everyone is checked. <span className="text-brand-200">So everyone can trust it.</span></h2>
            <p className="mt-5 max-w-md text-white/65">Businesses pay for real people, so we check every account once. It keeps the gigs, and the pay, real.</p>
            <ul className="mt-8 space-y-3">
              {CHECKS.map(([I, t]) => <li key={t} className="flex items-center gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10"><I className="h-4 w-4 text-brand-200" /></span>{t}</li>)}
            </ul>
          </Reveal>
          <div className="grid gap-3 sm:grid-cols-2">
            {WORTH.map(([I, t, d], i) => (
              <Reveal key={t} delay={(i % 2) * 0.06} className="h-full">
                <div className="h-full rounded-[22px] border border-white/15 p-6">
                  <I className="h-5 w-5 text-brand-200" strokeWidth={1.6} />
                  <h3 className="mt-6 text-lg tracking-[-0.02em] text-white">{t}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-white/60">{d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <div className="pt-24 md:pt-32"><FAQ items={QA} title="Questions about joining." /></div>

      <section className="mx-2 rounded-[clamp(28px,4vw,44px)] bg-brand-50 px-4 py-20 text-center md:mx-3 md:py-28">
        <Reveal>
          <h2 className="mx-auto max-w-3xl text-[clamp(2.3rem,5.6vw,4.4rem)] leading-[1] tracking-[-0.045em]"><SplitReveal inView>Your opinion is worth <span className="em">paying for.</span></SplitReveal></h2>
          <p className="mx-auto mt-5 max-w-md text-lg text-ink-muted">Join free in 2 minutes. Get checked once. Pick your first gig.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to={cta} className="btn-primary px-8 py-4">{user ? 'See open gigs' : 'Sign up free'} <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/rewards" className="btn-ghost px-8 py-4">See rewards</Link>
          </div>
        </Reveal>
      </section>
    </>
  )
}
