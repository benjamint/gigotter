import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Check, IdCard, ScanSearch, UserCheck } from 'lucide-react'
import { Link } from 'react-router'
import GigCard from '../components/GigCard'
import People from '../components/People'
import { Reveal, SectionHead } from '../components/ui'
import { TestimonialStrip } from '../components/Feeds'
import FAQ from '../components/Faq'
import { HeroOlive, ZoomPhoto } from '../components/v2'
import { listCaseStudies, listListings, listTestimonials } from '../lib/api'
import { CaseCard } from './CaseStudies'
import { isOpen } from '../lib/format'
import { GIG_COVERS, IMG } from '../lib/images'
import { useAsync, useSession } from '../lib/session'
import { SplitReveal } from '../components/motion'

const EASE = [0.22, 1, 0.36, 1] as const

export default function Landing() {
  const { user } = useSession()
  const gigs = useAsync(() => listListings(), [])
  const live = (gigs.data ?? []).filter(isOpen)
  const quotes = useAsync(() => listTestimonials(), [])
  const cases = useAsync(() => listCaseStudies(), [])
  const earn = user ? '/gigs' : '/signup'

  return (
    <>
      {/* ───────── HERO ───────── */}
      <HeroOlive>
        <div className="grid items-center gap-12 md:grid-cols-[1.05fr_.95fr] md:gap-16">
          <div className="min-w-0">
            <h1 className="text-[clamp(2.6rem,6.4vw,5.25rem)] font-semibold leading-[.98] tracking-[-0.045em]">
              <SplitReveal delay={0.1}>The people behind your research <span className="em">and field work.</span></SplitReveal>
            </h1>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.7, ease: EASE }}
              className="mt-6 max-w-[32rem] text-lg leading-relaxed text-ink-muted md:text-xl">
              Real, ID-checked people across Ghana. Matched to your project.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.7, ease: EASE }} className="mt-9 flex flex-wrap gap-3">
              <Link to="/business#brief" className="btn-primary px-7 py-3.5">Start a project <ArrowRight className="h-4 w-4" /></Link>
              <Link to={earn} className="btn-ghost px-7 py-3.5">Find paid work</Link>
            </motion.div>
          </div>
          <motion.div className="min-w-0" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 1.1, ease: EASE }}>
            <ZoomPhoto src={IMG.hero} alt="Young people in Accra, phones in hand" eager className="aspect-[4/5] max-h-[600px] w-full" />
          </motion.div>
        </div>
      </HeroOlive>

      {/* ───────── TWO SIDES ───────── */}
      <section className="container-x py-24 md:py-32">
        <div className="grid gap-4 lg:grid-cols-2">
          <Side tone="bg-brand-50" tag="For businesses" title="Hear from real people. Get work done."
            img={IMG.teamReview} alt="Three people reviewing results together"
            links={[
              ['/validate', 'Idea validation', 'Test it before you build it'],
              ['/research', 'Research', 'Interviews, tests and surveys'],
              ['/business', 'Field work', 'Sign-ups, surveys and shop visits'],
            ]}
            cta={['/business#brief', 'Start a project']} />
          <Side tone="bg-[#d6e4d9]" tag="For earners" title="Paid work that fits your day." delay={0.06}
            img={IMG.streetChat} alt="Young people going over a job sheet outdoors"
            points={['Get checked once', 'Pick a job', 'Get paid to MoMo']}
            links={[['/community', 'Who can join', 'Students and adults 18+ in Ghana']]}
            cta={[earn, 'Find paid work']} />
        </div>
      </section>

      {/* ───────── PEOPLE ───────── */}
      <section className="pb-24 md:pb-32">
        <Reveal className="container-x flex flex-wrap items-end justify-between gap-6">
          <SectionHead eyebrow="Our people" title={<SplitReveal inView>Who do you need <span className="em">to reach?</span></SplitReveal>} body="Tap a person to see what they can help with." />
          <Link to="/community" className="group inline-flex items-center gap-2 text-sm font-medium">Our community <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link>
        </Reveal>
        <div className="mt-10"><People /></div>
        <Reveal className="container-x mt-8 flex flex-wrap items-center gap-2 text-sm">
          <span className="mr-1 text-ink-muted">Pick by</span>
          {PICK_BY.map((t) => <span key={t} className="rounded-full border border-line bg-white px-3 py-1.5">{t}</span>)}
        </Reveal>
      </section>

      {/* ───────── HOW IT WORKS + QUALITY ───────── */}
      <section className="mx-2 rounded-[clamp(28px,4vw,44px)] bg-brand-900 py-20 text-white md:mx-3 md:py-28">
        <div className="container-x">
          <Reveal>
            <div className="eyebrow !text-white/60 before:!bg-brand-200">How it works</div>
            <h2 className="mt-4 max-w-3xl text-[clamp(2.1rem,4.8vw,3.6rem)] leading-[1.04] tracking-[-0.035em] text-white">We find your people. <span className="text-brand-200">You get answers.</span></h2>
          </Reveal>
          <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {HOW.map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.06} className="h-full">
                <div className="flex h-full min-h-[170px] flex-col rounded-[22px] border border-white/15 p-6">
                  <span className="text-xs tracking-[0.08em] text-white/50">STEP {i + 1}</span>
                  <h3 className="mt-auto pt-8 text-xl tracking-[-0.02em] text-white">{t}</h3>
                  <p className="mt-1.5 text-[15px] text-white/60">{d}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-12 grid gap-6 border-t border-white/15 pt-10 md:grid-cols-3">
            {QUALITY.map(([I, t, d]: any) => (
              <Reveal key={t} className="flex gap-4">
                <I className="mt-0.5 h-5 w-5 shrink-0 text-brand-200" strokeWidth={1.6} />
                <div><b className="block font-semibold text-white">{t}</b><span className="text-[15px] text-white/60">{d}</span></div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── OPEN GIGS ───────── */}
      <section id="gigs" className="mt-24 scroll-mt-24 bg-sand py-20 md:mt-32 md:py-24">
        <div className="container-x">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead eyebrow="Open now" title={<SplitReveal inView>Gigs you can <span className="em">join today.</span></SplitReveal>} />
            <Link to="/gigs" className="group inline-flex items-center gap-2 text-sm font-medium">See all gigs <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link>
          </Reveal>
          {gigs.loading && !gigs.data ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
              {[0, 1, 2].map((i) => <div key={i} className={`h-80 animate-pulse rounded-3xl bg-white/70 ${i ? 'hidden sm:block' : ''}`} />)}
            </div>
          ) : live.length ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {live.slice(0, 3).map((l, i) => <GigCard key={l.id} l={l} i={i} />)}
            </div>
          ) : (
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-line bg-white p-6 md:p-8">
              <p className="text-ink-muted">New gigs every week. Sign up to hear first.</p>
              <Link to={earn} className="btn-primary">{user ? 'See gigs' : 'Sign up free'} <ArrowRight className="h-4 w-4" /></Link>
            </div>
          )}
        </div>
      </section>

      {/* ───────── CASE STUDIES (only once some are published) ───────── */}
      {(cases.data?.length ?? 0) > 0 && (
        <section className="container-x pt-24 md:pt-32">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead eyebrow="Case studies" title={<SplitReveal inView>Real projects. <span className="em">Real results.</span></SplitReveal>} />
            <Link to="/case-studies" className="group inline-flex items-center gap-2 text-sm font-medium">All case studies <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cases.data!.slice(0, 3).map((c, i) => <Reveal key={c.id} delay={i * 0.06} className="h-full"><CaseCard c={c} /></Reveal>)}
          </div>
        </section>
      )}

      {(quotes.data?.length ?? 0) >= 1 && (
        <section className="pt-24 md:pt-32">
          <Reveal className="container-x"><SectionHead eyebrow="From our community" title={<>In their <span className="em">own words.</span></>} /></Reveal>
          <div className="mt-10"><TestimonialStrip items={quotes.data!} /></div>
        </section>
      )}

      <div className="pt-12 md:pt-16"><FAQ items={QA} /></div>

      {/* ───────── CTA ───────── */}
      <section className="mx-2 rounded-[clamp(28px,4vw,44px)] bg-brand-900 px-4 py-20 text-center text-white md:mx-3 md:py-28">
        <Reveal>
          <h2 className="mx-auto max-w-3xl text-[clamp(2.4rem,6vw,4.75rem)] leading-[1] tracking-[-0.045em] text-white"><SplitReveal inView stagger={0.08}>Have a project? <span className="text-brand-200">Tell us.</span></SplitReveal></h2>
          <p className="mx-auto mt-5 max-w-md text-lg text-white/65">We reply within 1 working day.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link to="/business#brief" className="btn bg-white px-8 py-4 text-ink hover:bg-brand-50">Start a project <ArrowRight className="h-4 w-4" /></Link>
            <Link to={earn} className="btn border border-white/20 px-8 py-4 text-white hover:bg-white/10">Find paid work</Link>
          </div>
        </Reveal>
      </section>
    </>
  )
}

function Side({ tone, tag, title, img, alt, points, links, cta, delay = 0 }: {
  tone: string; tag: string; title: string; img: string; alt: string
  points?: string[]; links: [string, string, string][]; cta: [string, string]; delay?: number
}) {
  return (
    <Reveal delay={delay} className="h-full">
      <div className={`flex h-full flex-col rounded-[28px] p-7 md:p-10 ${tone}`}>
        <span className="w-fit rounded-full bg-white px-3 py-1 text-xs font-medium">{tag}</span>
        <h2 className="mt-5 text-[clamp(1.9rem,3.4vw,2.75rem)] leading-[1.05] tracking-[-0.035em]">{title}</h2>
        {points && (
          <ul className="mt-6 grid gap-2.5 text-[15px]">
            {points.map((p) => <li key={p} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0" />{p}</li>)}
          </ul>
        )}
        <div className="mt-6 grid gap-2">
          {links.map(([to, t, d]) => (
            <Link key={to} to={to} className="group flex items-center justify-between gap-4 rounded-2xl bg-white/70 px-5 py-4 transition hover:bg-white">
              <span><b className="block font-semibold">{t}</b><span className="text-sm text-ink-muted">{d}</span></span>
              <ArrowUpRight className="h-4 w-4 shrink-0 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
        <Link to={cta[0]} className="btn-primary mt-6 w-fit">{cta[1]} <ArrowRight className="h-4 w-4" /></Link>
        <ZoomPhoto src={img} alt={alt} className="mt-8 h-56 !rounded-[20px] md:h-64" />
      </div>
    </Reveal>
  )
}

const PICK_BY = ['Age', 'Region', 'School', 'Job', 'Income', 'Apps used', 'Your own questions']

const HOW: [string, string][] = [
  ['Brief us', 'Who you need and what to learn.'],
  ['We match people', 'You approve who takes part.'],
  ['We check everyone', 'ID, selfie, one account each.'],
  ['Run and pay', 'We run it and pay the people.'],
]

const QUALITY = [
  [IdCard, 'ID-checked', 'Every person shows an ID and a selfie.'],
  [UserCheck, 'The right fit', 'Matched by age, place, job or your own questions.'],
  [ScanSearch, 'Checked work', 'We review every piece before you pay.'],
]

const QA: [string, string][] = [
  ['What does Gigotter do?', 'We connect you with real, ID-checked people across Ghana. Use them to test an idea, run research or get work done on the ground.'],
  ['How much does it cost?', 'Tell us what you need. We send a fixed price within 1 working day.'],
  ['Who can earn?', 'Anyone in Ghana aged 18 or over. Students and non-students.'],
  ['How do I get paid?', 'We check your work, usually within 24 hours. Then we pay you to MoMo.'],
  ['Why do you need my ID?', 'Every member must be a real person. Only our team sees your documents.'],
]
