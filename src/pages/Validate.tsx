import { motion } from 'framer-motion'
import { ArrowRight, Check, ClipboardList, Lightbulb, MessagesSquare, Mic, Smartphone, Users } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import BriefForm, { type BriefPreset } from '../components/BriefForm'
import FAQ from '../components/Faq'
import { Magnetic, SplitReveal } from '../components/motion'
import { Reveal, SectionHead } from '../components/ui'
import { HeroOlive, ZoomPhoto } from '../components/v2'
import { GIG_COVERS } from '../lib/images'
import { scrollToEl } from '../lib/scroll'
import type { GigType } from '../lib/types'
import { BarsMock, ShortlistMock } from './Business'

const EASE = [0.22, 1, 0.36, 1] as const

const WHO = ['Founders with a new idea', 'People building apps (vibe coding included)', 'Product and design teams', 'Agencies and researchers', 'Brands launching something new']

const FORMATS: { I: any; type?: GigType; t: string; d: string; bg: string }[] = [
  { I: MessagesSquare, type: 'focus_group', t: 'Focus groups', d: 'Six to ten of the exact people you want to reach, in one room or on a call, talking through your idea.', bg: 'bg-[#c9d6c8]' },
  { I: Lightbulb, t: 'Design thinking workshops', d: 'A hands-on session to map the problem, sketch ideas and test them with real users, run by a facilitator with a product, design and tech background.', bg: 'bg-brand-50' },
  { I: Smartphone, type: 'app_testing', t: 'App and prototype testing', d: 'People try your app, website or clickable prototype while we watch where they get stuck.', bg: 'bg-[#d6e4d9]' },
  { I: Mic, type: 'interview', t: 'One-to-one interviews', d: 'Deeper conversations, in person, by phone or as recorded video answers.', bg: 'bg-[#dce8df]' },
  { I: ClipboardList, type: 'survey', t: 'Quick demand surveys', d: 'Ask a few hundred people the questions that tell you whether it’s worth building.', bg: 'bg-brand-200' },
]

const STEPS = [
  { t: 'Tell us your idea', d: 'What you want to learn, and who you want to hear from.' },
  { t: 'We find the right people', d: 'We screen by age, location, habits or your own questions. You approve the shortlist.' },
  { t: 'We run the session', d: 'In person or remote, recorded, with you watching if you like.' },
  { t: 'You get the results', d: 'Recordings, notes, the main findings and what we’d do next.' },
]

const GET = ['Who took part, and why they fit', 'Recordings, and notes or transcripts', 'A short summary of what we learned', 'Clear next steps: build, change or stop']

const QA: [string, string][] = [
  ['Do I need a finished product?', 'No. A sketch, a slide, a landing page or a rough prototype is enough. The earlier you test, the cheaper it is to change course.'],
  ['Who can you find?', 'People across Ghana: students, young professionals, traders, parents, drivers, farmers and more. Tell us who you need, and we’ll say honestly if it’s hard to find.'],
  ['Can I watch or join the session?', 'Yes. Join in person, or watch on a call. We can also run it without you so people speak freely.'],
  ['How long does it take?', 'We reply within 1 working day with a plan and a price. Finding the right people usually takes a few days, depending on who you need.'],
  ['How much does it cost?', 'It depends on how many people, who they are and the format. You get a fixed price before anything starts.'],
  ['Can you sign an NDA?', 'Yes. Tell us and we’ll sign before we start. People taking part only see what they need to.'],
]

/** /validate: idea validation for founders and people building products. */
export default function Validate() {
  const loc = useLocation()
  const form = useRef<HTMLDivElement>(null)
  const [preset, setPreset] = useState<BriefPreset>({ n: 0 })
  const toBrief = (work_type?: GigType) => { setPreset((x) => ({ work_type, n: x.n + 1 })); scrollToEl(form.current) }
  useEffect(() => {
    if (loc.hash !== '#brief') return
    const t = setTimeout(() => scrollToEl(form.current), 350)
    return () => clearTimeout(t)
  }, [loc.hash])

  return (
    <>
      <HeroOlive>
        <div className="grid items-center gap-12 md:grid-cols-[1.05fr_.95fr] md:gap-16">
          <div className="min-w-0">
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="eyebrow">Idea validation</motion.div>
            <h1 className="mt-6 text-[clamp(2.5rem,5.6vw,4.6rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
              <SplitReveal delay={0.1}>Know if your idea works <span className="em">before you build it.</span></SplitReveal>
            </h1>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.7, ease: EASE }} className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted md:text-xl">
              Tell us who you want to hear from, like Gen Z who stream music in Accra, and what you need to learn. We find the right people, run the session and send you the recordings and results.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.7, ease: EASE }} className="mt-9 flex flex-wrap gap-3">
              <Magnetic><button type="button" onClick={() => toBrief()} className="btn-primary px-7 py-3.5">Tell us what to test <ArrowRight className="h-4 w-4" /></button></Magnetic>
              <button type="button" onClick={() => scrollToEl(document.getElementById('formats'))} className="btn-ghost px-7 py-3.5">What we run</button>
            </motion.div>
          </div>
          <div className="relative min-w-0 pb-6">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 1.1, ease: EASE }}>
              <ZoomPhoto src={GIG_COVERS.focus_group} alt="People around a table talking" eager className="aspect-[4/4.4] w-full" />
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.8, ease: EASE }}
              className="absolute bottom-0 left-3 w-[min(310px,84%)] motion-safe:animate-float rounded-[22px] border border-line bg-white p-4 shadow-[0_18px_50px_-24px_rgba(16,41,31,.35)] md:-left-5">
              <ShortlistMock />
            </motion.div>
          </div>
        </div>
      </HeroOlive>

      {/* who it's for */}
      <section className="container-x pt-16">
        <Reveal>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 text-sm font-medium text-ink-muted">For</span>
            {WHO.map((w) => <span key={w} className="rounded-full border border-line bg-white px-3.5 py-1.5 text-sm">{w}</span>)}
          </div>
        </Reveal>
      </section>

      {/* formats */}
      <section id="formats" className="container-x scroll-mt-24 py-24 md:py-32">
        <Reveal><SectionHead eyebrow="What we run" title={<SplitReveal inView>Pick how you want to <span className="em">learn.</span></SplitReveal>}
          body="Not sure which? Tell us what you’re trying to find out and we’ll suggest the right mix." /></Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FORMATS.map((f, i) => (
            <Reveal key={f.t} delay={(i % 3) * 0.06} className="h-full">
              <div className="flex h-full flex-col rounded-[24px] border border-line bg-white p-7">
                <span className={`grid h-12 w-12 place-items-center rounded-2xl ${f.bg}`}><f.I className="h-5 w-5" strokeWidth={1.6} /></span>
                <h3 className="mt-8 text-xl tracking-[-0.02em]">{f.t}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-ink-muted">{f.d}</p>
                <button type="button" onClick={() => toBrief(f.type)} className="link-u mt-6 inline-flex w-fit items-center gap-2 text-sm font-medium">Plan this <ArrowRight className="h-4 w-4" /></button>
              </div>
            </Reveal>
          ))}
          <Reveal delay={0.12} className="h-full">
            <div className="flex h-full flex-col justify-between rounded-[24px] bg-brand-900 p-7 text-white">
              <Users className="h-6 w-6 text-brand-200" strokeWidth={1.6} />
              <div className="mt-8">
                <h3 className="text-xl tracking-[-0.02em] text-white">Example brief</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/70">“Talk to 8 Gen Z music-streaming users in Accra about whether they’d pay for a student plan.”</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* steps + what you get */}
      <section className="mx-2 rounded-[clamp(28px,4vw,44px)] bg-brand-900 py-20 text-white md:mx-3 md:py-28">
        <div className="container-x">
          <Reveal>
            <div className="eyebrow !text-white/60 before:!bg-brand-200">How it works</div>
            <h2 className="mt-4 max-w-3xl text-[clamp(2.1rem,4.8vw,3.6rem)] leading-[1.04] tracking-[-0.035em] text-white">From idea to answer <span className="text-brand-200">in four steps.</span></h2>
          </Reveal>
          <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <Reveal key={s.t} delay={i * 0.06} className="h-full">
                <div className="flex h-full min-h-[200px] flex-col rounded-[22px] border border-white/15 p-6">
                  <span className="text-xs tracking-[0.08em] text-white/50">STEP {i + 1}</span>
                  <h3 className="mt-auto pt-8 text-xl tracking-[-0.02em] text-white">{s.t}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/60">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x grid items-center gap-10 py-24 md:grid-cols-2 md:py-32">
        <Reveal>
          <SectionHead eyebrow="What you get" title={<>Answers you can <span className="em">act on.</span></>}
            body="Not just opinions. You see who said what, and why it matters for your idea." />
          <ul className="mt-8 space-y-3">
            {GET.map((t) => <li key={t} className="flex items-center gap-3 font-medium"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600"><Check className="h-4 w-4" /></span>{t}</li>)}
          </ul>
          <p className="mt-8 text-sm text-ink-muted">Want a specific method, like usability testing or pricing research? <Link to="/research" className="link-u font-medium text-ink">See all research methods</Link>. Need field work instead? <Link to="/business" className="link-u font-medium text-ink">See field work</Link>.</p>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="min-w-0 rounded-[22px] border border-line bg-white p-5 shadow-[0_18px_50px_-30px_rgba(16,41,31,.35)] md:ml-auto md:max-w-[440px]"><BarsMock /></div>
        </Reveal>
      </section>

      <FAQ items={QA} title="Questions from founders." body="Anything else? Email hello@gigotter.com and we’ll reply within 1 working day." />

      <section className="container-x grid gap-10 pb-8 lg:grid-cols-[.85fr_1.15fr]">
        <Reveal>
          <SectionHead eyebrow="Get started" title={<>What do you want to <span className="em">test?</span></>}
            body="Share your idea and who it’s for. We’ll call or WhatsApp you within 1 working day with a plan and a fixed price. Nothing is final until you say go." />
        </Reveal>
        <div id="brief" ref={form} className="scroll-mt-24">
          <BriefForm preset={preset} tag="Idea validation" placeholder="e.g. Talk to 8 Gen Z music-streaming users in Accra about paying for a student plan" />
        </div>
      </section>
    </>
  )
}
