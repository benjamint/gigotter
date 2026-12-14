import { useRef } from 'react'
import { useBriefForm, type BriefPreset } from '../components/BriefForm'
import { Spinner } from '../components/ui'
import { fileSize } from '../lib/security'
import { GIG_TYPES, type GigType } from '../lib/types'
import { Arrow } from './kit'

/**
 * The redesign's "Get started" section with the brief form (design: `.briefsec` / `form.f`).
 * Same fields and sending logic as the classic form; only the look follows the design.
 */
export default function BriefSection({ title, text, ticks, tight, preset, tag, placeholder = 'e.g. Get 100 market traders in Makola to try our POS app' }: {
  title: string; text: string; ticks: string[]; tight?: boolean
  preset?: BriefPreset; tag?: string; placeholder?: string
}) {
  const { f, setF, set, files, setFiles, failed, picker, addFiles, trap, setTrap, busy, done, submit } = useBriefForm({ preset, tag })
  const box = useRef<HTMLDivElement>(null)
  return (
    <section className={`sec${tight ? ' tight' : ''} briefsec`} id="brief" style={{ scrollMarginTop: '24px' }}>
      <div className="wrap brief">
        <div className="rv"><div className="eb">Get started</div><h2>{title}</h2><p style={{ color: 'var(--mute)', marginTop: '18px', maxWidth: '420px' }}>{text}</p><ul className="ticks">{ticks.map((x) => <li key={x}>{x}</li>)}</ul></div>
        <div ref={box} className="rv">
          {done ? (
            <div className="f" style={{ display: 'grid', placeItems: 'center', minHeight: '24rem', textAlign: 'center', gridTemplateColumns: 'minmax(0,1fr)' }}>
              <div>
                <span style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--mint)', color: 'var(--green)', display: 'grid', placeItems: 'center', margin: '0 auto' }}><svg width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" /></svg></span>
                <h3 style={{ fontSize: 30, marginTop: 16 }}>Got it, thanks</h3>
                <p style={{ color: 'var(--mute)', marginTop: 8 }}>We’ll call or WhatsApp you within 1 working day with a plan and a price.</p>
                {failed.length > 0 && <p style={{ margin: '16px auto 0', maxWidth: 380, borderRadius: 14, background: '#FFF4D2', padding: 12, fontSize: 14, color: '#6b5310' }}>Your brief was sent, but {failed.length === 1 ? 'one file' : `${failed.length} files`} didn’t upload. Please email {failed.length === 1 ? 'it' : 'them'} to hello@gigotter.com.</p>}
              </div>
            </div>
          ) : (
            <form className="f" onSubmit={submit} aria-label="Post a brief" style={{ position: 'relative' }}>
              <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
                <label>Website <input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label>
              </div>
              <label>Your name<input required maxLength={120} autoComplete="name" value={f.name} onChange={set('name')} /></label>
              <label>Email<input type="email" required maxLength={200} autoComplete="email" value={f.email} onChange={set('email')} /></label>
              <label>Phone / WhatsApp<input type="tel" inputMode="tel" required maxLength={40} placeholder="024 123 4567" autoComplete="tel" value={f.phone} onChange={set('phone')} /></label>
              <label>Company<input maxLength={160} autoComplete="organization" value={f.company} onChange={set('company')} /></label>
              <div className="kinds" role="group" aria-label="Kind of work (optional)">
                {(Object.keys(GIG_TYPES) as GigType[]).map((k) => (
                  <label key={k}><input type="checkbox" value={k} checked={f.work_type === k} onChange={() => setF({ ...f, work_type: f.work_type === k ? '' : k })} /><span>{GIG_TYPES[k].label}</span></label>
                ))}
              </div>
              <label className="w">What do you need done?<textarea required minLength={10} maxLength={tag ? 3960 : 4000} placeholder={placeholder} value={f.need} onChange={set('need')} /></label>
              <label>Budget<input maxLength={80} placeholder="₵2,000" value={f.budget} onChange={set('budget')} /></label>
              <label>Deadline<input maxLength={80} placeholder="End of month" value={f.deadline} onChange={set('deadline')} /></label>
              <label className="w">Where (optional)<input maxLength={160} placeholder="Accra — Osu and East Legon, or remote" value={f.location} onChange={set('location')} /></label>
              <div className="drop">
                <b>Attachments (optional: a brief, deck, product sheet…)</b><span>PDF, Word, PowerPoint, Excel or images · up to 5 files, 10 MB each</span>
                {files.length > 0 && (
                  <ul style={{ listStyle: 'none', margin: 0, padding: 0, width: '100%', display: 'grid', gap: 6 }}>
                    {files.map((file, i) => (
                      <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--bg)', borderRadius: 12, padding: '8px 12px', color: 'var(--ink)' }}>
                        <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</span>
                        <small style={{ color: 'var(--mute)' }}>{fileSize(file.size)}</small>
                        <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label={`Remove ${file.name}`} style={{ border: 0, background: 'none', cursor: 'pointer', fontSize: 18, lineHeight: 1, color: 'var(--mute)', padding: 4 }}>×</button>
                      </li>
                    ))}
                  </ul>
                )}
                {files.length < 5 && <button type="button" className="xb ghost" style={{ padding: '8px 16px', minHeight: 40, fontSize: 14 }} onClick={() => picker.current?.click()}>Attach files</button>}
                <input ref={picker} type="file" multiple hidden accept=".pdf,.docx,.pptx,.xlsx,.csv,.txt,.jpg,.jpeg,.png,.webp" onChange={(e) => { addFiles(e.target.files); e.target.value = '' }} />
              </div>
              <button className="xb solid" type="submit" disabled={busy} style={busy ? { opacity: 0.6 } : undefined}>{busy ? <><Spinner />{files.length ? 'Sending files…' : 'Sending…'}</> : <>Send brief<Arrow /></>}</button>
              <p className="msg" aria-live="polite" />
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
