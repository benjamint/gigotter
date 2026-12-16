import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Arrow } from './kit'

type Acct = { to: string; label: string }

/** Close any open <details> menus inside `root` when clicking elsewhere, and keep only one open at a time. */
function useDetailsMenus(root: React.RefObject<HTMLElement | null>) {
  const loc = useLocation()
  useEffect(() => { root.current?.querySelectorAll('details').forEach((d) => { d.open = false }) }, [loc.pathname, loc.hash, root])
  useEffect(() => {
    const el = root.current; if (!el) return
    const out = (e: MouseEvent) => { if (!(e.target as Element).closest('.dd,.burger,.acct')) el.querySelectorAll('details').forEach((d) => { d.open = false }) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') el.querySelectorAll('details').forEach((d) => { d.open = false }) }
    const toggle = (e: Event) => { const d = e.target as HTMLDetailsElement; if (d.open) el.querySelectorAll('details').forEach((o) => { if (o !== d) o.open = false }) }
    document.addEventListener('click', out); document.addEventListener('keydown', key); el.addEventListener('toggle', toggle, true)
    return () => { document.removeEventListener('click', out); document.removeEventListener('keydown', key); el.removeEventListener('toggle', toggle, true) }
  }, [root])
}

/** The redesign's header. Signed-in people get their dashboard button and account menu instead of Log in. */
export function Header({ flow, hasCases, user, isAdmin, initials, name, email, account, onLogout }: {
  flow: boolean; hasCases: boolean; user: boolean; isAdmin: boolean; initials: string; name: string; email: string; account: Acct[]; onLogout: () => void
}) {
  const ref = useRef<HTMLElement>(null)
  useDetailsMenus(ref)
  return (
    <header className={`top${flow ? ' flow' : ''}`} ref={ref}>
      <div>
        <Link to="/" className="logo" aria-label="Gigotter home"><img src="/logo-otter.png" alt="" width="30" height="37" />Gigotter</Link>
        <nav className="menu" aria-label="Main">
          <details className="dd"><summary>For businesses</summary><div>
            <Link to="/validate">Idea validation<small>Focus groups, app tests, workshops</small></Link>
            <Link to="/research">Research<small>Interviews, usability, surveys, pricing</small></Link>
            <Link to="/field-work">Field work<small>Sign-ups, surveys, shop visits</small></Link>
            <Link to="/pricing">Pricing<small>Pay per finished job</small></Link>
            {hasCases && <Link to="/case-studies">Case studies<small>Projects we've run</small></Link>}
          </div></details>
          <details className="dd"><summary>Earn with us</summary><div>
            <Link to="/gigs">Find paid work<small>Open gigs, paid to MoMo</small></Link><Link to="/earn">How earning works<small>Gigs, MoMo pay, rewards</small></Link>
            <Link to="/community">Our community<small>Who's on Gigotter</small></Link>
            {!user && <Link to="/signup">Get verified<small>Free, about two minutes</small></Link>}
          </div></details>
          <Link to="/rewards">Rewards</Link>
        </nav>
        {user ? (
          <>
            <Link to={isAdmin ? '/admin' : '/me'} className="xb solid">{isAdmin ? 'Admin' : 'Dashboard'}</Link>
            <details className="acct">
              <summary aria-label="Account menu"><i>{initials}</i></summary>
              <div>
                <p><b>{name}</b><small>{email}</small></p>
                {account.map((a) => <Link key={a.to} to={a.to}>{a.label}</Link>)}
                <button type="button" onClick={onLogout} aria-label="Log out">Log out</button>
              </div>
            </details>
          </>
        ) : (
          <>
            <Link to="/login" className="xb ghost">Log in</Link>
            <Link to="/field-work#brief" className="xb solid">Start a project</Link>
          </>
        )}
        <details className="burger"><summary aria-label="Menu"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M2 5h14M2 13h14" /></svg></summary><nav aria-label="Mobile">
          <b>For businesses</b><Link to="/validate">Idea validation</Link><Link to="/research">Research</Link><Link to="/field-work">Field work</Link><Link to="/pricing">Pricing</Link>{hasCases && <Link to="/case-studies">Case studies</Link>}
          <b>Earn with us</b><Link to="/gigs">Find paid work</Link><Link to="/earn">How earning works</Link><Link to="/community">Our community</Link>{!user && <Link to="/signup">Get verified</Link>}<Link to="/rewards">Rewards</Link>
          {user ? <><b>Your account</b>{account.map((a) => <Link key={a.to} to={a.to}>{a.label}</Link>)}<button type="button" onClick={onLogout}>Log out</button></> : <Link to="/login">Log in</Link>}
        </nav></details>
      </div>
    </header>
  )
}

const EARN_PAGES = ['/', '/earn', '/gigs', '/community', '/rewards']
/** The green footer. Its top row speaks to businesses or earners depending on the page. */
export function Footer({ hasCases }: { hasCases: boolean }) {
  const { pathname } = useLocation()
  const slim = pathname === '/signup' || pathname === '/login'
  const byPage = EARN_PAGES.includes(pathname) || pathname.startsWith('/gigs/') || pathname.startsWith('/me') || pathname === '/verify'
  // on the home page the footer follows the "I need work done / I want to earn" switch
  const [homeMode, setHomeMode] = useState<string | null>(null)
  useEffect(() => { setHomeMode(null) }, [pathname])
  useEffect(() => { const on = (e: Event) => setHomeMode((e as CustomEvent<string>).detail); window.addEventListener('gx-mode', on); return () => window.removeEventListener('gx-mode', on) }, [])
  const earn = (pathname === '/' || pathname === '/earn') && homeMode ? homeMode === 'earn' : byPage
  return (
    <footer className={`end${slim ? ' slim' : ''}`} id="end">
      <div className="wrap">
        <div className="row2 rv">
          {earn ? (
            <><h2>Ready to earn?<br /><em>Join free.</em></h2><div><p>Get checked once, pick a gig and get paid to your MoMo.</p><div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}><Link to="/signup" className="xb solid">Sign up free<Arrow /></Link><Link to="/gigs" className="xb ghost">Browse gigs</Link></div></div></>
          ) : (
            <><h2>Have an idea or a job?<br /><em>Tell us.</em></h2><div><p>We reply within 1 working day with a plan and a price.</p><div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}><Link to="/field-work#brief" className="xb solid">Start a project<Arrow /></Link><Link to="/earn" className="xb ghost">Or start earning</Link></div></div></>
          )}
        </div>
        <div className="foot">
          <div><b style={{ font: "700 22px 'Inter Tight'", letterSpacing: '-.03em', display: 'flex', alignItems: 'center', gap: '10px' }}><img src="/logo-otter.png" alt="" width="34" height="42" />Gigotter</b>Real people across Ghana to test your ideas and get work done on the ground.<br />hello@gigotter.com</div>
          <div><b>For businesses</b><Link to="/validate">Idea validation</Link><Link to="/research">Research</Link><Link to="/field-work">Field work</Link><Link to="/pricing">Pricing</Link><Link to="/field-work#brief">Start a project</Link></div>
          <div><b>Earn with us</b><Link to="/gigs">Find paid work</Link><Link to="/earn">How earning works</Link><Link to="/community">Our community</Link><Link to="/signup">Get verified</Link><Link to="/rewards">Rewards</Link></div>
          <div><b>Company</b>{hasCases && <Link to="/case-studies">Case studies</Link>}<Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/login">Log in</Link></div>
        </div>
        <div className="legal2"><span>© {new Date().getFullYear()} Gigotter. Accra, Ghana.</span><span>ID documents are stored privately and used only for verification.</span></div>
      </div>
    </footer>
  )
}
