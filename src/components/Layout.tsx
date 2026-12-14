import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { ScrollProgress } from './motion'
import { BadgeCheck, Briefcase, ChevronDown, Gift, LayoutDashboard, Lightbulb, LogOut, Menu, Microscope, Search, ShieldCheck, Users, X } from 'lucide-react'
import { useEffect, useRef, useState, type ComponentType } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { DEMO, auth, listCaseStudies, resetDemo, seo } from '../lib/api'
import { headForPath, setSeoRows } from '../lib/head'
import { useSession } from '../lib/session'
import DailyPoint from './DailyPoint'
import { Footer, Header } from '../gx/Chrome'
import { useGxMotion } from '../gx/motion'
import { forgetInvite, pendingInvite } from '../pages/AdminInvite'

export function Logo({ className = '', light = false }: { className?: string; light?: boolean }) {
  return (
    <Link to="/" className={`flex items-center gap-2 ${className}`} aria-label="Gigotter home">
      <img src="/logo-mark.png" alt="" width={40} height={40} className="h-10 w-10 shrink-0 transition-transform duration-300 hover:-rotate-6" />
      <span className={`font-display text-[19px] font-semibold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>Gigotter</span>
    </Link>
  )
}

/** The little yellow gift beside "Rewards": wiggles and glows every few seconds so it catches the eye. */
function GiftBadge({ size = 'sm' }: { size?: 'sm' | 'lg' }) {
  const box = size === 'lg' ? 'h-8 w-8' : 'h-6 w-6'
  return (
    <span aria-hidden className={`gift-badge relative grid ${box} shrink-0 place-items-center rounded-full bg-[#F9C93A] text-[#10291F]`}>
      <Gift className={size === 'lg' ? 'h-4 w-4' : 'h-3.5 w-3.5'} strokeWidth={2.4} />
      <span className="gift-spark absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-brand-600 ring-2 ring-white" />
    </span>
  )
}

export default function Layout() {
  const { user, profile } = useSession()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const loc = useLocation()
  const nav = useNavigate()
  useEffect(() => { setOpen(false); if (!loc.hash) window.scrollTo(0, 0) }, [loc.pathname]) // eslint-disable-line react-hooks/exhaustive-deps
  // links like /field-work#brief open the page at that section (also when already on the page)
  useEffect(() => {
    if (!loc.hash) return
    const id = decodeURIComponent(loc.hash.slice(1))
    let tries = 0
    const go = () => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth' }); else if (tries++ < 20) setTimeout(go, 100) }
    const t = setTimeout(go, 60)
    return () => clearTimeout(t)
  }, [loc.key]) // eslint-disable-line react-hooks/exhaustive-deps
  // page title and search settings for each page (Admin › SEO overrides load once in the background)
  const [seoReady, setSeoReady] = useState(0)
  useEffect(() => { seo.pages().then((r) => { setSeoRows(r); setSeoReady(1) }).catch(() => {}) }, [])
  useEffect(() => { headForPath(loc.pathname) }, [loc.pathname, seoReady])
  // someone who opened an admin invite, then signed up and confirmed their email, lands back on the invite
  useEffect(() => {
    if (!user || !profile || profile.role === 'admin' || loc.pathname === '/admin-invite') return
    const t = pendingInvite()
    if (t) { forgetInvite(); nav(`/admin-invite?token=${encodeURIComponent(t)}`, { replace: true }) }
  }, [user, profile, loc.pathname, nav])
  const [hidden, setHidden] = useState(false)
  const { scrollY } = useScroll()
  // hide the header while reading down the page, bring it back as soon as you scroll up
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setScrolled(y > 8)
    if (y < 160 || y < prev - 4) setHidden(false)
    else if (y > prev + 6) setHidden(true)
  })
  useEffect(() => setScrolled(window.scrollY > 8), [])
  const hide = hidden && !open
  // the main website menu is the same for everyone; account pages live in the avatar menu.
  // Case studies only appears once one is published.
  const [hasCases, setHasCases] = useState(false)
  useEffect(() => { listCaseStudies().then((r) => setHasCases(r.length > 0)).catch(() => {}) }, [])
  const groups: NavGroup[] = [
    { label: 'Solutions', mobile: 'For founders & businesses', items: [
      { to: '/validate', label: 'Idea validation', desc: 'Test it before you build it', icon: Lightbulb },
      { to: '/research', label: 'Research', desc: 'Interviews, tests and surveys', icon: Microscope },
      { to: '/business', label: 'Field work', desc: 'Sign-ups, surveys and shop visits', icon: Briefcase },
    ] },
    { label: 'Earn', mobile: 'Earn with Gigotter', items: [
      { to: '/gigs', label: 'Find work', desc: 'Paid gigs, paid to MoMo', icon: Search },
      { to: '/community', label: 'Our community', desc: 'Who can join', icon: Users },
    ] },
    { to: '/rewards', label: 'Rewards', gift: true },
    ...(hasCases ? [{ to: '/case-studies', label: 'Case studies' }] : []),
  ]
  const isAdmin = profile?.role === 'admin'
  const account = [
    { to: '/me', label: 'Dashboard', icon: LayoutDashboard },
    ...(isAdmin ? [{ to: '/admin', label: 'Admin', icon: ShieldCheck }] : [{ to: '/verify', label: 'Verification', icon: BadgeCheck }]),
  ]
  const out = async () => { await auth.signOut(); nav('/') }
  const initials = (profile?.full_name || profile?.email || '?').split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase()

  const gxPage = isRedesigned(loc.pathname)
  const root = useRef<HTMLDivElement>(null)
  useGxMotion(root, loc.pathname)

  return (
    <div ref={root} className={gxPage ? 'gx gx-root' : 'flex min-h-screen flex-col'}>
      {DEMO && (
        <div className="bg-brand-900 px-4 py-2 text-center text-xs text-white/70">
          Preview mode · data stays in this browser · admin: <span className="font-medium text-white">admin@gigotter.com / gigotteradmin</span>
          <button onClick={resetDemo} className="ml-2 underline underline-offset-2 hover:text-white">Reset</button>
        </div>
      )}
      <ScrollProgress />
      <DailyPoint />
      <div className={gxPage ? '' : 'gx gx-bare'} style={{ position: 'relative', zIndex: 20 }}>
        <Header flow={!gxPage} hasCases={hasCases} user={!!user} isAdmin={isAdmin} initials={initials} name={profile?.full_name || profile?.email || 'Account'} email={profile?.email ?? ''}
          account={account.map(({ to, label }) => ({ to, label }))} onLogout={out} />
      </div>
      <main className="flex-1"><Outlet /></main>
      <div className={gxPage ? '' : 'gx gx-bare'}><Footer hasCases={hasCases} /></div>
    </div>
  )
}

/** Public pages that use the redesign. Everything else (Rewards, dashboard, verification, admin) keeps its look. */
const GX_EXACT = ['/', '/earn', '/validate', '/field-work', '/pricing', '/research', '/gigs', '/community', '/case-studies', '/signup', '/login', '/privacy', '/terms']
const GX_PREFIX = ['/research/', '/gigs/', '/case-studies/']
export const isRedesigned = (path: string) => GX_EXACT.includes(path) || GX_PREFIX.some((p) => path.startsWith(p))

function AccountMenu({ initials, name, email, items, onLogout }: {
  initials: string; name: string; email: string; items: { to: string; label: string; icon: ComponentType<{ className?: string }> }[]; onLogout: () => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const loc = useLocation()
  useEffect(() => setOpen(false), [loc.pathname])
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent) => { if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', close); document.addEventListener('keydown', close)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close) }
  }, [open])
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} aria-haspopup="menu" aria-expanded={open} aria-label="Account menu" className="flex items-center gap-1.5 rounded-full p-1 pr-2 outline-none hover:bg-sand focus-visible:ring-2 focus-visible:ring-brand-500">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">{initials}</span>
        <ChevronDown className={`h-4 w-4 text-ink-muted transition ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div role="menu" initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.98 }} transition={{ duration: 0.15 }}
            className="absolute right-0 top-12 z-50 w-64 origin-top-right overflow-hidden rounded-2xl border border-line bg-white p-1.5 shadow-lift">
            <div className="px-3 py-2.5"><div className="truncate text-sm font-medium">{name}</div><div className="truncate text-xs text-ink-muted">{email}</div></div>
            <div className="my-1 h-px bg-line" />
            {items.map((it) => (
              <Link key={it.to} to={it.to} role="menuitem" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-paper"><it.icon className="h-4 w-4 text-ink-muted" />{it.label}</Link>
            ))}
            <div className="my-1 h-px bg-line" />
            <button role="menuitem" onClick={onLogout} aria-label="Log out" className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-ink-soft hover:bg-paper hover:text-ink"><LogOut className="h-4 w-4" />Log out</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

type NavItem = { to: string; label: string; desc: string; icon: ComponentType<{ className?: string }>; gift?: boolean }
type NavGroup = { label: string; mobile: string; items: NavItem[] } | { to: string; label: string; gift?: boolean }

/** A top-menu item that opens a small panel of links (click, hover or keyboard; Escape closes). */
function NavMenu({ group }: { group: { label: string; items: NavItem[] } }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const loc = useLocation()
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const active = group.items.some((it) => loc.pathname === it.to || loc.pathname.startsWith(`${it.to}/`))
  useEffect(() => setOpen(false), [loc.pathname])
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent) { if (e.key === 'Escape') { setOpen(false); ref.current?.querySelector('button')?.focus() } return }
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close); document.addEventListener('keydown', close)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close) }
  }, [open])
  const enter = () => { clearTimeout(timer.current); setOpen(true) }
  const leave = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(false), 150) }
  return (
    <div ref={ref} className="relative" onMouseEnter={enter} onMouseLeave={leave}>
      <button type="button" onClick={(e) => setOpen((o) => (e.detail === 0 ? !o : true))} aria-expanded={open} aria-haspopup="true"
        className={`relative isolate inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm transition ${active ? 'font-medium text-ink' : 'text-ink-muted hover:text-ink'}`}>
        {active && <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-brand-50" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
        {group.label}<ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.18 }}
            className="absolute left-1/2 top-full z-50 w-[320px] -translate-x-1/2 pt-2">
            <div className="rounded-2xl border border-line bg-white p-2 shadow-[0_20px_40px_-24px_rgba(16,41,31,.4)]">
              {group.items.map((it) => (
                <Link key={it.to} to={it.to} className="flex items-start gap-3 rounded-xl p-3 transition hover:bg-paper focus-visible:bg-paper">
                  {it.gift ? <GiftBadge size="lg" /> : <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700"><it.icon className="h-4 w-4" /></span>}
                  <span className="min-w-0"><span className="block text-sm font-medium text-ink">{it.label}</span><span className="mt-0.5 block text-xs leading-snug text-ink-muted">{it.desc}</span></span>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
