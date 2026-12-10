import { motion } from 'framer-motion'
import { Search, SearchX } from 'lucide-react'
import { useMemo, useState } from 'react'
import GigCard from '../components/GigCard'
import { Empty, PageLoader } from '../components/ui'
import { PayoutFeed } from '../components/Feeds'
import { listListings, payoutFeed } from '../lib/api'
import { isOpen } from '../lib/format'
import { useAsync } from '../lib/session'
import { CATEGORIES, GIG_TYPES, type Category, type GigType } from '../lib/types'

export default function Gigs() {
  const { data, loading } = useAsync(() => listListings(), [])
  const paid = useAsync(() => payoutFeed(20), [])
  const [type, setType] = useState<GigType | 'all'>('all')
  const [cat, setCat] = useState<Category | 'all'>('all')
  const [q, setQ] = useState('')
  const [showClosed, setShowClosed] = useState(false)
  const all = data ?? []
  const list = useMemo(() => all
    .filter((l) => type === 'all' || l.type === type)
    .filter((l) => cat === 'all' || l.category === cat)
    .filter((l) => showClosed || isOpen(l))
    .filter((l) => !q || `${l.title} ${l.summary} ${l.location} ${l.client_name} ${l.category ? CATEGORIES[l.category]?.label : ''} ${GIG_TYPES[l.type]?.label}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => Number(isOpen(b)) - Number(isOpen(a))), [all, type, cat, q, showClosed])
  const types = (['all', ...Object.keys(GIG_TYPES)] as (GigType | 'all')[]).filter((t) => t === 'all' || all.some((l) => l.type === t))
  const cats = (Object.keys(CATEGORIES) as Category[]).filter((c) => all.some((l) => l.category === c))

  return (
    <div className="container-x pb-16 pt-10 md:pt-16">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <div className="eyebrow">Find work</div>
        <h1 className="mt-5 text-[clamp(2.6rem,6vw,4.75rem)] font-semibold leading-[1] tracking-[-0.045em]">Open <span className="em">gigs.</span></h1>
        <p className="mt-4 max-w-xl text-lg text-ink-muted md:text-xl">Paid jobs from real businesses. Pick one, do it, get paid to MoMo.</p>
      </motion.div>
      {(paid.data?.length ?? 0) >= 3 && <div className="mt-10"><PayoutFeed items={paid.data!} /></div>}
      {cats.length > 0 && (
        <div className="mt-10" role="group" aria-label="Industry">
          <div className="mb-2 text-xs font-medium uppercase tracking-wider text-ink-muted">Industry</div>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
            {(['all', ...cats] as (Category | 'all')[]).map((c) => (
              <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition ${cat === c ? 'border-ink bg-ink font-medium text-white' : 'border-line bg-white text-ink-muted hover:border-ink/40 hover:text-ink'}`}>
                {c === 'all' ? 'All industries' : `${CATEGORIES[c].emoji} ${CATEGORIES[c].label}`}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className={`${cats.length ? 'mt-4' : 'mt-10'} flex flex-col gap-4 border-y border-line py-4 md:flex-row md:items-center md:justify-between`}>
        <div className="-mx-4 flex gap-1 overflow-x-auto px-4 md:mx-0 md:px-0">
          {types.map((t) => (
            <button key={t} onClick={() => setType(t)} className={`relative shrink-0 rounded-full px-4 py-2 text-sm transition ${type === t ? 'font-medium text-white' : 'text-ink-muted hover:text-ink'}`}>
              {type === t && <motion.span layoutId="type-pill" className="absolute inset-0 rounded-full bg-brand-700" transition={{ duration: 0.3 }} />}
              <span className="relative">{t === 'all' ? 'All' : GIG_TYPES[t].label}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <div className="relative flex-1 md:w-72">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input className="input py-2.5 pl-10 text-sm" placeholder="Search location, company…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <label className="flex shrink-0 items-center gap-2 text-sm text-ink-muted">
            <input type="checkbox" checked={showClosed} onChange={(e) => setShowClosed(e.target.checked)} className="h-4 w-4 rounded accent-brand-600" /> Show closed
          </label>
        </div>
      </div>
      <div className="mt-8">
        {loading ? <PageLoader /> : list.length ? (
          <>
            <p className="mb-6 text-sm text-ink-muted">{list.length} gig{list.length > 1 ? 's' : ''}</p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((l, i) => <GigCard key={l.id} l={l} i={i} />)}</div>
          </>
        ) : <Empty icon={<SearchX className="h-5 w-5" />} title="No gigs match" body="New work is posted every week. Get verified now so you’re ready when it drops." />}
      </div>
    </div>
  )
}
