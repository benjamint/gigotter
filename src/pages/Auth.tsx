import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Spinner, useToast } from '../components/ui'
import Captcha, { CAPTCHA_ON } from '../components/Captcha'
import { DEMO, auth } from '../lib/api'
import { scrollToEl } from '../lib/scroll'
import { cooldownLeft, friendlyError, loginBackoff, passwordProblem, safeNext, startCooldown } from '../lib/security'
import { useSession } from '../lib/session'

export default function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const [sp] = useSearchParams()
  const next = safeNext(sp.get('next'), '')
  const nextQs = next ? `?next=${encodeURIComponent(next)}` : ''
  const nav = useNavigate()
  const toast = useToast()
  const { user, profile, refresh } = useSession()
  const [f, setF] = useState({ name: '', email: (sp.get('email') ?? '').slice(0, 254), password: '' })
  // student-first, but anyone can join: /signup?type=general preselects "I'm not a student"
  const [acct, setAcct] = useState<'student' | 'general'>(() => (new URLSearchParams(location.search).get('type') === 'general' ? 'general' : 'student'))
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [check, setCheck] = useState(false)
  const [forgot, setForgot] = useState(false)
  const [captcha, setCaptcha] = useState<string | null>(null)
  const [captchaKey, setCaptchaKey] = useState(0)
  const [, tick] = useState(0)
  const signup = mode === 'signup'
  const email = f.email.trim().toLowerCase()

  // after a long form is replaced by a short message, don't leave mobile users staring at the footer
  useEffect(() => { if (check || forgot) scrollToEl(null) }, [check, forgot])
  // re-render every second while any cooldown is running so the countdown updates
  useEffect(() => { const t = setInterval(() => tick((x) => x + 1), 1000); return () => clearInterval(t) }, [])
  useEffect(() => {
    if (!user || !profile) return
    if (next.startsWith('/admin-invite')) nav(next)   // finishing an admin invite comes before anything else
    else if (profile.role === 'admin') nav('/admin')
    else if (profile.kyc_status === 'unverified') nav('/verify')
    else nav(next || '/me')
  }, [user, profile, nav, next])

  const needCaptcha = () => { if (CAPTCHA_ON && !captcha) { toast('Please complete the “I’m human” check', 'err'); return true } return false }
  const freshCaptcha = () => { setCaptcha(null); setCaptchaKey((k) => k + 1) }
  const loginWait = cooldownLeft('login-wait:' + email)
  const resetWait = cooldownLeft('reset:' + email)
  const resendWait = cooldownLeft('resend:' + email)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    if (signup) { const p = passwordProblem(f.password); if (p) return toast(p, 'err') }
    if (!signup && loginWait) return toast(`Too many attempts — try again in ${loginWait}s`, 'err')
    if (needCaptcha()) return
    setBusy(true)
    try {
      if (signup) await auth.signUp(f.email, f.password, f.name, captcha ?? undefined, acct)
      else { await auth.signIn(f.email, f.password, captcha ?? undefined); loginBackoff(email, false) }
      await refresh()
    } catch (err: any) {
      if (err.message === 'CHECK_EMAIL') { setCheck(true); startCooldown('resend:' + email, 60) }
      else {
        if (!signup && /invalid login/i.test(err.message)) {
          const wait = loginBackoff(email, true)
          toast(wait ? `Wrong email or password. Wait ${wait}s before trying again.` : 'Wrong email or password.', 'err')
        } else toast(friendlyError(err.message), 'err')
      }
    } finally { setBusy(false); freshCaptcha() }
  }

  const sendReset = async (e: FormEvent) => {
    e.preventDefault()
    if (busy || resetWait) return
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return toast('Enter the email you signed up with', 'err')
    if (needCaptcha()) return
    setBusy(true)
    try {
      await auth.resetPassword(email, captcha ?? undefined)
      startCooldown('reset:' + email, 60)
      toast('If that email has an account, a reset link is on its way')
    } catch (err: any) {
      const msg = friendlyError(err.message)
      if (msg.startsWith('Too many')) startCooldown('reset:' + email, 60)
      toast(msg, 'err')
    } finally { setBusy(false); freshCaptcha() }
  }

  const resend = async () => {
    if (busy || resendWait) return
    if (needCaptcha()) return
    setBusy(true)
    try { await auth.resendSignup(email, captcha ?? undefined); startCooldown('resend:' + email, 60); toast('Sent — check your inbox and spam folder') }
    catch (err: any) { startCooldown('resend:' + email, 60); toast(friendlyError(err.message), 'err') }
    finally { setBusy(false); freshCaptcha() }
  }

  if (check) return (
    <Shell signup={signup}>
      <h1>Check your inbox</h1>
      <p className="lede">We sent a link to <b>{f.email}</b>. Tap it to confirm your email. It can take a minute, so check spam too.</p>
      <div style={{ display: 'grid', gap: '14px' }}>
        <Captcha onToken={setCaptcha} resetKey={captchaKey} />
        <button type="button" onClick={resend} disabled={busy || resendWait > 0} className="xb ghost">
          {busy ? <Spinner /> : resendWait ? `Resend email in ${resendWait}s` : 'Resend email'}
        </button>
      </div>
    </Shell>
  )

  if (forgot) return (
    <Shell signup={false}>
      <h1>Reset your password</h1>
      <p className="lede">Enter your email and we’ll send you a link to choose a new password.</p>
      <form onSubmit={sendReset}>
        <label>Email<input type="email" required maxLength={200} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" placeholder="you@email.com" /></label>
        <Captcha onToken={setCaptcha} resetKey={captchaKey} />
        <button className="xb solid" type="submit" disabled={busy || resetWait > 0}>
          {busy ? <Spinner /> : resetWait ? `Link sent — resend in ${resetWait}s` : 'Send reset link'}
        </button>
      </form>
      <p className="alt"><button type="button" onClick={() => setForgot(false)} style={{ border: 0, background: 'none', cursor: 'pointer', font: 'inherit', color: 'var(--green)', textDecoration: 'underline', textUnderlineOffset: '3px' }}>Back to log in</button></p>
    </Shell>
  )

  return (
    <Shell signup={signup}>
      <h1>{signup ? 'Create your account' : 'Welcome back'}</h1>
      <p className="lede">{signup ? 'Free to join. Next, we’ll check your ID.' : 'Log in to see your gigs and earnings.'}</p>
      {signup && (
        <div className="seg" role="radiogroup" aria-label="Account type">
          {([['student', 'I\'m a student'], ['general', 'I\'m not a student']] as const).map(([k, l]) => (
            <button type="button" role="radio" aria-checked={acct === k} key={k} onClick={() => setAcct(k)}>{l}</button>
          ))}
        </div>
      )}
      {signup && acct === 'general' && <p className="small" style={{ margin: '4px 0 12px' }}>You can join gigs that are open to everyone or to non-students. You’ll verify with your Ghana Card and a selfie.</p>}
      <form onSubmit={submit}>
        {signup && <label>Full name (as on your ID)<input required maxLength={120} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Abena Owusu" autoComplete="name" /></label>}
        <label>Email<input type="email" required maxLength={200} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder={signup && acct === 'student' ? 'you@st.ug.edu.gh' : 'you@email.com'} autoComplete="email" /></label>
        <label>Password<span className="pw"><input type={show ? 'text' : 'password'} required minLength={8} maxLength={72} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} placeholder={signup ? '8+ characters, letters and numbers' : 'Your password'} autoComplete={signup ? 'new-password' : 'current-password'} /><button type="button" className="eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? 'Hide' : 'Show'}</button></span></label>
        <Captcha onToken={setCaptcha} resetKey={captchaKey} />
        <button className="xb solid" type="submit" disabled={busy || (!signup && loginWait > 0)}>
          {busy ? <Spinner /> : !signup && loginWait ? `Try again in ${loginWait}s` : signup ? 'Create account' : 'Log in'}
        </button>
        {signup && <p className="small">By signing up you agree to our <Link to="/terms">Terms</Link> and <Link to="/privacy">Privacy Policy</Link>, including verifying your identity.</p>}
        {!signup && !DEMO && <p className="small"><a href="#forgot" onClick={(e) => { e.preventDefault(); setForgot(true); freshCaptcha() }}>Forgot password?</a></p>}
      </form>
      <p className="alt">
        {signup ? <>Already have an account? <Link to={`/login${nextQs}`}>Log in</Link></>
          : <>New here? <Link to={`/signup${nextQs}`}>Start earning</Link></>}
      </p>
    </Shell>
  )
}

/** The redesign's sign-up / log-in layout: form on the left, a photo on the right (hidden on phones). */
function Shell({ signup, children }: { signup: boolean; children: React.ReactNode }) {
  return (
    <section className="auth">
      <div className="fm"><div>{children}</div></div>
      <aside>
        {signup
          ? <img src="/images/photos/team-review.jpg" alt="Three young people reviewing printouts at a table" />
          : <img src="/images/methods/discovery-research.jpg" alt="Colleagues talking in a hallway" />}
        <div><h2>Real work. Real businesses.</h2><p>Paid to your mobile money. Checked people across Ghana.</p></div>
      </aside>
    </section>
  )
}
