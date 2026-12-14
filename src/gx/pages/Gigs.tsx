import { useMemo, useState } from 'react'
import { PageLoader } from '../../components/ui'
import { PayoutFeed } from '../../components/Feeds'
import { listListings, payoutFeed } from '../../lib/api'
import { isOpen } from '../../lib/format'
import { useAsync } from '../../lib/session'
import { CATEGORIES, GIG_TYPES, type Category, type GigType } from '../../lib/types'
import { GigTile } from '../kit'

/** Open gigs, filtered by kind of work (and by industry when gigs have one). */
export default function Gigs() {
  const { data, loading } = useAsync(() => listListings(), [])
  const paid = useAsync(() => payoutFeed(20), [])
  const [type, setType] = useState<GigType | 'all'>('all')
  const [cat, setCat] = useState<Category | 'all'>('all')
  const open = useMemo(() => (data ?? []).filter(isOpen), [data])
  const list = open.filter((l) => (type === 'all' || l.type === type) && (cat === 'all' || l.category === cat))
  const types = (['all', ...Object.keys(GIG_TYPES)] as (GigType | 'all')[]).filter((t) => t === 'all' || open.some((l) => l.type === t))
  const cats = (Object.keys(CATEGORIES) as Category[]).filter((c) => open.some((l) => l.category === c))
  return (
    <div>
      <section className="ph" style={{ paddingBottom: '40px' }}><div className="wrap" style={{ gridTemplateColumns: 'minmax(0,1fr)' }}><div><div className="eb">Find work</div><h1>Open gigs.</h1><p className="lede">Paid jobs from real businesses. Pick one, do it, get paid to MoMo.</p></div></div></section>
      {(paid.data?.length ?? 0) >= 3 && <div className="wrap" style={{ marginBottom: '28px' }}><PayoutFeed items={paid.data!} /></div>}
      <section className="sec tight"><div className="wrap">
        <div className="filters" role="group" aria-label="Filter gigs">
          {types.map((t) => <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)}>{t === 'all' ? 'All' : GIG_TYPES[t].label}</button>)}
          {cats.length > 1 && <><span className="sep" aria-hidden="true" />{(['all', ...cats] as (Category | 'all')[]).map((c) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}>{c === 'all' ? 'All industries' : CATEGORIES[c].label}</button>)}</>}
        </div>
        {loading ? <PageLoader /> : list.length
          ? <div className="gigs">{list.map((l) => <GigTile key={l.id} l={l} />)}</div>
          : <p className="asof">No open gigs of this kind right now. New work is posted every week, so get verified now and you’re ready when it drops.</p>}
      </div></section>
    </div>
  )
}
