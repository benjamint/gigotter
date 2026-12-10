import { copyFileSync, existsSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * The built page is also saved as app.html, which vercel.json serves for every app route. On Vercel the
 * original index.html is removed, so "/" goes through /api/page (which adds the page's SEO tags) instead of
 * being served as a plain file. Local builds keep index.html so `vite preview` works as before.
 */
const appShell = (): Plugin => ({
  name: 'gigotter-app-shell',
  apply: 'build',
  closeBundle() {
    const dist = resolve(__dirname, 'dist')
    if (!existsSync(`${dist}/index.html`)) return
    copyFileSync(`${dist}/index.html`, `${dist}/app.html`)
    if (process.env.VERCEL) rmSync(`${dist}/index.html`)
  },
})

export default defineConfig({ plugins: [react(), appShell()] })
