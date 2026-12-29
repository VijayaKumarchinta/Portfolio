import { jayChapters } from '~/data/jayStory'
import { useJayJourney } from './useJayJourney'

/**
 * Scroll synchronisation for the journey.
 *
 * GSAP ScrollTrigger is the primary source: a single trigger reports page
 * progress and direction, which are written to the shared journey state.
 * A lightweight window scroll listener is used only if GSAP fails to load.
 * Native browser scrolling is never hijacked.
 */
type TriggerLike = { kill: () => void }

let started = false
let stopFns: Array<() => void> = []
let idleTimer = 0
let frame = 0
let lastY = 0
let disposed = false

function chapterFromScroll(): number {
  if (typeof window === 'undefined') return 0
  const doc = document.documentElement
  if (window.innerHeight + window.scrollY >= doc.scrollHeight - 2) return jayChapters.length - 1
  if (window.scrollY <= 2) return 0
  const marker = window.innerHeight * 0.45
  let current = 0
  jayChapters.forEach((item, index) => {
    item.sectionIds.forEach((sectionId) => {
      const el = document.getElementById(sectionId)
      if (el && el.getBoundingClientRect().top <= marker) current = Math.max(current, index)
    })
  })
  return current
}

function progressFromScroll(): number {
  if (typeof window === 'undefined') return 0
  const doc = document.documentElement
  const max = Math.max(1, doc.scrollHeight - window.innerHeight)
  return Math.min(1, Math.max(0, window.scrollY / max))
}

export async function initJayScrollSync(): Promise<void> {
  if (started || typeof window === 'undefined') return
  started = true
  disposed = false
  stopFns = []

  const { setScroll, setMoving, setReducedMotion } = useJayJourney()

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  setReducedMotion(reduce.matches)
  const onReduce = () => setReducedMotion(reduce.matches)
  reduce.addEventListener('change', onReduce)
  stopFns.push(() => reduce.removeEventListener('change', onReduce))

  const pulseMoving = () => {
    setMoving(true)
    window.clearTimeout(idleTimer)
    idleTimer = window.setTimeout(() => {
      if (!disposed) setMoving(false)
    }, 150)
  }

  const applyPosition = (nextProgress: number, dir: 1 | -1) => {
    setScroll(nextProgress, dir, chapterFromScroll())
  }

  lastY = window.scrollY
  applyPosition(progressFromScroll(), 1)
  setMoving(false)

  let gsapReady = false
  try {
    const [gsapModule, triggerModule] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
    if (disposed) return
    const gsap = gsapModule.gsap ?? gsapModule.default
    const ScrollTrigger = triggerModule.ScrollTrigger ?? triggerModule.default
    if (gsap && ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger)
      const trigger = ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self: { progress: number; direction: number }) => {
          applyPosition(self.progress, self.direction < 0 ? -1 : 1)
          pulseMoving()
        },
        onRefresh: (self: { progress: number }) => {
          applyPosition(self.progress, 1)
          setMoving(false)
        },
      }) as unknown as TriggerLike
      stopFns.push(() => trigger.kill())
      gsapReady = true
    }
  } catch {
    gsapReady = false
  }

  if (!gsapReady) {
    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        if (disposed) return
        const nextY = window.scrollY
        const dir: 1 | -1 = nextY >= lastY ? 1 : -1
        lastY = nextY
        applyPosition(progressFromScroll(), dir)
        pulseMoving()
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    stopFns.push(() => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    })
  } else {
    // Re-sync once fonts and layout settle after hydration.
    const settle = window.setTimeout(() => {
      if (!disposed) applyPosition(progressFromScroll(), 1)
    }, 500)
    stopFns.push(() => window.clearTimeout(settle))
  }
}

export function destroyJayScrollSync(): void {
  if (typeof window === 'undefined') return
  disposed = true
  window.clearTimeout(idleTimer)
  if (frame) window.cancelAnimationFrame(frame)
  frame = 0
  for (const stop of stopFns) stop()
  stopFns = []
  started = false
}
