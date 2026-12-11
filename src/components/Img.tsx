import { ImageIcon } from 'lucide-react'
import { useState } from 'react'

/** Image that tries each source in turn, then shows a quiet placeholder. Lets us add new photo slots before the photos exist. */
export default function Img({ src, alt, className = '', label }: { src: (string | undefined)[]; alt: string; className?: string; label?: string }) {
  const list = src.filter(Boolean) as string[]
  const [i, setI] = useState(0)
  const cur = list[i]
  return (
    <div className={`${/\b(absolute|fixed)\b/.test(className) ? '' : 'relative'} overflow-hidden bg-[#dfe7df] ${className}`}>
      {cur ? <img src={cur} alt={alt} loading="lazy" onError={() => setI((n) => n + 1)} className="absolute inset-0 h-full w-full object-cover" />
        : <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-brand-900/25"><ImageIcon className="h-7 w-7" strokeWidth={1.25} />{label && <span className="text-[11px] uppercase tracking-[0.14em]">{label}</span>}</div>}
    </div>
  )
}
