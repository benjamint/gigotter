import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Check, UserRound, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router'
import { PERSONAS, personaImg, personaPlain, type Persona } from '../lib/personas'

/** Portrait that tries /images/people/<slug>.jpg, then the persona's fallback photo, then a clean placeholder. */
function Portrait({ p, className = '' }: { p: Persona; className?: string }) {
  const sources = [personaImg(p), p.fallback].filter(Boolean) as string[]
  const [i, setI] = useState(0)
  const src = sources[i]
  return (
    <div className={`${/\babsolute\b/.test(className) ? '' : 'relative'} overflow-hidden ${className}`} style={{ backgroundColor: p.tone }}>
      {src ? (
        <img src={src} alt={p.role} loading="lazy" onError={() => setI((n) => n + 1)} className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <div className="absolute inset-0 grid place-items-center pb-16 text-brand-900/15">
          <UserRound className="h-20 w-20" strokeWidth={1} />
        </div>
      )}
    </div>
  )
}

/**
 * Rolling row of people. Hover or focus pauses it; click opens a short profile.
 * `mode` decides what the profile leads with: what a business can learn, or what a member can earn.
 */
export default function People({ mode = 'business', items = PERSONAS, gx = false }: { mode?: 'business' | 'earn'; items?: Persona[]; /** the redesign's card look */ gx?: boolean }) {
  const reduce = useReducedMotion()
  const [open, setOpen] = useState<Persona | null>(null)
  const half = Math.ceil(items.length / 2)
  const rows = [items.slice(0, half), items.slice(half)]
  return (
    <>
      <div className={`group/rows grid ${gx ? 'gap-1' : 'gap-4'} overflow-hidden ${gx ? '' : '[mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]'}`}>
        {rows.map((row, r) => (
          <div key={r} className={reduce ? `flex ${gx ? 'gap-1' : 'gap-4'} overflow-x-auto px-4 pb-2` : `flex w-max ${gx ? 'gap-1' : 'gap-4'} animate-marquee group-hover/rows:[animation-play-state:paused] group-focus-within/rows:[animation-play-state:paused]`}
            style={reduce ? undefined : ({ '--d': `${row.length * 6}s`, animationDirection: r ? 'reverse' : 'normal' } as React.CSSProperties)}>
            {(reduce ? row : [...row, ...row]).map((p, k) => (
              <button key={`${p.slug}-${k}`} type="button" onClick={() => setOpen(p)} aria-hidden={k >= row.length ? true : undefined} tabIndex={k >= row.length ? -1 : 0}
                className={gx ? 'scard pcard group shrink-0' : 'group relative h-[260px] w-[200px] shrink-0 overflow-hidden rounded-[22px] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 md:h-[300px] md:w-[230px]'}>
                <Portrait p={p} className="absolute inset-0 transition-transform duration-700 group-hover:scale-105" />
                <Plain p={p} />
                {gx ? (
                  <>
                    <i className="sbadge" aria-hidden="true"><img src="/logo-otter.png" alt="" style={{ position: 'static', width: '16px', height: 'auto' }} /></i>
                    <span className="sveil"><b>{p.role}</b><small>{p.line}</small></span>
                  </>
                ) : (
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent p-4 pt-14 text-white">
                    <b className="block font-display text-[17px] font-semibold leading-tight tracking-[-0.01em]">{p.role}</b>
                    <span className="mt-0.5 block text-[13px] text-white/75">{p.line}</span>
                  </span>
                )}
              </button>
            ))}
          </div>
        ))}
      </div>
      {createPortal(<AnimatePresence>{open && <Profile p={open} mode={mode} onClose={() => setOpen(null)} />}</AnimatePresence>, document.body)}
    </>
  )
}

/** Order people so those often picked for a research method come first. */
export function peopleFor(slug?: string) {
  const fit = slug ? PERSONAS.filter((p) => p.goodFor.some((g) => g.to.endsWith('/' + slug))) : []
  return fit.length ? [...fit, ...PERSONAS.filter((p) => !fit.includes(p))] : PERSONAS
}

/**
 * The redesign's single-row photo strip, using our people photos: plain background until hover,
 * then the real photo with the name and line. Click opens the same profile as the carousel.
 */
export function PeopleStrip({ mode = 'business', items = PERSONAS, className = 'strip md', id, label }: { mode?: 'business' | 'earn'; items?: Persona[]; className?: string; id?: string; label: string }) {
  const [open, setOpen] = useState<Persona | null>(null)
  const card = (p: Persona, dup: boolean, i: number) => (
    <li className="sitem" key={`${dup ? 'd' : 'o'}${i}`} aria-hidden={dup || undefined}>
      <button type="button" className="scard pstrip group" tabIndex={dup ? -1 : undefined} onClick={() => setOpen(p)} aria-label={dup ? undefined : `${p.role}: ${p.line}`}>
        <Portrait p={p} className="absolute inset-0" />
        <Plain p={p} />
        <i className="sbadge" aria-hidden="true"><img src="/logo-otter.png" alt="" style={{ position: 'static', width: '16px', height: 'auto' }} /></i>
        <span className="sveil"><b>{p.role}</b><small>{p.line}</small><em aria-hidden="true"><ArrowRight style={{ width: 14, height: 14, transform: 'rotate(-45deg)' }} /></em></span>
      </button>
    </li>
  )
  return (
    <>
      <div className={className} id={id} aria-label={label}>
        <div className="sview">
          <ul className="strack" style={{ animationDuration: `${items.length * 8}s` }}>
            {items.map((p, i) => card(p, false, i))}{items.map((p, i) => card(p, true, i))}
          </ul>
        </div>
      </div>
      {createPortal(<AnimatePresence>{open && <Profile p={open} mode={mode} onClose={() => setOpen(null)} />}</AnimatePresence>, document.body)}
    </>
  )
}

/** Plain-background version on top; fades away on hover or keyboard focus to show the real scene. Hidden if the file isn't there. */
function Plain({ p }: { p: Persona }) {
  const [ok, setOk] = useState(true)
  if (!ok) return null
  return <img src={personaPlain(p)} alt="" loading="lazy" onError={() => setOk(false)}
    className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500 group-hover:opacity-0 group-focus-visible:opacity-0" />
}

function Profile({ p, mode, onClose }: { p: Persona; mode: 'business' | 'earn'; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    box.current?.querySelector<HTMLElement>('button')?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab' && box.current) {
        const f = box.current.querySelectorAll<HTMLElement>('a,button')
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    addEventListener('keydown', key)
    return () => { removeEventListener('keydown', key); document.body.style.overflow = overflow; prev?.focus() }
  }, [onClose])

  const earn = mode === 'earn'
  return (
    <motion.div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/40 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div ref={box} role="dialog" aria-modal="true" aria-label={p.role} onClick={(e) => e.stopPropagation()}
        initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative grid max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-[28px] bg-white sm:grid-cols-[.9fr_1.1fr] sm:rounded-[28px]">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow"><X className="h-4 w-4" /></button>
        <Portrait p={p} className="h-56 sm:h-auto sm:min-h-[420px]" />
        <div className="p-6 sm:p-8">
          <h3 className="text-[28px] leading-tight tracking-[-0.03em]">{p.role}</h3>
          <p className="mt-1 text-ink-muted">{p.line}</p>
          {earn ? (
            <>
              <Block title="Gigs that fit">{p.earn}</Block>
              <Block title="Share your view on">{p.askAbout}</Block>
            </>
          ) : (
            <>
              <Block title="Ask them about">{p.askAbout}</Block>
              <div className="mt-6">
                <div className="text-xs font-medium uppercase tracking-[0.1em] text-ink-muted">Good for</div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {p.goodFor.map((g) => <Link key={g.label} to={g.to} onClick={onClose} className="rounded-full bg-brand-50 px-3 py-1.5 text-sm hover:bg-brand-100">{g.label}</Link>)}
                </div>
              </div>
              <div className="mt-6">
                <div className="text-xs font-medium uppercase tracking-[0.1em] text-ink-muted">Pick by</div>
                <p className="mt-2 text-[15px]">{p.screen.join(' · ')}</p>
              </div>
            </>
          )}
          <Link to={earn ? '/signup' : '/field-work#brief'} onClick={onClose} className="btn-primary mt-8 w-full sm:w-auto">
            {earn ? 'Join free' : 'Reach people like this'} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </motion.div>
    </motion.div>
  )
}

function Block({ title, children }: { title: string; children: string[] }) {
  return (
    <div className="mt-6">
      <div className="text-xs font-medium uppercase tracking-[0.1em] text-ink-muted">{title}</div>
      <ul className="mt-2.5 grid gap-2 text-[15px]">
        {children.map((t) => <li key={t} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />{t}</li>)}
      </ul>
    </div>
  )
}
