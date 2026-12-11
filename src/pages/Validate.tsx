import { motion } from 'framer-motion'
import { ArrowRight, Check, ClipboardList, Lightbulb, MessagesSquare, Mic, Smartphone, Users } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import BriefForm, { type BriefPreset } from '../components/BriefForm'
import FAQ from '../components/Faq'
import { Magnetic, SplitReveal } from '../components/motion'
import { Reveal, SectionHead } from '../components/ui'
import { HeroOlive, ZoomPhoto } from '../components/v2'
import { GIG_COVERS, IMG } from '../lib/images'
import Img from '../components/Img'
import People from '../components/People'
import { scrollToEl } from '../lib/scroll'
import type { GigType } from '../lib/types'
import { BarsMock, ShortlistMock } from './Business'

const EASE = [0.22, 1, 0.36, 1] as const

const FORMATS: { I: any; type?: GigType; t: string; d: string; bg: string; img: string; fb: string }[] = [
  { I: MessagesSquare, type: 'focus_group', t: 'Focus groups', d: '6 to 10 of your target users, talking through your idea.', bg: 'bg-[#c9d6c8]', img: '/images/validate/focus-groups.jpg', fb: GIG_COVERS.focus_group },
  { I: Lightbulb, t: 'Design thinking workshops', d: 'Map the problem and test ideas with real users.', bg: 'bg-brand-50', img: '/images/validate/design-thinking.jpg', fb: IMG.business },
  { I: Smartphone, type: 'app_testing', t: 'App and prototype testing', d: 'Watch people use your app and see where they get stuck.', bg: 'bg-[#d6e4d9]', img: '/images/validate/app-testing.jpg', fb: GIG_COVERS.survey },
  { I: Mic, type: 'interview', t: 'One-to-one interviews', d: 'In person, by phone or on video.', bg: 'bg-[#dce8df]', img: '/images/validate/interviews.jpg', fb: IMG.step2 },
  { I: ClipboardList, type: 'survey', t: 'Demand surveys', d: 'Ask hundreds of people if they want it.', bg: 'bg-brand-200', img: '/images/validate/surveys.jpg', fb: GIG_COVERS.onboarding },
]

const STEPS = [
  { t: 'Tell us your idea', d: 'And who you want to hear from.' },
  { t: 'We find the people', d: 'You approve the shortlist.' },
  { t: 'We run the session', d: 'Recorded. Watch live if you like.' },
  { t: 'You get the results', d: 'Findings and next steps.' },
]

const GET = ['Who took part', 'Recordings and notes', 'A short summary', 'Next steps: build, change or stop']

const QA: [string, string][] = [
  ['Do I need a finished product?', 'No. A sketch or rough prototype is enough.'],
  ['Who can you find?', 'Students, professionals, traders, parents and more, across Ghana.'],
  ['Can I watch?', 'Yes, in person or on a call.'],
  ['How long does it take?', 'Usually a few days to find the right people.'],
  ['Can you sign an NDA?', 'Yes. We sign before we start.'],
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
              Tell us who to ask. We find them, run the session and send you the results.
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

      {/* formats */}
      <section id="formats" className="container-x scroll-mt-24 py-24 md:py-32">
        <Reveal><SectionHead eyebrow="What we run" title={<SplitReveal inView>Pick how you want to <span className="em">learn.</span></SplitReveal>}
          body="Not sure? We’ll suggest one." /></Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FORMATS.map((f, i) => (
            <Reveal key={f.t} delay={(i % 3) * 0.06} className="h-full">
              <div className="flex h-full flex-col overflow-hidden rounded-[24px] border border-line bg-white">
                <Img src={[f.img, f.fb]} alt="" className="aspect-[16/10] w-full" />
                <div className="flex flex-1 flex-col p-6">
                <h3 className="text-xl tracking-[-0.02em]">{f.t}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-ink-muted">{f.d}</p>
                <button type="button" onClick={() => toBrief(f.type)} className="link-u mt-6 inline-flex w-fit items-center gap-2 text-sm font-medium">Plan this <ArrowRight className="h-4 w-4" /></button>
                </div>
              </div>
            </Reveal>
          ))}
          <Reveal delay={0.12} className="h-full">
            <div className="flex h-full flex-col justify-between rounded-[24px] bg-brand-900 p-7 text-white">
              <Users className="h-6 w-6 text-brand-200" strokeWidth={1.6} />
              <div className="mt-8">
                <h3 className="text-xl tracking-[-0.02em] text-white">Example brief</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/70">“Ask 8 Gen Z music streamers in Accra if they’d pay for a student plan.”</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pb-24 md:pb-32">
        <Reveal className="container-x"><SectionHead eyebrow="Our people" title={<SplitReveal inView>Test with the people <span className="em">you build for.</span></SplitReveal>} body="Tap a person to see what you could ask them." /></Reveal>
        <div className="mt-10"><People /></div>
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
            />
          <ul className="mt-8 space-y-3">
            {GET.map((t) => <li key={t} className="flex items-center gap-3 font-medium"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600"><Check className="h-4 w-4" /></span>{t}</li>)}
          </ul>
          <p className="mt-8 text-sm text-ink-muted">Need a specific method? <Link to="/research" className="link-u font-medium text-ink">See research</Link></p>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="min-w-0 rounded-[22px] border border-line bg-white p-5 shadow-[0_18px_50px_-30px_rgba(16,41,31,.35)] md:ml-auto md:max-w-[440px]"><BarsMock /></div>
        </Reveal>
      </section>

      <FAQ items={QA} title="Questions from founders." />

      <section className="container-x grid gap-10 pb-8 lg:grid-cols-[.85fr_1.15fr]">
        <Reveal>
          <SectionHead eyebrow="Get started" title={<>What do you want to <span className="em">test?</span></>}
            body="We reply within 1 working day with a plan and a price." />
        </Reveal>
        <div id="brief" ref={form} className="scroll-mt-24">
          <BriefForm preset={preset} tag="Idea validation" placeholder="e.g. Ask 8 Gen Z music streamers in Accra if they’d pay for a student plan" />
        </div>
      </section>
    </>
  )
}
