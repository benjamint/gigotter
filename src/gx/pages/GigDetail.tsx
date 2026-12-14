import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { PageLoader, Spinner, useToast } from '../../components/ui'
import { claimListing, getListing, listListings, listingFiles, logScan, myApplications, myClaims, withdrawApplication } from '../../lib/api'
import ShareGig from '../../components/ShareGig'
import ApplyForm from '../../components/ApplyForm'
import { accountOf, audienceAllows, audienceOf, eligibilityText, isApply } from '../../lib/audience'
import { AUDIENCES } from '../../lib/types'
import { dayLabel, formatDay, sessionsOf, timeRange } from '../../lib/sessions'
import { GigFileList } from '../../components/GigFiles'
import { coverFor, isOpen, maxEarn, money, payLine, spotsLeft, timeLeft, plural, isPoints } from '../../lib/format'
import { useAsync, useSession } from '../../lib/session'
import { CATEGORIES, GIG_TYPES } from '../../lib/types'
import { GIG_COVERS } from '../../lib/images'
import { photoRuleOf, schemaOf } from '../../lib/forms'
import { setHead } from '../../lib/head'
import { Arrow, GigTile } from '../kit'

/** One gig, in the redesign's layout. The joining, applying and sharing logic is the same as before. */
export default function GigDetail() {
  const { id } = useParams()
  const { user, profile } = useSession()
  const nav = useNavigate()
  const toast = useToast()
  const { data: l, loading, reload } = useAsync(() => getListing(id!), [id])
  const claims = useAsync(() => (user ? myClaims() : Promise.resolve([])), [user?.id])
  const files = useAsync(() => listingFiles(id!), [id, user?.id])
  const apps = useAsync(() => (user ? myApplications() : Promise.resolve([])), [user?.id])
  const [applying, setApplying] = useState(false)
  const [sharing, setSharing] = useState(false)
  // arrived through a shared link (gigotter.com/g/<id>?s=li): count the visit like a QR scan, credit a later sign-up to it,
  // then tidy the address bar. Counted only if a QR code named share-<channel> exists in Admin → QR codes.
  const [params, setParams] = useSearchParams()
  useEffect(() => {
    const s = params.get('s')
    if (!s) return
    if (['wa', 'x', 'li', 'fb', 'link'].includes(s)) void logScan(`share-${s}`)
    params.delete('s'); setParams(params, { replace: true })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!l) return
    const d = (l.description ?? '').replace(/\s+/g, ' ').trim()
    setHead({ title: `${l.title} | Gigotter`, description: d.length > 158 ? `${d.slice(0, 155)}…` : d || undefined, path: `/gigs/${l.id}`, noindex: l.status !== 'live' })
  }, [l?.id, l?.title, l?.status]) // eslint-disable-line react-hooks/exhaustive-deps
  const joined = !!claims.data?.some((c) => c.listing_id === id && c.status !== 'withdrawn' && c.status !== 'removed')
  const [busy, setBusy] = useState(false)
  const more = useAsync(() => listListings(), [])
  if (loading) return <PageLoader />
  if (!l) return (
    <section className="phc"><div className="wrap"><div className="eb">Find work</div><h1>Gig not found</h1><p className="lede">This gig may have closed or moved.</p><div className="acts"><Link to="/gigs" className="xb solid">Back to gigs<Arrow /></Link></div></div></section>
  )

  const t = timeLeft(l.expires_at)
  const mine = claims.data?.find((c) => c.listing_id === l.id && c.status === 'active')
  const open = isOpen(l)

  const apply = isApply(l)
  const aud = audienceOf(l)
  const fits = !profile || audienceAllows(aud, accountOf(profile))
  const myApp = apps.data?.find((a) => a.listing_id === l.id && a.status !== 'withdrawn')
  const looking = apply ? eligibilityText(l.eligibility) : ''

  const join = async () => {
    if (!user) return nav(`/signup?next=/gigs/${l.id}${aud === 'general' ? '&type=general' : ''}`)
    if (profile?.kyc_status !== 'verified') return nav('/verify')
    if (apply) return setApplying(true)
    setBusy(true)
    try {
      const c = await claimListing(l.id)
      toast('You’ve joined this gig')
      nav(`/me/gig/${c.id}`)
    } catch (e: any) { toast(e.message, 'err'); reload() } finally { setBusy(false) }
  }

  let cta: { label: string; disabled?: boolean; hint?: string }
  if (mine) cta = { label: 'Submit your work' }
  else if (!open) cta = { label: t.expired ? 'This gig has closed' : spotsLeft(l) === 0 ? 'All spots taken' : 'Not open', disabled: true }
  else if (!user) cta = { label: 'Sign up to apply', hint: 'Free. Takes about two minutes.' }
  else if (profile?.kyc_status === 'pending') cta = { label: 'Verification in review', disabled: true, hint: 'You can join as soon as you’re approved.' }
  else if (!fits) cta = { label: AUDIENCES[aud].label, disabled: true, hint: aud === 'students' ? 'This gig is for students. Keep an eye out for gigs open to everyone.' : 'This gig is for people who aren’t students right now.' }
  else if (profile?.kyc_status !== 'verified') cta = { label: apply ? 'Get verified to apply' : 'Get verified to join', hint: 'A quick ID and selfie check first.' }
  else if (apply && myApp) cta = myApp.status === 'declined'
    ? { label: 'Not selected this time', disabled: true, hint: 'Thank you for applying. Keep an eye out for new gigs.' }
    : { label: myApp.status === 'shortlisted' ? 'You’re on the shortlist' : 'Application sent', disabled: true, hint: 'We’ll email you when a decision is made.' }
  else if (apply) cta = { label: 'Apply for this gig', hint: 'You’ll answer a few questions. Selected people are paid after taking part.' }
  else cta = { label: 'Join this gig' }

  const left = spotsLeft(l)
  const pct = l.slots ? Math.round((100 * left) / l.slots) : 0
  const others = (more.data ?? []).filter((x) => x.id !== l.id && isOpen(x)).slice(0, 3)
  const muted = { color: 'var(--mute)' }
  return (
    <div>
      <section className="ph" style={{ paddingBottom: 0 }}><div className="wrap" style={{ gridTemplateColumns: 'minmax(0,1fr)' }}><div><Link className="lnk" to="/gigs">← All gigs</Link></div></div></section>
      <section className="sec" style={{ paddingTop: '28px' }}><div className="wrap gd">
        <article>
          <div className="tags" style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <span className="tag" style={{ background: 'var(--green)', color: '#F3F5EE' }}>{GIG_TYPES[l.type].label}</span>
            {l.category && CATEGORIES[l.category] && <span className="tag">{CATEGORIES[l.category].label}</span>}
            {l.client_name && <span className="tag" style={{ background: '#fff' }}>for {l.client_name}</span>}
            {l.status !== 'live' && <span className="tag" style={{ background: 'var(--ink)', color: '#fff', textTransform: 'capitalize' }}>{l.status}</span>}
          </div>
          <h1 style={{ fontSize: 'clamp(34px,4.4vw,60px)', lineHeight: 1.02, letterSpacing: '-.04em', marginTop: '18px' }}>{l.title}</h1>
          <p className="lede" style={{ color: 'var(--mute)', fontSize: '18px', marginTop: '16px' }}>{l.summary}</p>
          <figure style={{ margin: '28px 0 0', borderRadius: '24px', overflow: 'hidden', aspectRatio: '16/9', background: 'var(--mint)' }}><Cover src={coverFor(l)} fallback={GIG_COVERS[l.type]} /></figure>
          <div className="facts">
            <div><small>{isPoints(l) ? 'Reward' : 'Pay'}</small><b>{payLine(l)}</b></div>
            <div><small>Spots left</small><b>{left} of {l.slots}</b></div>
            <div><small>Location</small><b>{l.is_remote ? 'Remote' : l.location ?? '—'}</b></div>
            <div><small>Closes</small><b>{new Date(l.expires_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} · {t.label}</b></div>
          </div>
          {l.description && <><h3>About the work</h3>{l.description.split(/\n{2,}/).map((para, i) => <p key={i} style={{ whiteSpace: 'pre-line' }}>{para}</p>)}</>}
          {l.requirements.length > 0 && <><h3>Requirements</h3><ul className="ticks">{l.requirements.map((r, i) => <li key={i}>{r}</li>)}</ul></>}
          {sessionsOf(l).length > 0 && (
            <>
              <h3>Schedule</h3>
              <p>Check in on each day with {l.photo_rule !== 'none' ? 'a photo and ' : ''}a short report. Each day’s check-in opens only on that date, and you’re paid for every approved day.</p>
              <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '8px', maxWidth: '640px' }}>
                {sessionsOf(l).map((sd, i) => (
                  <li key={i} className="person" style={{ gridTemplateColumns: 'auto minmax(0,1fr)' }}><i>{i + 1}</i><span><b style={{ fontWeight: 500 }}>{dayLabel(sd, i)}</b><small>{formatDay(sd.date, { weekday: 'long', day: 'numeric', month: 'long' })}{timeRange(sd) ? ` · ${timeRange(sd)}` : ''}</small></span></li>
                ))}
              </ol>
            </>
          )}
          <h3>What you’ll submit</h3>
          <p>For each {l.unit_label} you complete:</p>
          <div className="pill">
            {schemaOf(l).map((f) => <span key={f.key}>{f.label}</span>)}
            {photoRuleOf(l) !== 'none' && <span>{photoRuleOf(l) === 'optional' ? 'Photo (optional)' : 'Photo'}</span>}
          </div>
          {(files.data?.length ?? 0) > 0 && (
            <div style={{ marginTop: '30px' }}><GigFileList files={files.data!} title="Resources" note={joined ? undefined : 'More material may be shared once you join.'} /></div>
          )}
        </article>
        <aside className="apply">
          <small style={muted}>You can earn up to</small>
          <div className="big"><strong>{money(maxEarn(l), l.currency)}</strong></div>
          <small style={muted}>{payLine(l)}{l.units_per_student ? ` · up to ${l.units_per_student} ${plural(l.unit_label, l.units_per_student)}` : ''}</small>
          {isPoints(l) && <p style={{ fontSize: '14px', background: '#FFF4D2', borderRadius: '14px', padding: '10px 14px' }}>Earn <b>Gigotter points</b>, added when your work is approved. Spend them in <Link to="/rewards" className="lnk">Rewards</Link> on airtime and more.</p>}
          <span className="tag">{AUDIENCES[aud].short}</span>
          {apply && <p style={{ fontSize: '14px' }}>Apply · selected by Gigotter{looking && <><br />Looking for: {looking}</>}</p>}
          <div className="meter" aria-label={`${pct}% of spots left`}><i style={{ width: `${pct}%` }} /></div>
          <small style={muted}>{left} of {l.slots} spots left</small>
          {mine
            ? <Link to={`/me/gig/${mine.id}`} className="xb solid">{cta.label}<Arrow /></Link>
            : <button type="button" onClick={join} disabled={cta.disabled || busy} className="xb solid" style={cta.disabled ? { opacity: 0.55 } : undefined}>{busy ? <Spinner /> : cta.label}</button>}
          {cta.hint && <small style={{ ...muted, textAlign: 'center' }}>{cta.hint}</small>}
          {apply && myApp && ['applied', 'shortlisted'].includes(myApp.status) && (
            <button type="button" onClick={async () => { if (!confirm('Withdraw your application?')) return; try { await withdrawApplication(myApp.id); toast('Application withdrawn'); apps.reload() } catch (e: any) { toast(e.message, 'err') } }}
              style={{ border: 0, background: 'none', cursor: 'pointer', fontSize: '13px', color: 'var(--mute)', textDecoration: 'underline', textUnderlineOffset: '3px' }}>Withdraw my application</button>
          )}
          {profile?.kyc_status === 'rejected' && (
            <p style={{ fontSize: '14px', background: '#FDECEA', color: '#8a2a17', borderRadius: '14px', padding: '10px 14px' }}>Your verification needs attention. <Link to="/verify" className="lnk" style={{ color: 'inherit' }}>Update it</Link></p>
          )}
          <button type="button" onClick={() => setSharing(true)} className="xb ghost">Share this gig</button>
          <p style={{ fontSize: '13px', color: 'var(--mute)', borderTop: '1px solid var(--line)', paddingTop: '12px' }}>{apply ? 'Applying doesn’t promise a place. If you’re picked and can’t make it, tell us so someone else can go.' : 'Joining saves you a spot. If you can’t finish, give up your spot from your dashboard.'}</p>
        </aside>
      </div></section>
      {others.length > 0 && (
        <section className="sec tight"><div className="wrap"><div className="head" style={{ marginBottom: '24px' }}><div><div className="eb">More gigs</div></div></div><div className="gigs">{others.map((x) => <GigTile key={x.id} l={x} />)}</div></div></section>
      )}
      <ShareGig listing={l} open={sharing} onClose={() => setSharing(false)} />
      <ApplyForm listing={l} open={applying} onClose={() => setApplying(false)} onApplied={() => apps.reload()} />
    </div>
  )
}

function Cover({ src, fallback }: { src: string; fallback: string }) {
  const [s, setS] = useState(src)
  return <img src={s} alt="Cover image for this gig" onError={() => setS(fallback)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
}
