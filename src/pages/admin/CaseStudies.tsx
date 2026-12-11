import { Edit3, ExternalLink, ImagePlus, Plus, Trash2, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { PageLoader, Spinner, useToast } from '../../components/ui'
import { deleteCaseStudy, listCaseStudies, saveCaseStudy, slugify, uploadCover } from '../../lib/api'
import { ago } from '../../lib/format'
import { useAsync } from '../../lib/session'
import { CASE_KINDS, type CaseKind, type CaseMetric, type CaseStudy } from '../../lib/types'

type Draft = Partial<CaseStudy> & { metrics: CaseMetric[] }
const blank = (): Draft => ({ kind: 'field_work', title: '', slug: '', client: '', summary: '', problem: '', approach: '', results: '', metrics: [], quote: '', quote_by: '', cover_url: '', client_approved: false, published: false, sort: 0 })

/** Admin › Case studies: write up real projects for /case-studies. Shown in the site menu once one is published. */
export default function CaseStudiesAdmin() {
  const toast = useToast()
  const list = useAsync(() => listCaseStudies(true), [])
  const [f, setF] = useState<Draft | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [slugTouched, setSlugTouched] = useState(false)

  const edit = (c?: CaseStudy) => { setF(c ? { ...c, metrics: [...(c.metrics ?? [])] } : blank()); setSlugTouched(!!c); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setF((x) => (x ? { ...x, [k]: v } : x))

  const submit = async (e: FormEvent) => {
    e.preventDefault(); if (!f) return
    setBusy('save')
    try { const out = await saveCaseStudy(f); toast(out.published ? 'Published' : 'Saved as draft'); setF(null); list.reload() }
    catch (err: any) { toast(err.message, 'err') } finally { setBusy(null) }
  }
  const remove = async (c: CaseStudy) => {
    if (!confirm(`Delete “${c.title}”? This can’t be undone.`)) return
    setBusy(c.id)
    try { await deleteCaseStudy(c.id); toast('Deleted'); list.reload() } catch (err: any) { toast(err.message, 'err') } finally { setBusy(null) }
  }
  const togglePublish = async (c: CaseStudy) => {
    if (!c.published && !c.client_approved) return toast('Open it and tick “The client agreed to this being shown” first', 'err')
    setBusy(c.id)
    try { await saveCaseStudy({ ...c, published: !c.published }); toast(c.published ? 'Unpublished' : 'Published'); list.reload() }
    catch (err: any) { toast(err.message, 'err') } finally { setBusy(null) }
  }
  const pickCover = async (file?: File) => {
    if (!file) return
    setBusy('cover')
    try { set('cover_url', await uploadCover(file)) } catch (err: any) { toast(err.message, 'err') } finally { setBusy(null) }
  }

  if (!list.data) return <PageLoader />
  const rows = list.data

  return (
    <div className="space-y-6">
      {!f ? (
        <div className="card flex flex-wrap items-center gap-4 p-6">
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-semibold">Case studies</h2>
            <p className="mt-1 max-w-2xl text-sm text-ink-muted">Write up real projects to win new clients. “Case studies” appears in the site menu as soon as one is published. Only publish with the client’s permission; you can name them or describe them (e.g. “A fintech in Accra”).</p>
          </div>
          <button className="btn-brand btn-sm" onClick={() => edit()}><Plus className="h-4 w-4" />New case study</button>
        </div>
      ) : (
        <form onSubmit={submit} className="card space-y-4 p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">{f.id ? 'Edit case study' : 'New case study'}</h2>
            <button type="button" className="btn-ghost btn-sm" onClick={() => setF(null)} aria-label="Close"><X className="h-4 w-4" /></button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="label">Type</label>
              <div className="flex gap-2">
                {(Object.keys(CASE_KINDS) as CaseKind[]).map((k) => (
                  <button type="button" key={k} onClick={() => set('kind', k)} className={`rounded-full border px-3 py-1.5 text-sm font-medium ${f.kind === k ? 'border-brand-700 bg-brand-700 text-white' : 'border-line bg-white'}`}>{CASE_KINDS[k]}</button>
                ))}
              </div>
            </div>
            <div><label className="label" htmlFor="cs-client">Client <span className="font-normal text-ink-muted">(name, or e.g. “A fintech in Accra”)</span></label><input id="cs-client" className="input" maxLength={120} value={f.client ?? ''} onChange={(e) => set('client', e.target.value)} /></div>
          </div>
          <div><label className="label" htmlFor="cs-title">Title</label><input id="cs-title" className="input" required minLength={5} maxLength={140} value={f.title ?? ''} placeholder="e.g. 1,200 customers signed up in Kumasi in two weeks"
            onChange={(e) => { set('title', e.target.value); if (!slugTouched) set('slug', slugify(e.target.value)) }} /></div>
          <div><label className="label" htmlFor="cs-slug">Web address</label>
            <div className="flex items-center gap-2"><span className="shrink-0 text-sm text-ink-muted">gigotter.com/case-studies/</span><input id="cs-slug" className="input" maxLength={80} value={f.slug ?? ''} onChange={(e) => { setSlugTouched(true); set('slug', slugify(e.target.value)) }} /></div></div>
          <div><label className="label" htmlFor="cs-summary">Summary <span className="font-normal text-ink-muted">(1–2 sentences, shown on cards and Google)</span></label><textarea id="cs-summary" className="input min-h-[72px]" required minLength={20} maxLength={320} value={f.summary ?? ''} onChange={(e) => set('summary', e.target.value)} /></div>
          <div className="grid gap-4 md:grid-cols-3">
            <div><label className="label" htmlFor="cs-problem">The challenge</label><textarea id="cs-problem" className="input min-h-[140px]" maxLength={4000} value={f.problem ?? ''} onChange={(e) => set('problem', e.target.value)} /></div>
            <div><label className="label" htmlFor="cs-approach">What we did</label><textarea id="cs-approach" className="input min-h-[140px]" maxLength={4000} value={f.approach ?? ''} onChange={(e) => set('approach', e.target.value)} /></div>
            <div><label className="label" htmlFor="cs-results">The results</label><textarea id="cs-results" className="input min-h-[140px]" maxLength={4000} value={f.results ?? ''} onChange={(e) => set('results', e.target.value)} /></div>
          </div>
          <div>
            <label className="label">Key numbers <span className="font-normal text-ink-muted">(up to 6, real numbers only; the first one shows on the card)</span></label>
            <div className="space-y-2">
              {f.metrics.map((m, i) => (
                <div key={i} className="flex gap-2">
                  <input className="input w-32 shrink-0" maxLength={20} placeholder="1,200" aria-label="Number" value={m.value} onChange={(e) => set('metrics', f.metrics.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} />
                  <input className="input min-w-0" maxLength={80} placeholder="customers signed up" aria-label="What it measures" value={m.label} onChange={(e) => set('metrics', f.metrics.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
                  <button type="button" className="btn-ghost btn-sm shrink-0" aria-label="Remove number" onClick={() => set('metrics', f.metrics.filter((_, j) => j !== i))}><X className="h-4 w-4" /></button>
                </div>
              ))}
              {f.metrics.length < 6 && <button type="button" className="btn-ghost btn-sm" onClick={() => set('metrics', [...f.metrics, { value: '', label: '' }])}><Plus className="h-4 w-4" />Add a number</button>}
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-[1fr_240px]">
            <div><label className="label" htmlFor="cs-quote">Client quote <span className="font-normal text-ink-muted">(optional)</span></label><textarea id="cs-quote" className="input min-h-[72px]" maxLength={600} value={f.quote ?? ''} onChange={(e) => set('quote', e.target.value)} /></div>
            <div><label className="label" htmlFor="cs-by">Quote by</label><input id="cs-by" className="input" maxLength={120} placeholder="Name, role" value={f.quote_by ?? ''} onChange={(e) => set('quote_by', e.target.value)} /></div>
          </div>
          <div>
            <label className="label">Cover photo <span className="font-normal text-ink-muted">(optional)</span></label>
            <div className="flex flex-wrap items-center gap-3">
              {f.cover_url && <img src={f.cover_url} alt="" className="h-20 w-32 rounded-xl object-cover" />}
              <label className="btn-ghost btn-sm cursor-pointer">{busy === 'cover' ? <Spinner /> : <ImagePlus className="h-4 w-4" />}{f.cover_url ? 'Change' : 'Upload'}
                <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => pickCover(e.target.files?.[0])} /></label>
              {f.cover_url && <button type="button" className="text-sm text-ink-muted underline" onClick={() => set('cover_url', '')}>Remove</button>}
            </div>
          </div>
          <div className="space-y-2 rounded-xl bg-paper p-4 text-sm">
            <label className="flex items-start gap-2"><input type="checkbox" className="mt-0.5" checked={!!f.client_approved} onChange={(e) => setF({ ...f, client_approved: e.target.checked, published: e.target.checked ? f.published : false })} />The client agreed to this being shown publicly (with their name, or described as above)</label>
            <label className={`flex items-start gap-2 ${f.client_approved ? '' : 'opacity-50'}`}><input type="checkbox" className="mt-0.5" disabled={!f.client_approved} checked={!!f.published} onChange={(e) => set('published', e.target.checked)} />Publish on gigotter.com</label>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn-brand btn-sm" disabled={busy === 'save'}>{busy === 'save' ? <Spinner /> : null}{f.published ? 'Save and publish' : 'Save draft'}</button>
            <button type="button" className="btn-ghost btn-sm" onClick={() => setF(null)}>Cancel</button>
          </div>
        </form>
      )}

      {rows.length === 0 && !f && <div className="card p-6 text-sm text-ink-muted">No case studies yet. The Case studies page shows “coming soon” until you publish one.</div>}
      {rows.length > 0 && (
        <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {rows.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate font-medium">{c.title}</span>
                  <span className="chip bg-sand text-ink-soft">{CASE_KINDS[c.kind]}</span>
                  {c.published ? <span className="chip bg-brand-50 text-brand-700">Published</span> : <span className="chip bg-amber-50 text-amber-800">Draft</span>}
                </div>
                <div className="truncate text-sm text-ink-muted">{c.client || 'No client name'} · updated {ago(c.updated_at)}</div>
              </div>
              <div className="flex shrink-0 gap-1.5">
                <Link to={`/case-studies/${c.slug}`} className="btn-ghost btn-sm" aria-label="View"><ExternalLink className="h-4 w-4" /></Link>
                <button className="btn-ghost btn-sm" onClick={() => togglePublish(c)} disabled={busy === c.id}>{busy === c.id ? <Spinner /> : c.published ? 'Unpublish' : 'Publish'}</button>
                <button className="btn-ghost btn-sm" onClick={() => edit(c)} aria-label="Edit"><Edit3 className="h-4 w-4" /></button>
                <button className="btn-ghost btn-sm" onClick={() => remove(c)} aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
