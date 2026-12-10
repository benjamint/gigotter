import { Check, Loader2, RefreshCcw, Video as VideoIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { fileUrl, uploadVideo, MAX_VIDEO_MB } from '../lib/api'

/** Read a video file's length in seconds (NaN if the browser can't tell). */
function durationOf(file: File): Promise<number> {
  return new Promise((res) => {
    const url = URL.createObjectURL(file)
    const v = document.createElement('video')
    v.preload = 'metadata'
    const done = (n: number) => { URL.revokeObjectURL(url); res(n) }
    v.onloadedmetadata = () => {
      // some phones report Infinity until the clip is scanned; seek far ahead to get the real length
      if (v.duration === Infinity) { v.currentTime = 1e7; v.ontimeupdate = () => { v.ontimeupdate = null; done(v.duration) } }
      else done(v.duration)
    }
    v.onerror = () => done(NaN)
    setTimeout(() => done(NaN), 8000)
    v.src = url
  })
}

/** Record or pick a short video, check its length and size, upload it, and keep the stored path as the answer. */
export function VideoField({ value, onChange, maxSeconds = 60, required }: { value: string; onChange: (path: string) => void; maxSeconds?: number; required?: boolean }) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])
  useEffect(() => { if (value && !preview) fileUrl('videos', value).then((u) => u && setPreview(u)).catch(() => {}) }, [value]) // eslint-disable-line react-hooks/exhaustive-deps

  const pick = async (file: File) => {
    setErr(null)
    if (!file.type.startsWith('video/') && !/\.(mp4|mov|webm|3gp|m4v)$/i.test(file.name)) return setErr('Please choose a video file.')
    if (file.size > MAX_VIDEO_MB * 1024 * 1024) return setErr(`That video is over ${MAX_VIDEO_MB} MB. Trim it, or record again at a lower quality (720p).`)
    const secs = await durationOf(file)
    if (secs > maxSeconds + 2) return setErr(`That video is ${Math.round(secs)} seconds. Keep it to ${maxSeconds} seconds or less.`)
    setBusy(true)
    try {
      const path = await uploadVideo(file)
      setPreview(URL.createObjectURL(file))
      onChange(path)
    } catch (e: any) { setErr(e.message ?? 'Upload failed. Check your connection and try again.') } finally { setBusy(false) }
  }
  const label = maxSeconds <= 30 ? '30 seconds' : `${maxSeconds === 60 ? '1 minute' : `${maxSeconds} seconds`}`

  return (
    <div>
      <input ref={input} type="file" accept="video/*" capture="user" className="sr-only" aria-label="Record or choose a video"
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) pick(f) }} />
      {value && preview ? (
        <div className="rounded-3xl border border-ink bg-white p-3">
          <video src={preview} controls playsInline className="max-h-72 w-full rounded-2xl bg-black" />
          <div className="mt-3 flex items-center justify-between gap-3 text-sm">
            <span className="chip bg-brand-50"><Check className="h-3 w-3" />Video added</span>
            <button type="button" onClick={() => input.current?.click()} disabled={busy} className="inline-flex items-center gap-1.5 font-medium text-brand-600"><RefreshCcw className="h-4 w-4" />Replace</button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => input.current?.click()} disabled={busy}
          className="flex min-h-[9rem] w-full flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-white p-4 text-center transition hover:border-ink">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sand">{busy ? <Loader2 className="animate-spin" /> : <VideoIcon />}</span>
          <span className="mt-3 font-semibold">{busy ? 'Uploading your video…' : 'Record or upload a video'}</span>
          <span className="mt-0.5 text-xs text-ink-muted">Up to {label} · under {MAX_VIDEO_MB} MB{required ? '' : ' · optional'}</span>
        </button>
      )}
      {err && <p className="mt-2 text-xs font-medium text-red-600">{err}</p>}
    </div>
  )
}

/** Play a video answer (admins and the owner can read it; the link lasts 10 minutes). */
export function VideoAnswer({ path }: { path: string }) {
  const [url, setUrl] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => { let on = true; fileUrl('videos', path).then((u) => { if (on) u ? setUrl(u) : setFailed(true) }).catch(() => on && setFailed(true)); return () => { on = false } }, [path])
  if (failed) return <span className="text-ink-muted">Video unavailable</span>
  if (!url) return <span className="text-ink-muted">Loading video…</span>
  return <video src={url} controls playsInline preload="metadata" className="mt-1 max-h-64 w-full max-w-sm rounded-xl bg-black" />
}
