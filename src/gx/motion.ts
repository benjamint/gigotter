import { useEffect, type RefObject } from 'react'

/**
 * The redesign's motion layer, ported from the design file:
 * - `.rv` blocks fade up when they scroll into view (staggered in threes)
 * - `.ill` line drawings draw themselves in
 * - result cards, bar charts and live bars fill when seen
 * New blocks added later (gigs loading, tab switches) are picked up by a MutationObserver.
 * If React re-renders a class name and drops a state class we added, it is put back straight away.
 */
export function useGxMotion(ref: RefObject<HTMLElement | null>, key?: unknown) {
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // one record per kind of motion, since a block can both fade in (.rv) and fill its bars (.result)
    const watched: Record<string, WeakSet<Element>> = { in: new WeakSet(), drawn: new WeakSet(), grown: new WeakSet() }
    const done: Record<string, WeakSet<Element>> = { in: new WeakSet(), drawn: new WeakSet(), grown: new WeakSet() }
    const earn = (el: Element, c: string) => { done[c].add(el); el.classList.add(c) }
    const seen = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { seen.unobserve(e.target); earn(e.target, 'in') }
    }), { threshold: 0.12 })
    const draw = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return
      draw.unobserve(e.target)
      earn(e.target, e.target.classList.contains('ill') ? 'drawn' : 'grown')
    }), { threshold: 0.35 })
    const watch = (el: HTMLElement, io: IntersectionObserver, c: string) => {
      if (done[c].has(el)) { if (!el.classList.contains(c)) el.classList.add(c); return }
      if (watched[c].has(el)) return
      watched[c].add(el)
      if (still) earn(el, c); else io.observe(el)
    }
    const scan = () => {
      let n = 0
      root.querySelectorAll<HTMLElement>('.rv').forEach((el) => {
        if (!watched.in.has(el)) el.style.transitionDelay = `${(n++ % 3) * 0.08}s`
        watch(el, seen, 'in')
      })
      root.querySelectorAll<HTMLElement>('.ill').forEach((el) => {
        if (!watched.drawn.has(el)) el.querySelectorAll('svg *').forEach((s) => s.setAttribute('pathLength', '1'))
        watch(el, draw, 'drawn')
      })
      root.querySelectorAll<HTMLElement>('.result,.bars,.live,.box').forEach((el) => {
        if (el.classList.contains('box') && !el.querySelector('.bars')) return
        if (!el.classList.contains('xgrow')) el.classList.add('xgrow')
        watch(el, draw, 'grown')
      })
    }
    scan()
    let t: number | undefined
    const mo = new MutationObserver(() => { clearTimeout(t); t = window.setTimeout(scan, 20) })
    mo.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] })
    return () => { mo.disconnect(); seen.disconnect(); draw.disconnect(); clearTimeout(t) }
  }, [ref, key])
}
