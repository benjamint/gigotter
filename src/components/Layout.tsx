import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { ScrollProgress } from './motion'
import { BadgeCheck, Briefcase, ChevronDown, Gift, LayoutDashboard, Lightbulb, LogOut, Menu, Microscope, Search, ShieldCheck, Users, X } from 'lucide-react'
import { useEffect, useRef, useState, type ComponentType } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { DEMO, auth, listCaseStudies, resetDemo, seo } from '../lib/api'
import { headForPath, setSeoRows } from '../lib/head'
import { useSession } from '../lib/session'
import DailyPoint from './DailyPoint'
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
  useEffect(() => { setOpen(false); window.scrollTo(0, 0) }, [loc.pathname])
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
      { to: '/validate', label: 'Idea validation', desc: 'Test your idea with the right people before you build', icon: Lightbulb },
      { to: '/research', label: 'Research', desc: 'Interviews, usability tests, surveys, pricing and more', icon: Microscope },
      { to: '/business', label: 'Field work', desc: 'Customer sign-ups, surveys and store checks across Ghana', icon: Briefcase },
    ] },
    { label: 'Earn', mobile: 'Earn with Gigotter', items: [
      { to: '/gigs', label: 'Find work', desc: 'Paid gigs and studies, paid to MoMo', icon: Search },
      { to: '/community', label: 'Our community', desc: 'Who’s on Gigotter, and who can join', icon: Users },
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

  return (
    <div className="flex min-h-screen flex-col">
      {DEMO && (
        <div className="bg-brand-900 px-4 py-2 text-center text-xs text-white/70">
          Preview mode · data stays in this browser · admin: <span className="font-medium text-white">admin@gigotter.com / gigotteradmin</span>
          <button onClick={resetDemo} className="ml-2 underline underline-offset-2 hover:text-white">Reset</button>
        </div>
      )}
      <ScrollProgress />
      <DailyPoint />
      {/* floating frosted pill header; hides while reading down, returns on scroll up */}
      <header className={`sticky top-0 z-40 pt-3 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${hide ? '-translate-y-[120%]' : 'translate-y-0'}`}>
        <div className="container-x">
        <div className={`flex h-16 items-center justify-between rounded-full border pl-4 pr-2.5 backdrop-blur-xl backdrop-saturate-150 transition-[background-color,box-shadow,border-color] duration-500 ${scrolled || open ? 'border-line bg-white/85 shadow-[0_10px_30px_-20px_rgba(16,41,31,.35)]' : 'border-ink/[.07] bg-white/70'}`}>
          <Logo />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {groups.map((g) => ('items' in g
              ? <NavMenu key={g.label} group={g} />
              : (
                <NavLink key={g.to} to={g.to} className={({ isActive }) => `relative isolate rounded-full px-4 py-2 text-sm transition ${isActive ? 'font-medium text-ink' : 'text-ink-muted hover:text-ink'}`}>
                  {({ isActive }) => (<>{isActive && <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-brand-50" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}<span className="inline-flex items-center gap-1.5">{g.gift && <GiftBadge />}{g.label}</span></>)}
                </NavLink>
              )))}
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            {user ? (
              <>
                <Link to={isAdmin ? '/admin' : '/me'} className="btn-primary btn-sm">{isAdmin ? 'Admin' : 'Dashboard'}</Link>
                <AccountMenu initials={initials} name={profile?.full_name || profile?.email || 'Account'} email={profile?.email ?? ''} items={account} onLogout={out} />
              </>
            ) : (
              <>
                <Link to="/login" className="btn-ghost btn-sm">Log in</Link>
                <Link to="/business#brief" className="btn-primary btn-sm">Start a project</Link>
              </>
            )}
          </div>
          <button className="grid h-11 w-11 place-items-center rounded-full border border-ink/10 md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="container-x overflow-hidden md:hidden">
              <div className="mt-2 flex flex-col rounded-3xl border border-line bg-white px-5 py-3 shadow-[0_20px_40px_-28px_rgba(16,41,31,.4)]">
                {groups.map((g, i) => (
                  <motion.div key={g.label} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.05, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
                    {'items' in g ? (
                      <div className="border-b border-line py-3">
                        <div className="pb-1 pt-2 text-xs font-medium uppercase tracking-wider text-ink-muted">{g.mobile}</div>
                        {g.items.map((it) => <NavLink key={it.to} to={it.to} className="flex items-center gap-2.5 py-2.5 text-lg font-medium">{it.gift ? <GiftBadge size="lg" /> : <it.icon className="h-5 w-5 text-ink-muted" />}{it.label}</NavLink>)}
                      </div>
                    ) : <NavLink to={g.to} className="flex items-center gap-2.5 border-b border-line py-4 text-lg font-medium">{g.gift && <GiftBadge size="lg" />}{g.label}</NavLink>}
                  </motion.div>
                ))}
                {user && <div className="pt-4 text-xs font-medium uppercase tracking-wider text-ink-muted">Your account</div>}
                {user && account.map((l) => <NavLink key={l.to} to={l.to} className="flex items-center gap-3 border-b border-line py-4 text-lg font-medium"><l.icon className="h-5 w-5 text-ink-muted" />{l.label}</NavLink>)}
                {user
                  ? <button onClick={out} className="btn-ghost mt-4" aria-label="Log out">Log out</button>
                  : <div className="mt-4 grid grid-cols-2 gap-2"><Link to="/login" className="btn-ghost">Log in</Link><Link to="/business#brief" className="btn-primary">Start a project</Link></div>}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
      <main className="flex-1"><Outlet /></main>
      <footer className="mt-28 border-t border-line bg-white">
        <div className="container-x grid gap-10 py-16 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-muted">Real people across Ghana to test your ideas and get work done on the ground.</p>
          </div>
          <div className="text-sm">
            <div className="mb-4 text-ink-muted">Solutions</div>
            <div className="space-y-3">
              <Link to="/validate" className="link-u block w-fit">Idea validation</Link>
              <Link to="/research" className="link-u block w-fit">Research</Link>
              <Link to="/business" className="link-u block w-fit">Field work</Link>
              {hasCases && <Link to="/case-studies" className="link-u block w-fit">Case studies</Link>}
              <Link to="/business#pricing" className="link-u block w-fit">Pricing</Link>
              <Link to="/business#brief" className="link-u block w-fit">Start a project</Link>
            </div>
          </div>
          <div className="text-sm">
            <div className="mb-4 text-ink-muted">Earn</div>
            <div className="space-y-3">
              <Link to="/gigs" className="link-u block w-fit">Find work</Link>
              <Link to="/community" className="link-u block w-fit">Our community</Link>
              <Link to="/signup" className="link-u block w-fit">Get verified</Link>
              <Link to="/rewards" className="link-u block w-fit">Rewards</Link>
            </div>
          </div>
        </div>
        <div className="container-x flex flex-col gap-2 border-t border-line py-6 text-xs text-ink-muted sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} Gigotter. Accra, Ghana.</span>
          <span className="flex gap-5"><Link to="/privacy" className="link-u hover:text-ink">Privacy</Link><Link to="/terms" className="link-u hover:text-ink">Terms</Link><span className="hidden sm:inline">ID documents are stored privately and used only for verification.</span></span>
        </div>
      </footer>
    </div>
  )
}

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
