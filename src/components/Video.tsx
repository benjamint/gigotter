import { Check, Circle, Loader2, Play, RefreshCcw, Square, Upload, Video as VideoIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { fileUrl } from '../lib/api'
import { MAX_VIDEO_MB, PENDING, canRecord, durationOf, forgetVideo, heldVideo, holdVideo, mb, newRecorder, openCamera, shrinkVideo, smallEnough } from '../lib/video'

type Stage = 'idle' | 'camera' | 'recording' | 'shrinking'
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

/**
 * A short video answer. Recording happens here at 360p (about 1 MB per 30 seconds); a picked video is
 * shrunk to the same size first. Nothing is uploaded until the form is sent.
 */
export function VideoField({ value, onChange, maxSeconds = 30, required }: { value: string; onChange: (v: string) => void; maxSeconds?: number; required?: boolean }) {
  const [stage, setStage] = useState<Stage>('idle')
  const [err, setErr] = useState<string | null>(null)
  const [secs, setSecs] = useState(0)
  const [progress, setProgress] = useState(0)
  const [preview, setPreview] = useState<string | null>(null)
  const live = useRef<HTMLVideoElement>(null)
  const stream = useRef<MediaStream | null>(null)
  const rec = useRef<MediaRecorder | null>(null)
  const timer = useRef<number>(0)
  const picker = useRef<HTMLInputElement>(null)
  const limit = maxSeconds <= 30 ? '30 seconds' : maxSeconds === 60 ? '1 minute' : `${maxSeconds} seconds`

  const closeCamera = () => { window.clearInterval(timer.current); stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null }
  useEffect(() => () => closeCamera(), [])
  // show the held clip for playback
  useEffect(() => {
    const blob = value.startsWith(PENDING) ? heldVideo(value) : null
    if (!blob) { setPreview(null); return }
    const u = URL.createObjectURL(blob); setPreview(u)
    return () => URL.revokeObjectURL(u)
  }, [value])

  const keep = (blob: Blob) => {
    if (value.startsWith(PENDING)) forgetVideo(value)
    onChange(holdVideo(blob))
  }
  const reset = () => { if (value.startsWith(PENDING)) forgetVideo(value); onChange(''); setErr(null) }

  const startCamera = async () => {
    setErr(null)
    if (!canRecord()) { setErr('This browser can’t record video. Open this page in Chrome or Safari, or upload a video instead.'); return }
    try {
      stream.current = await openCamera()
      setStage('camera')
      requestAnimationFrame(() => { if (live.current && stream.current) { live.current.srcObject = stream.current; live.current.play().catch(() => {}) } })
    } catch {
      setErr('We couldn’t open your camera. Allow camera access when asked. If you opened this link inside WhatsApp or Facebook, open it in Chrome or Safari instead. You can also upload a video.')
    }
  }
  const startRecording = () => {
    if (!stream.current) return
    const chunks: Blob[] = []
    const r = newRecorder(stream.current)
    r.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data) }
    r.onstop = () => {
      closeCamera(); setStage('idle')
      const blob = new Blob(chunks, { type: (r.mimeType || 'video/webm').split(';')[0] })
      if (blob.size < 1024) { setErr('Nothing was recorded. Please try again.'); return }
      if (blob.size > MAX_VIDEO_MB * 1024 * 1024) { setErr('That recording is too big. Please try again.'); return }
      keep(blob)
    }
    rec.current = r
    r.start(1000)
    const t0 = Date.now(); setSecs(0); setStage('recording')
    timer.current = window.setInterval(() => {
      const s = (Date.now() - t0) / 1000; setSecs(s)
      if (s >= maxSeconds && r.state === 'recording') r.stop()
    }, 200)
  }
  const stopRecording = () => { if (rec.current?.state === 'recording') rec.current.stop() }
  const cancelCamera = () => { if (rec.current?.state === 'recording') { rec.current.onstop = null; rec.current.stop() } closeCamera(); setStage('idle') }

  const pick = async (file: File) => {
    setErr(null)
    // made during the tap, so the browser lets the video play while it's shrunk
    const AC = window.AudioContext ?? (window as any).webkitAudioContext
    const ctx: AudioContext | null = AC ? new AC() : null
    try {
      if (!file.type.startsWith('video/') && !/\.(mp4|mov|webm|3gp|m4v)$/i.test(file.name)) { setErr('Please choose a video file.'); return }
      const d = await durationOf(file)
      if (d > maxSeconds + 2) { setErr(`That video is ${Math.round(d)} seconds. Keep it to ${limit} or less, or record one here.`); return }
      if (smallEnough(file, d || maxSeconds)) { keep(file); return }
      if (!ctx) throw new Error('unsupported')
      setStage('shrinking'); setProgress(0)
      const small = await shrinkVideo(file, ctx, setProgress)
      if (small.size > MAX_VIDEO_MB * 1024 * 1024) { setErr('That video is still too big. Please record it here instead.'); return }
      keep(small)
    } catch {
      if (file.size <= MAX_VIDEO_MB * 1024 * 1024) keep(file)
      else setErr(`This phone can’t make that video smaller (${mb(file.size)}). Please record it here instead.`)
    } finally { setStage('idle'); ctx?.close().catch(() => {}) }
  }

  const uploadLink = (
    <button type="button" onClick={() => picker.current?.click()} className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 underline-offset-2 hover:underline">
      <Upload className="h-4 w-4" />Upload a video instead
    </button>
  )

  return (
    <div>
      <input ref={picker} type="file" accept="video/*" className="sr-only" aria-label="Choose a video"
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) pick(f) }} />

      {stage === 'camera' || stage === 'recording' ? (
        <div className="overflow-hidden rounded-3xl border border-ink bg-black">
          <div className="relative">
            <video ref={live} muted playsInline className="max-h-80 w-full -scale-x-100 object-cover" />
            {stage === 'recording' && (
              <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white">
                <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />{fmt(secs)} / {fmt(maxSeconds)}
              </span>
            )}
          </div>
          {stage === 'recording' && <div className="h-1 bg-white/20"><div className="h-full bg-red-500 transition-[width]" style={{ width: `${Math.min(100, (secs / maxSeconds) * 100)}%` }} /></div>}
          <div className="flex items-center justify-between gap-3 bg-white p-3">
            <button type="button" onClick={cancelCamera} className="text-sm text-ink-muted hover:text-ink">Cancel</button>
            {stage === 'camera'
              ? <button type="button" onClick={startRecording} className="btn-brand btn-sm"><Circle className="h-4 w-4 fill-red-500 text-red-500" />Start recording</button>
              : <button type="button" onClick={stopRecording} className="btn-brand btn-sm"><Square className="h-4 w-4 fill-white" />Stop</button>}
          </div>
        </div>
      ) : stage === 'shrinking' ? (
        <div className="rounded-3xl border border-line bg-white p-5 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-brand-600" />
          <div className="mt-2 font-semibold">Making your video smaller… {Math.round(progress * 100)}%</div>
          <div className="mt-0.5 text-xs text-ink-muted">Keep this screen open. It takes about as long as the video.</div>
          <div className="mx-auto mt-3 h-1.5 max-w-xs overflow-hidden rounded-full bg-sand"><div className="h-full bg-brand-600 transition-[width]" style={{ width: `${progress * 100}%` }} /></div>
        </div>
      ) : value ? (
        <div className="rounded-3xl border border-ink bg-white p-3">
          {preview ? <video src={preview} controls playsInline className="max-h-72 w-full rounded-2xl bg-black" /> : !value.startsWith(PENDING) && <VideoAnswer path={value} />}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="chip bg-brand-50"><Check className="h-3 w-3" />Video ready{heldVideo(value) ? ` · ${mb(heldVideo(value)!.size)}` : ''}</span>
            <button type="button" onClick={() => { reset(); startCamera() }} className="inline-flex items-center gap-1.5 font-medium text-brand-600"><RefreshCcw className="h-4 w-4" />Record again</button>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-line bg-white p-5 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-sand"><VideoIcon /></span>
          <button type="button" onClick={startCamera} className="btn-brand btn-sm mx-auto mt-3"><Circle className="h-4 w-4 fill-red-500 text-red-500" />Record a video</button>
          <div className="mt-1.5 text-xs text-ink-muted">Up to {limit} · uses your front camera{required ? '' : ' · optional'}</div>
          <div className="mt-3">{uploadLink}</div>
        </div>
      )}
      {err && <p className="mt-2 text-xs font-medium text-red-600">{err}</p>}
    </div>
  )
}

/** Play a video answer. Nothing is downloaded until play is pressed (saves the monthly data allowance). */
export function VideoAnswer({ path }: { path: string }) {
  const [state, setState] = useState<'idle' | 'loading' | 'gone'>('idle')
  const [url, setUrl] = useState<string | null>(null)
  const load = async () => {
    setState('loading')
    try { const u = await fileUrl('videos', path); if (u) { setUrl(u); setState('idle') } else setState('gone') } catch { setState('gone') }
  }
  if (url) return <video src={url} controls autoPlay playsInline className="mt-1 max-h-64 w-full max-w-sm rounded-xl bg-black" />
  if (state === 'gone') return <span className="font-normal text-ink-muted">Video cleared (kept only while it’s needed)</span>
  return (
    <button type="button" onClick={load} disabled={state === 'loading'} className="mt-1 inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-medium hover:border-ink/40">
      {state === 'loading' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4 fill-current" />}Play video
    </button>
  )
}
