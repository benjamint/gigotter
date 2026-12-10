/**
 * Small videos for a free-plan storage budget: record at 360p (~2 MB a minute), or shrink a picked
 * video to the same size in the browser, and only upload when the application or work is sent.
 */
import { uploadVideo } from './api'

/** ~250 kbps video + 48 kbps audio ≈ 2.2 MB a minute. */
export const VIDEO_BPS = 250_000
export const AUDIO_BPS = 48_000
/** Hard cap after recording or shrinking (matches the storage bucket). */
export const MAX_VIDEO_MB = 10
/** Files already this small (per minute) are uploaded as they are, no shrinking needed. */
const SMALL_ENOUGH_MB_PER_MIN = 3

export const PENDING = 'pending:'
const pending = new Map<string, { blob: Blob; path?: string }>()

/** Keep a recorded or shrunk clip in memory until the form is sent. Returns the answer value. */
export function holdVideo(blob: Blob): string {
  const token = `${PENDING}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
  pending.set(token, { blob })
  return token
}
export const heldVideo = (value: string) => pending.get(value)?.blob ?? null
export const forgetVideo = (value: string) => { pending.delete(value) }

/** Upload any held clips in these answers and swap each for its stored path. Safe to call twice (re-uses uploads). */
export async function uploadHeldVideos(answers: Record<string, string>): Promise<Record<string, string>> {
  const out = { ...answers }
  for (const [k, v] of Object.entries(answers)) {
    if (!v?.startsWith(PENDING)) continue
    const held = pending.get(v)
    if (!held) throw new Error('Your video was lost when the page reloaded. Please record it again')
    held.path ??= await uploadVideo(held.blob)
    out[k] = held.path
  }
  return out
}

/** Best format this browser can record: MP4 plays everywhere (incl. iPhone), WebM is the Android/Chrome fallback. */
export function recordMime(): string {
  if (typeof MediaRecorder === 'undefined') return ''
  for (const m of ['video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm']) {
    try { if (MediaRecorder.isTypeSupported(m)) return m } catch { /* keep looking */ }
  }
  return ''
}
export const canRecord = () => !!navigator.mediaDevices?.getUserMedia && !!recordMime()

/** Open the front camera at 360p. */
export function openCamera(): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true },
    video: { facingMode: 'user', width: { ideal: 640, max: 854 }, height: { ideal: 360, max: 480 }, frameRate: { ideal: 24, max: 30 } },
  })
}

export function newRecorder(stream: MediaStream): MediaRecorder {
  const mimeType = recordMime()
  return new MediaRecorder(stream, { mimeType, videoBitsPerSecond: VIDEO_BPS, audioBitsPerSecond: AUDIO_BPS })
}

/** Length of a video file in seconds (NaN if the browser can't tell). */
export function durationOf(file: Blob): Promise<number> {
  return new Promise((res) => {
    const url = URL.createObjectURL(file)
    const v = document.createElement('video')
    v.preload = 'metadata'; v.muted = true
    let settled = false
    const done = (n: number) => { if (settled) return; settled = true; URL.revokeObjectURL(url); res(n) }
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

/**
 * Re-record a picked video at 360p in real time (a 1-minute clip takes about a minute).
 * Pass an AudioContext created during the tap, so the browser lets it play.
 */
export async function shrinkVideo(file: Blob, ctx: AudioContext, onProgress: (p: number) => void): Promise<Blob> {
  const mimeType = recordMime()
  if (!mimeType) throw new Error('unsupported')
  const url = URL.createObjectURL(file)
  const v = document.createElement('video')
  v.src = url; v.playsInline = true; v.preload = 'auto'
  try {
    await new Promise<void>((res, rej) => { v.onloadedmetadata = () => res(); v.onerror = () => rej(new Error('unreadable')); setTimeout(() => rej(new Error('unreadable')), 10000) })
    const w0 = v.videoWidth || 640, h0 = v.videoHeight || 360
    const scale = Math.min(1, 360 / Math.min(w0, h0))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round((w0 * scale) / 2) * 2; canvas.height = Math.round((h0 * scale) / 2) * 2
    const g = canvas.getContext('2d')
    if (!g || !canvas.captureStream) throw new Error('unsupported')
    const stream = canvas.captureStream(24)
    // sound: route the video's audio into the recording only (not the speaker)
    try {
      const src = ctx.createMediaElementSource(v)
      const dest = ctx.createMediaStreamDestination()
      src.connect(dest)
      dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t))
    } catch { v.muted = true }
    const rec = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: VIDEO_BPS, audioBitsPerSecond: AUDIO_BPS })
    const chunks: Blob[] = []
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data) }
    const stopped = new Promise<void>((res) => { rec.onstop = () => res() })
    let raf = 0
    const draw = () => { g.drawImage(v, 0, 0, canvas.width, canvas.height); if (v.duration) onProgress(Math.min(1, v.currentTime / v.duration)); raf = requestAnimationFrame(draw) }
    await ctx.resume().catch(() => {})
    rec.start(1000)
    await v.play()
    draw()
    await new Promise<void>((res) => { v.onended = () => res(); v.onerror = () => res() })
    cancelAnimationFrame(raf)
    rec.stop(); await stopped
    stream.getTracks().forEach((t) => t.stop())
    onProgress(1)
    const out = new Blob(chunks, { type: mimeType.split(';')[0] })
    if (out.size < 1024) throw new Error('unsupported')
    return out
  } finally { URL.revokeObjectURL(url); v.removeAttribute('src'); v.load() }
}

/** Is this picked file already small enough to send as it is? */
export function smallEnough(file: Blob, seconds: number): boolean {
  const mins = Math.max(seconds || 60, 1) / 60
  return file.size <= Math.min(MAX_VIDEO_MB * 1024 * 1024, SMALL_ENOUGH_MB_PER_MIN * 1024 * 1024 * mins + 512 * 1024)
}

export const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0)} MB`
