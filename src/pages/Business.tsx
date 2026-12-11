import { motion } from 'framer-motion'
import { ArrowRight, Camera, Check, FileSpreadsheet, MapPin, ShieldCheck, Users } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import BriefForm, { type BriefPreset } from '../components/BriefForm'
import FAQ from '../components/Faq'
import { Magnetic, SplitReveal } from '../components/motion'
import { Reveal, SectionHead } from '../components/ui'
import { HeroOlive, StackCards, ZoomPhoto } from '../components/v2'
import { IMG } from '../lib/images'
import { scrollToEl } from '../lib/scroll'
import type { GigType } from '../lib/types'

const EASE = [0.22, 1, 0.36, 1] as const

const GOALS: { tag: string; type: GigType; t: string; d: string; cta: string; bg: string; ui: ReactNode }[] = [
  { tag: 'Get customers', type: 'onboarding', t: 'Get customers signed up, in person.', bg: 'bg-white', cta: 'Get customers',
    d: 'We visit shops and people and sign them up. You get a name, number, photo and location for each one.',
    ui: <VisitMock /> },
  { tag: 'Surveys and price checks', type: 'research', t: 'Surveys and price checks.', bg: 'bg-[#d6e4d9]', cta: 'Plan a survey',
    d: 'In person, by phone or online. All answers in one spreadsheet.',
    ui: <SheetMock /> },
]

const QUALITY: [any, string, string][] = [
  [ShieldCheck, 'ID-checked people', 'Everyone shows ID and a selfie before they work.'],
  [Camera, 'Proof with every job', 'Photos, locations or answers. No repeats.'],
  [Users, 'The right people', 'Pick by age, job, area or your own questions.'],
  [FileSpreadsheet, 'One spreadsheet', 'All results, ready for your team.'],
]

const STEPS = [
  { t: 'Tell us what you need', d: 'Who, what, where and by when.' },
  { t: 'Get a plan and price', d: 'Within 1 working day.' },
  { t: 'We do the work', d: 'With proof for every job.' },
  { t: 'Pay for approved work', d: 'We check it all first.' },
]

const PACKAGES = [
  { name: 'Pilot', label: 'Try us', tag: 'A small first project.', points: ['One area or audience', 'Up to about 50 jobs', 'Results within days'] },
  { name: 'Project', label: 'Most popular', tag: 'Any size.', popular: true, points: ['Several areas or audiences', 'We pick the right people', 'Updates as work comes in'] },
  { name: 'Ongoing', label: 'Monthly', tag: 'Support all year.', points: ['One contact person', 'First pick of our people', 'Monthly reports'] },
]

const QA: [string, string][] = [
  ['How fast can you start?', 'Simple jobs within 48 hours. Focus groups take a few days.'],
  ['Where do you work?', 'Mainly Accra, plus Kumasi, Tema and other cities. Phone and online work anywhere in Ghana.'],
  ['How do you know the work is real?', 'Every job needs proof, like a photo or location. We check each one.'],
  ['How does payment work?', 'You pay per approved job. The total won’t go up.'],
  ['Can you sign an NDA?', 'Yes. We sign before we start.'],
]

export default function Business({ toForm = false }: { toForm?: boolean }) {
  const loc = useLocation()
  const form = useRef<HTMLDivElement>(null)
  const [preset, setPreset] = useState<BriefPreset>({ n: 0 })
  const toBrief = (p?: Omit<BriefPreset, 'n'>) => {
    if (p) setPreset((x) => ({ ...p, n: x.n + 1 }))
    scrollToEl(form.current)
  }
  // /brief and /business#brief open at the form (after the layout's scroll-to-top on navigation)
  useEffect(() => {
    if (!toForm && loc.hash !== '#brief' && loc.hash !== '#pricing') return
    const t = setTimeout(() => scrollToEl(loc.hash === '#pricing' ? document.getElementById('pricing') : form.current), 350)
    return () => clearTimeout(t)
  }, [toForm, loc.hash])

  return (
    <>
      {/* ───────── HERO ───────── */}
      <HeroOlive>
        <div className="grid items-center gap-12 md:grid-cols-[1.05fr_.95fr] md:gap-16">
          <div>
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="eyebrow">Field work</motion.div>
            <h1 className="mt-6 text-[clamp(2.5rem,5.6vw,4.6rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
              <SplitReveal delay={0.1}>Work done on the ground across Ghana. <span className="em">Pay only for results you can see.</span></SplitReveal>
            </h1>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.7, ease: EASE }} className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted md:text-xl">
              Customer sign-ups, surveys and shop visits. With a photo and location for every job.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.7, ease: EASE }} className="mt-9 flex flex-wrap gap-3">
              <Magnetic><button type="button" onClick={() => toBrief()} className="btn-primary px-7 py-3.5">Tell us what you need <ArrowRight className="h-4 w-4" /></button></Magnetic>
              <button type="button" onClick={() => scrollToEl(document.getElementById('pricing'))} className="btn-ghost px-7 py-3.5">See pricing</button>
            </motion.div>
          </div>
          <div className="relative">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 1.1, ease: EASE }}>
              <ZoomPhoto src={IMG.business} alt="A founder reviewing results at her desk" eager className="aspect-[4/4.4] w-full" />
            </motion.div>
          </div>
        </div>
      </HeroOlive>

      {/* ───────── GOALS ───────── */}
      <section className="container-x py-24 md:py-32">
        <Reveal><SectionHead eyebrow="What we do" title={<SplitReveal inView>What do you need <span className="em">done?</span></SplitReveal>} /></Reveal>
        <p className="mt-4 text-[15px] text-ink-muted">Testing an idea instead? <Link to="/validate" className="link-u font-medium text-ink">See idea validation</Link></p>
        <StackCards>
          {GOALS.map((g) => (
            <article key={g.tag} className={`grid items-center gap-8 rounded-[28px] border border-line p-6 md:grid-cols-2 md:gap-14 md:p-12 ${g.bg}`}>
              <div className="min-w-0">
                <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-medium ring-1 ring-line">{g.tag}</span>
                <h3 className="mt-4 text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.04] tracking-[-0.035em]">{g.t}</h3>
                <p className="mt-4 max-w-md text-[17px] leading-relaxed text-ink-muted">{g.d}</p>
                <button type="button" onClick={() => toBrief({ work_type: g.type })} className="link-u mt-6 inline-flex items-center gap-2 font-medium">{g.cta} <ArrowRight className="h-4 w-4" /></button>
              </div>
              <div className="min-w-0 rounded-[22px] border border-line bg-white p-5 shadow-[0_18px_50px_-30px_rgba(16,41,31,.35)] md:justify-self-end md:w-full md:max-w-[420px]">{g.ui}</div>
            </article>
          ))}
        </StackCards>
      </section>

      {/* ───────── QUALITY ───────── */}
      <section className="mx-2 rounded-[clamp(28px,4vw,44px)] bg-brand-900 py-20 text-white md:mx-3 md:py-28">
        <div className="container-x">
          <Reveal>
            <div className="eyebrow !text-white/60 before:!bg-brand-200">Quality</div>
            <h2 className="mt-4 max-w-3xl text-[clamp(2.1rem,4.8vw,3.6rem)] leading-[1.04] tracking-[-0.035em] text-white">We check every job <span className="text-brand-200">before you pay.</span></h2>
          </Reveal>
          <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {QUALITY.map(([I, t, d], i) => (
              <Reveal key={t} delay={i * 0.06} className="h-full">
                <div className="group flex h-full min-h-[240px] flex-col rounded-[22px] border border-white/15 p-6 transition-colors duration-500 hover:bg-white">
                  <I className="h-6 w-6 transition-colors duration-500 group-hover:text-brand-900" strokeWidth={1.6} />
                  <h3 className="mt-auto pt-10 text-xl tracking-[-0.02em] text-white transition-colors duration-500 group-hover:text-brand-900">{t}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/60 transition-colors duration-500 group-hover:text-ink-muted">{d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── STEPS ───────── */}
      <section className="container-x py-24 md:py-32">
        <Reveal><SectionHead eyebrow="How it works" title={<SplitReveal inView>Four simple steps.</SplitReveal>} /></Reveal>
        <div className="relative mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div aria-hidden className="absolute left-0 right-0 top-[5px] hidden h-0.5 bg-line lg:block" />
          {STEPS.map((s, i) => (
            <Reveal key={s.t} delay={i * 0.08} className="relative pt-9">
              <span className="absolute left-0 top-0 h-3 w-3 rounded-full bg-brand-700" />
              <div className="text-xs tracking-[0.08em] text-ink-muted">STEP {i + 1}</div>
              <h3 className="mt-2.5 text-xl tracking-[-0.02em]">{s.t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{s.d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────── PRICING ───────── */}
      <section id="pricing" className="container-x scroll-mt-24 pb-24 md:pb-32">
        <Reveal><SectionHead eyebrow="Pricing" title={<SplitReveal inView>Pay per finished job.</SplitReveal>}
          body="A fixed price per job. No charge for work that fails our check." /></Reveal>
        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {PACKAGES.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.08} className="h-full">
              <div className={`flex h-full flex-col rounded-[28px] p-8 transition duration-700 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-1 ${p.popular ? 'bg-brand-900 text-white' : 'border border-line bg-white'}`}>
                <span className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${p.popular ? 'bg-brand-200 text-brand-900' : 'bg-brand-50'}`}>{p.label}</span>
                <h3 className={`mt-5 text-[26px] tracking-[-0.03em] ${p.popular ? 'text-white' : ''}`}>{p.name}</h3>
                <p className={`mt-1.5 text-sm ${p.popular ? 'text-white/60' : 'text-ink-muted'}`}>{p.tag}</p>
                <div className={`mt-7 font-display text-[40px] font-semibold leading-none tracking-[-0.04em] ${p.popular ? 'text-white' : ''}`}>Contact us</div>
                <p className={`mt-1 text-sm ${p.popular ? 'text-white/60' : 'text-ink-muted'}`}>for a quote</p>
                <ul className="mt-7 flex-1 space-y-3 text-[15px]">
                  {p.points.map((x) => <li key={x} className="flex gap-2.5"><Check className={`mt-0.5 h-4 w-4 shrink-0 ${p.popular ? 'text-brand-200' : 'text-brand-600'}`} />{x}</li>)}
                </ul>
                <button type="button" onClick={() => toBrief({ package: p.name })} className={`btn mt-8 w-full py-3.5 ${p.popular ? 'bg-white text-ink hover:bg-brand-50' : 'border border-ink/15 hover:border-brand-700 hover:bg-brand-700 hover:text-white'}`}>Get a quote <ArrowRight className="h-4 w-4" /></button>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="mt-6 flex items-center gap-2 text-sm text-ink-muted"><MapPin className="h-4 w-4" />Venue, food and transport are charged at cost. Questions? hello@gigotter.com</p>
      </section>

      <FAQ items={QA} title="Questions from businesses." />

      {/* ───────── BRIEF ───────── */}
      <section className="container-x grid gap-10 pb-8 lg:grid-cols-[.85fr_1.15fr]">
        <Reveal>
          <SectionHead eyebrow="Get started" title={<>Tell us what you <span className="em">need.</span></>}
            body="We reply within 1 working day with a plan and a price." />
          <ul className="mt-8 space-y-3">
            {['A clear plan', 'A fixed price', 'A timeline we stick to'].map((t) => (
              <li key={t} className="flex items-center gap-3 font-medium"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600"><Check className="h-4 w-4" /></span>{t}</li>
            ))}
          </ul>
        </Reveal>
        <div id="brief" ref={form} className="scroll-mt-24"><BriefForm preset={preset} /></div>
      </section>
    </>
  )
}

/* ── example screens on the goal cards (clearly marked as examples) ── */
const Head = ({ title }: { title: string }) => (
  <div className="flex items-center justify-between gap-3 text-sm"><b className="font-semibold">{title}</b><span className="chip shrink-0 bg-sand text-ink-muted">Example</span></div>
)

function VisitMock() {
  return (
    <>
      <Head title="Visit · salon onboarding" />
      <div className="relative mt-3 h-32 overflow-hidden rounded-2xl bg-sand">
        <img src={IMG.step2} alt="" loading="lazy" className="h-full w-full object-cover" />
        <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs"><MapPin className="h-3.5 w-3.5" />GPS pin · ±8 m</span>
      </div>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
        <dt className="text-ink-muted">Salon</dt><dd className="text-right font-medium">Adwoa’s Beauty Place</dd>
        <dt className="text-ink-muted">Owner</dt><dd className="text-right font-medium">Adwoa M.</dd>
        <dt className="text-ink-muted">Phone</dt><dd className="text-right font-medium">020 ••• 1188</dd>
      </dl>
    </>
  )
}

function SheetMock() {
  const rows = [['Ernest Chemists', 'Osu', '₵12.00'], ['Bedita Pharmacy', 'Osu', '₵10.50'], ['Medi-Life', 'Labone', '₵11.00'], ['Top-Up Chemist', 'Cantonments', '₵13.20']]
  return (
    <>
      <Head title="Price check · results" />
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-[13px] tabular-nums">
          <thead><tr className="text-left text-ink-muted"><th className="border-b border-line py-2 pr-3 font-medium">Pharmacy</th><th className="border-b border-line py-2 pr-3 font-medium">Area</th><th className="border-b border-line py-2 font-medium">Price</th></tr></thead>
          <tbody>
            {rows.map(([a, b, c], i) => (
              <motion.tr key={a} initial={{ opacity: 0, y: -8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.12, duration: 0.6, ease: EASE }}>
                <td className="whitespace-nowrap border-b border-line py-2.5 pr-3">{a}</td><td className="border-b border-line py-2.5 pr-3">{b}</td><td className="border-b border-line py-2.5">{c}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

export function BarsMock() {
  const bars: [string, number][] = [['Delivery fee was a surprise', 46], ['MoMo payment failed', 28], ['Couldn’t find my size', 18], ['Something else', 8]]
  return (
    <>
      <Head title="Where did checkout go wrong?" />
      <div className="mt-4 grid gap-3.5">
        {bars.map(([t, v], i) => (
          <div key={t} className="text-sm">
            <div className="flex justify-between gap-3"><span>{t}</span><b className="tabular-nums">{v}%</b></div>
            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-sand">
              <motion.div className="h-full origin-left rounded-full bg-brand-700" style={{ width: `${v}%` }} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.12, duration: 1.1, ease: EASE }} />
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

export function ShortlistMock() {
  const people: [string, string, string, string][] = [['EA', 'Efua A.', '29 · Product designer', 'Selected'], ['KM', 'Kofi M.', '21 · Student, UG', 'Selected'], ['NB', 'Naa B.', '34 · Trader', 'Shortlisted'], ['YO', 'Yaw O.', '25 · Nurse', 'Applied']]
  return (
    <>
      <Head title="Applicants · choose 12" />
      <div className="mt-2">
        {people.map(([i, n, s, st], k) => (
          <motion.div key={n} initial={{ opacity: 0, x: 12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.15 + k * 0.12, duration: 0.6, ease: EASE }}
            className="flex items-center gap-3 border-b border-line py-2.5 text-sm last:border-0">
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full font-display text-[11px] font-semibold ${['bg-[#c9d6c8]', 'bg-[#efdcc6]', 'bg-brand-50', 'bg-[#d6e4d9]'][k]}`}>{i}</span>
            <div className="min-w-0 flex-1"><b className="block font-semibold">{n}</b><span className="text-xs text-ink-muted">{s}</span></div>
            <span className={`chip shrink-0 ${st === 'Selected' ? 'bg-brand-700 text-white' : 'bg-sand text-ink'}`}>{st}</span>
          </motion.div>
        ))}
      </div>
    </>
  )
}
