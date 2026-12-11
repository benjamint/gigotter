import { motion } from 'framer-motion'
import { ArrowRight, BadgeCheck, Ban, Briefcase, Camera, Clock, GraduationCap, HeartHandshake, IdCard, ShieldCheck, Smartphone, Sprout, Store, Stethoscope, UserRound, Wallet } from 'lucide-react'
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
  [GraduationCap, 'Students', 'Universities and colleges.'],
  [Briefcase, 'Professionals', 'Office workers, marketers, developers.'],
  [Store, 'Traders', 'Market traders and shop owners.'],
  [Stethoscope, 'Health workers', 'Nurses and pharmacists.'],
  [HeartHandshake, 'Parents', 'Mums and dads.'],
  [Sprout, 'Farmers', 'Farming communities.'],
  [Smartphone, 'App users', 'MoMo, music, rides, shopping.'],
  [UserRound, 'And you', '18+ and living in Ghana.'],
]

const CHECKS: [any, string][] = [
  [IdCard, 'Ghana Card or other ID'],
  [Camera, 'A selfie'],
  [GraduationCap, 'Student ID, for students'],
  [Wallet, 'Your MoMo number'],
  [BadgeCheck, 'Checked by our team'],
]

const WORTH: [any, string, string][] = [
  [Wallet, 'Clear pay', 'See the pay before you start.'],
  [Clock, 'Your time', 'Remote or nearby. When it suits you.'],
  [Ban, 'Always free', 'We never ask you for money.'],
  [ShieldCheck, 'Private', 'Businesses never see your ID.'],
]

const QA: [string, string][] = [
  ['Who can join?', 'Anyone in Ghana aged 18 or over.'],
  ['How much can I earn?', 'Each gig shows its pay before you join. Some pay in points you can swap for airtime and data.'],
  ['How do I get picked for a study?', 'Answer a few questions. We pick who fits.'],
  ['When do I get paid?', 'We check your work, usually within 24 hours. Then we pay you to MoMo.'],
  ['Is it legit?', 'Yes. Real businesses, real pay, and you never pay to join.'],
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
              Share your opinion and do small jobs for real businesses. Paid to MoMo.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.7, ease: EASE }} className="mt-9 flex flex-wrap gap-3">
              <Magnetic><Link to={cta} className="btn-primary px-7 py-3.5">{user ? 'See open gigs' : 'Sign up free'} <ArrowRight className="h-4 w-4" /></Link></Magnetic>
              {!user && <Link to="/signup" className="btn-ghost px-7 py-3.5">I’m a student</Link>}
            </motion.div>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75 }} className="mt-5 text-sm text-ink-muted">Free · {WELCOME_POINTS} welcome points</motion.p>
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
        <Reveal><SectionHead eyebrow="How it works" title={<SplitReveal inView>Three <span className="em">simple steps.</span></SplitReveal>} /></Reveal>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {[
            ['Get checked', 'ID, selfie and MoMo number. Once.'],
            ['Pick a gig', 'See the pay and what to do.'],
            ['Get paid', 'To MoMo, once we check your work.'],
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
              <SectionHead eyebrow={`${live.length} open now`} title={<SplitReveal inView>Gigs you could join <span className="em">today.</span></SplitReveal>} />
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
        <Reveal><SectionHead eyebrow="Who’s on Gigotter" title={<SplitReveal inView>Student. Trader. Nurse. Farmer. <span className="em">And you.</span></SplitReveal>} /></Reveal>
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

      {/* verification + why it's worth it */}
      <section className="mx-2 rounded-[clamp(28px,4vw,44px)] bg-brand-900 py-20 text-white md:mx-3 md:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-[.9fr_1.1fr]">
          <Reveal>
            <div className="eyebrow !text-white/60 before:!bg-brand-200">Safe and real</div>
            <h2 className="mt-4 text-[clamp(2rem,4.4vw,3.2rem)] leading-[1.05] tracking-[-0.035em] text-white">Everyone is checked. <span className="text-brand-200">Once.</span></h2>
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
          <p className="mx-auto mt-5 max-w-md text-lg text-ink-muted">Free to join.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to={cta} className="btn-primary px-8 py-4">{user ? 'See open gigs' : 'Sign up free'} <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/rewards" className="btn-ghost px-8 py-4">See rewards</Link>
          </div>
        </Reveal>
      </section>
    </>
  )
}
