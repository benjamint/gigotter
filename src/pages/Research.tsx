import { motion } from 'framer-motion'
import { ArrowRight, Check, ShieldCheck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import BriefForm, { type BriefPreset } from '../components/BriefForm'
import { Magnetic, SplitReveal } from '../components/motion'
import { Empty, Reveal, SectionHead } from '../components/ui'
import { HeroOlive, ZoomPhoto } from '../components/v2'
import { GIG_COVERS, IMG } from '../lib/images'
import Img from '../components/Img'
import People from '../components/People'
import { PERSONAS } from '../lib/personas'
import { METHODS, METHOD_GROUPS, methodBySlug, type Method, type MethodGroup } from '../lib/methods'
import { scrollToEl } from '../lib/scroll'

const EASE = [0.22, 1, 0.36, 1] as const
const PHOTO: Record<MethodGroup, string> = { customer: GIG_COVERS.focus_group, market: GIG_COVERS.research }
/** Placeholder photos until /images/methods/<slug>.jpg exists. */
const FALLBACK: Record<string, string> = {
  'user-interviews': IMG.step2, 'usability-testing': GIG_COVERS.survey, 'concept-prototype-testing': IMG.business,
  'discovery-research': GIG_COVERS.research, surveys: GIG_COVERS.onboarding, 'creative-concept-testing': GIG_COVERS.content, 'pricing-conjoint': IMG.step3,
}
const methodImg = (m: Method) => [`/images/methods/${m.slug}.jpg`, FALLBACK[m.slug] ?? PHOTO[m.group]]

const STEPS = [
  { t: 'Brief us', d: 'What to learn, and from whom.' },
  { t: 'We find the people', d: 'You approve who takes part.' },
  { t: 'Everyone is checked', d: 'ID and selfie. One account each.' },
  { t: 'We run it and report', d: 'You get the results.' },
]

/** Rolling people row; on a method page, people often picked for that method come first. */
function PeopleSection({ slug }: { slug?: string }) {
  const fit = slug ? PERSONAS.filter((p) => p.goodFor.some((g) => g.to.endsWith('/' + slug))) : []
  const items = fit.length >= 4 ? [...fit, ...PERSONAS.filter((p) => !fit.includes(p))] : PERSONAS
  return (
    <section className="pb-24 md:pb-32">
      <Reveal className="container-x"><SectionHead eyebrow="Our people" title={<SplitReveal inView>Who do you want <span className="em">to hear from?</span></SplitReveal>} body="Tap a person to see what you could ask them." /></Reveal>
      <div className="mt-10"><People items={items} /></div>
    </section>
  )
}

/** Cards linking to each method, grouped. */
function MethodCards({ exclude }: { exclude?: string }) {
  return (
    <div className="space-y-12">
      {(Object.keys(METHOD_GROUPS) as MethodGroup[]).map((g) => {
        const list = METHODS.filter((m) => m.group === g && m.slug !== exclude)
        if (!list.length) return null
        return (
          <div key={g}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-xl tracking-[-0.02em]">{METHOD_GROUPS[g].label}</h3>
              <p className="max-w-xl text-sm text-ink-muted">{METHOD_GROUPS[g].blurb}</p>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {list.map((m, i) => (
                <Reveal key={m.slug} delay={(i % 4) * 0.05} className="h-full">
                  <Link to={`/research/${m.slug}`} className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-line bg-white transition duration-500 hover:-translate-y-1 hover:border-brand-700">
                    <Img src={methodImg(m)} alt="" className="aspect-[4/3] w-full" />
                    <div className="flex flex-1 flex-col p-5">
                      <h4 className="text-lg font-semibold tracking-[-0.02em]">{m.name}</h4>
                      <p className="mt-1.5 flex-1 text-[15px] leading-relaxed text-ink-muted">{m.card}</p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium">Learn more <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function Steps({ dark = true }: { dark?: boolean }) {
  return (
    <section className={dark ? 'mx-2 rounded-[clamp(28px,4vw,44px)] bg-brand-900 py-20 text-white md:mx-3 md:py-28' : 'py-20'}>
      <div className="container-x">
        <Reveal>
          <div className="eyebrow !text-white/60 before:!bg-brand-200">How it works</div>
          <h2 className="mt-4 max-w-3xl text-[clamp(2.1rem,4.8vw,3.6rem)] leading-[1.04] tracking-[-0.035em] text-white">We find your people. <span className="text-brand-200">You ask them anything.</span></h2>
        </Reveal>
        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <Reveal key={s.t} delay={i * 0.06} className="h-full">
              <div className="flex h-full min-h-[200px] flex-col rounded-[22px] border border-white/15 p-6">
                <span className="text-xs tracking-[0.08em] text-white/50">0{i + 1}</span>
                <h3 className="mt-auto pt-8 text-xl tracking-[-0.02em] text-white">{s.t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/60">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Brief({ tag, placeholder, preset, formRef, title }: { tag: string; placeholder: string; preset: BriefPreset; formRef: React.RefObject<HTMLDivElement>; title: React.ReactNode }) {
  return (
    <section className="container-x grid gap-10 pb-8 pt-24 md:pt-32 lg:grid-cols-[.85fr_1.15fr]">
      <Reveal>
        <SectionHead eyebrow="Get started" title={title}
          body="We reply within 1 working day with a plan and a price." />
        <ul className="mt-8 space-y-3">
          {['The right people, checked by us', 'A fixed price before anything starts', 'Recordings and results you can share'].map((t) => (
            <li key={t} className="flex items-center gap-3 font-medium"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600"><Check className="h-4 w-4" /></span>{t}</li>
          ))}
        </ul>
      </Reveal>
      <div id="brief" ref={formRef} className="scroll-mt-24"><BriefForm preset={preset} tag={tag} placeholder={placeholder} /></div>
    </section>
  )
}

function useBriefScroll() {
  const loc = useLocation()
  const form = useRef<HTMLDivElement>(null)
  const [preset, setPreset] = useState<BriefPreset>({ n: 0 })
  useEffect(() => {
    if (loc.hash !== '#brief') return
    const t = setTimeout(() => scrollToEl(form.current), 350)
    return () => clearTimeout(t)
  }, [loc.hash])
  return { form, preset, setPreset, go: () => scrollToEl(form.current) }
}

/** /research */
export default function Research() {
  const b = useBriefScroll()
  return (
    <>
      <HeroOlive>
        <div className="grid items-center gap-12 md:grid-cols-[1.05fr_.95fr] md:gap-16">
          <div className="min-w-0">
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="eyebrow">Research</motion.div>
            <h1 className="mt-6 text-[clamp(2.5rem,5.6vw,4.6rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
              <SplitReveal delay={0.1}>Research with real people <span className="em">across Ghana.</span></SplitReveal>
            </h1>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.7, ease: EASE }} className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted md:text-xl">
              Interviews, tests, surveys and pricing studies. With the exact people you need.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.7, ease: EASE }} className="mt-9 flex flex-wrap gap-3">
              <Magnetic><button type="button" onClick={b.go} className="btn-primary px-7 py-3.5">Plan a study <ArrowRight className="h-4 w-4" /></button></Magnetic>
              <button type="button" onClick={() => scrollToEl(document.getElementById('methods'))} className="btn-ghost px-7 py-3.5">See methods</button>
            </motion.div>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75 }} className="mt-6 flex items-center gap-2 text-sm text-ink-muted"><ShieldCheck className="h-4 w-4 text-brand-600" />Everyone is checked with an ID and a selfie</motion.p>
          </div>
          <div className="min-w-0">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 1.1, ease: EASE }}>
              <ZoomPhoto src={GIG_COVERS.focus_group} alt="People taking part in a research session" eager className="aspect-[4/4.4] w-full" />
            </motion.div>
          </div>
        </div>
      </HeroOlive>
      <section id="methods" className="container-x scroll-mt-24 py-24 md:py-32">
        <Reveal><SectionHead eyebrow="Methods" title={<SplitReveal inView>Pick how you want to <span className="em">learn.</span></SplitReveal>}
          body="Not sure? We’ll suggest one." /></Reveal>
        <div className="mt-12"><MethodCards /></div>
        <p className="mt-10 text-[15px] text-ink-muted">Testing a brand-new idea? See <Link to="/validate" className="link-u font-medium text-ink">idea validation</Link>. Need work done on the ground? See <Link to="/business" className="link-u font-medium text-ink">field work</Link>.</p>
      </section>
      <PeopleSection />
      <Steps />
      <Brief tag="Research" title={<>What do you want to <span className="em">learn?</span></>} placeholder="e.g. Interview 10 small shop owners in Kumasi about how they restock" preset={b.preset} formRef={b.form} />
    </>
  )
}

/** /research/:slug */
export function ResearchMethod() {
  const { slug } = useParams()
  const m = methodBySlug(slug ?? '')
  const b = useBriefScroll()
  if (!m) return <div className="container-x max-w-xl py-20"><Empty title="Page not found" action={<Link to="/research" className="btn-primary">All research methods</Link>} /></div>
  return <MethodPage m={m} b={b} />
}

function MethodPage({ m, b }: { m: Method; b: ReturnType<typeof useBriefScroll> }) {
  const [before] = m.h1.split(m.h1em)
  const plan = () => { b.setPreset((x) => ({ work_type: m.workType, n: x.n + 1 })); b.go() }
  return (
    <>
      <HeroOlive>
        <div className="grid items-center gap-12 md:grid-cols-[1.05fr_.95fr] md:gap-16">
          <div className="min-w-0">
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="flex flex-wrap items-center gap-2 text-sm">
              <Link to="/research" className="eyebrow hover:text-ink">Research</Link><span className="text-ink-muted">· {METHOD_GROUPS[m.group].label}</span>
            </motion.div>
            <h1 className="mt-6 text-[clamp(2.5rem,5.6vw,4.6rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
              <SplitReveal delay={0.1}>{before}<span className="em">{m.h1em}</span></SplitReveal>
            </h1>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.7, ease: EASE }} className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted md:text-xl">{m.sub}</motion.p>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.7, ease: EASE }} className="mt-9 flex flex-wrap gap-3">
              <Magnetic><button type="button" onClick={plan} className="btn-primary px-7 py-3.5">Plan a study <ArrowRight className="h-4 w-4" /></button></Magnetic>
              <Link to="/research" className="btn-ghost px-7 py-3.5">All methods</Link>
            </motion.div>
          </div>
          <div className="min-w-0">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 1.1, ease: EASE }}>
              <Img src={methodImg(m)} alt="" className="aspect-[4/4.2] w-full rounded-[28px]" />
            </motion.div>
          </div>
        </div>
      </HeroOlive>

      <section className="container-x py-24 md:py-32">
        <Reveal><p className="max-w-3xl text-[clamp(1.8rem,3.6vw,2.8rem)] leading-[1.1] tracking-[-0.035em]">{m.why}</p></Reveal>
        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {m.types.map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.05} className="h-full">
              <div className="h-full rounded-[22px] border border-line bg-white p-6">
                <h3 className="text-lg font-semibold tracking-[-0.02em]">{t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x grid gap-4 pb-24 md:grid-cols-2 md:pb-32">
        {[['When to use it', m.when, 'bg-brand-50'], ['What you get', m.get, 'bg-[#d6e4d9]']].map(([t, list, bg]) => (
          <Reveal key={t as string} className="h-full">
            <div className={`h-full rounded-[28px] p-8 md:p-10 ${bg}`}>
              <h2 className="text-[clamp(1.6rem,3vw,2.2rem)] tracking-[-0.03em]">{t as string}</h2>
              <ul className="mt-6 space-y-3">
                {(list as string[]).map((x) => <li key={x} className="flex gap-3 text-[16px]"><Check className="mt-1 h-4 w-4 shrink-0 text-brand-700" />{x}</li>)}
              </ul>
            </div>
          </Reveal>
        ))}
      </section>

      <PeopleSection slug={m.slug} />
      <Steps />

      <Brief tag={m.name} title={<>Plan your <span className="em">{m.name.toLowerCase()}.</span></>} placeholder={`e.g. ${m.name} with 8 young professionals in Accra who use mobile banking`} preset={b.preset} formRef={b.form} />

      <section className="container-x pt-24 md:pt-32">
        <Reveal><SectionHead eyebrow="More research" title={<>Other ways to <span className="em">learn.</span></>} /></Reveal>
        <div className="mt-10"><MethodCards exclude={m.slug} /></div>
      </section>
    </>
  )
}
