import { computed, nextTick, ref } from 'vue'
import {
  jayChapters,
  jayStateDurations,
  type JayAnimationState,
  type JayChapter,
  type JayFacing,
} from '~/data/jayStory'

type GsapLike = typeof import('gsap')['gsap']
type ScrollTriggerStatic = typeof import('gsap/ScrollTrigger')['ScrollTrigger']
type TriggerLike = { kill: () => void }

const CHAPTER_MARKER = 0.55
const WALK_DURATION_DESKTOP = 0.9
const WALK_DURATION_COMPACT = 0.7

// Shared, SSR-safe state (initialized on the client by JayJourney).
const chapter = ref(0)
const scrollChapter = ref(0)
const paused = ref(false)
const skipped = ref(false)
const dismissedChapter = ref<number | null>(null)
const reducedMotion = ref(false)
const isMoving = ref(false)
const transientState = ref<JayAnimationState | null>(null)
const facing = ref<JayFacing>('right')
const progress = ref(0)
const positionY = ref(0)

// DOM handles used only on the client.
const trackEl = ref<HTMLElement | null>(null)
const jayEl = ref<HTMLElement | null>(null)
let waypoints: number[] = []

let initialized = false
let disposed = false
let gsapLib: GsapLike | null = null
let scrollTriggerLib: ScrollTriggerStatic | null = null
let activeTween: TriggerLike | null = null
let triggers: TriggerLike[] = []
let reduceQuery: MediaQueryList | null = null
let resizeObserver: ResizeObserver | null = null
let timers: number[] = []
let arrivalToken = 0
let resizeFrame = 0
let scrollFrame = 0
let useFallbackScroll = false

const activeChapter = computed<JayChapter>(() => jayChapters[chapter.value] ?? jayChapters[0]!)
const totalChapters = jayChapters.length
const bubbleVisible = computed(() => !skipped.value && dismissedChapter.value !== chapter.value)
const animationState = computed<JayAnimationState>(() => {
  if (reducedMotion.value || paused.value || skipped.value) return 'idle'
  if (isMoving.value) return 'walk'
  return transientState.value ?? 'idle'
})

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function progressFor(index: number): number {
  return totalChapters > 1 ? clamp(index / (totalChapters - 1), 0, 1) : 0
}

function currentLastIndex(): number {
  return Math.max(0, totalChapters - 1)
}

function setRootClass() {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('jay-skipped', skipped.value)
}

function detectChapterFromScroll(): number {
  if (typeof window === 'undefined') return 0
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
    return currentLastIndex()
  }
  const marker = window.innerHeight * CHAPTER_MARKER
  let current = 0
  jayChapters.forEach((item, index) => {
    const el = document.getElementById(item.primarySectionId)
    if (el && el.getBoundingClientRect().top <= marker) current = index
  })
  return current
}

function hasVisibleTrack(): boolean {
  const track = trackEl.value
  if (!track) return false
  return track.getBoundingClientRect().height > 80
}

function measureWaypoints(): number[] {
  const track = trackEl.value
  const jay = jayEl.value
  if (!track || !jay) return []
  if (!hasVisibleTrack()) return []
  const trackRect = track.getBoundingClientRect()
  const nodes = Array.from(track.querySelectorAll<HTMLElement>('[data-jay-milestone-node]'))
  if (nodes.length !== totalChapters) return []
  const jayHeight = jay.offsetHeight || 52
  const maxTop = Math.max(0, track.clientHeight - jayHeight)
  return nodes.map((node) => {
    const rect = node.getBoundingClientRect()
    const center = rect.top + rect.height / 2 - trackRect.top
    return clamp(center - jayHeight / 2, 0, maxTop)
  })
}

function positionForProgress(value: number): number {
  if (waypoints.length !== totalChapters) return 0
  const scaled = clamp(value, 0, 1) * (totalChapters - 1)
  const lower = Math.floor(scaled)
  const upper = Math.min(totalChapters - 1, Math.ceil(scaled))
  const mix = scaled - lower
  const from = waypoints[lower] ?? 0
  const to = waypoints[upper] ?? from
  return from + (to - from) * mix
}

function applyPosition() {
  positionY.value = positionForProgress(progress.value)
}

function syncWaypoints() {
  waypoints = measureWaypoints()
  applyPosition()
}

function clearPendingAnimation() {
  arrivalToken += 1
  for (const id of timers) window.clearTimeout(id)
  timers = []
  if (activeTween) {
    activeTween.kill()
    activeTween = null
  }
  isMoving.value = false
  transientState.value = null
}

function scheduleArrival(index: number) {
  transientState.value = null
  if (reducedMotion.value || skipped.value || paused.value) return
  const states = jayChapters[index]?.arrivalStates ?? []
  if (!states.length) return

  const token = ++arrivalToken
  let delay = 0
  for (const state of states) {
    const duration = jayStateDurations[state]
    const startTimer = window.setTimeout(() => {
      if (disposed || token !== arrivalToken || skipped.value || paused.value) return
      transientState.value = state
    }, delay)
    timers.push(startTimer)
    delay += duration
  }

  const endTimer = window.setTimeout(() => {
    if (disposed || token !== arrivalToken) return
    transientState.value = null
  }, delay + 20)
  timers.push(endTimer)
}

function transitionToChapter(index: number) {
  const previous = chapter.value
  if (index === previous) return

  clearPendingAnimation()
  facing.value = index > previous ? 'right' : 'left'
  chapter.value = index
  dismissedChapter.value = null

  const target = progressFor(index)

  if (reducedMotion.value) {
    progress.value = target
    syncWaypoints()
    return
  }

  isMoving.value = true
  const finish = () => {
    activeTween = null
    isMoving.value = false
    progress.value = target
    syncWaypoints()
    scheduleArrival(index)
  }

  if (!gsapLib) {
    const id = window.setTimeout(finish, 450)
    timers.push(id)
    return
  }

  waypoints = measureWaypoints()
  const proxy = { value: progress.value }
  activeTween = gsapLib.to(proxy, {
    value: target,
    duration: hasVisibleTrack() ? WALK_DURATION_DESKTOP : WALK_DURATION_COMPACT,
    ease: 'power2.out',
    onUpdate: () => {
      progress.value = proxy.value
      applyPosition()
    },
    onComplete: finish,
  })
}

function setScrollChapter(index: number) {
  if (disposed) return
  const safeIndex = clamp(index, 0, currentLastIndex())
  if (safeIndex === scrollChapter.value) return
  scrollChapter.value = safeIndex
  if (skipped.value || paused.value) return
  transitionToChapter(safeIndex)
}

function handleScrollEdge() {
  if (typeof window === 'undefined') return
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
  if (atBottom) {
    setScrollChapter(currentLastIndex())
  } else if (window.scrollY <= 2) {
    setScrollChapter(0)
  }
  if (useFallbackScroll) setScrollChapter(detectChapterFromScroll())
}

function onWindowScroll() {
  if (scrollFrame) return
  scrollFrame = window.requestAnimationFrame(() => {
    scrollFrame = 0
    handleScrollEdge()
  })
}

function onWindowResize() {
  if (resizeFrame) return
  resizeFrame = window.requestAnimationFrame(() => {
    resizeFrame = 0
    syncWaypoints()
  })
}

function onReduceChange() {
  if (!reduceQuery) return
  reducedMotion.value = reduceQuery.matches
  if (reducedMotion.value) {
    clearPendingAnimation()
    if (!skipped.value) {
      const index = paused.value ? chapter.value : scrollChapter.value
      facing.value = index > chapter.value ? 'right' : index < chapter.value ? 'left' : facing.value
      chapter.value = index
      dismissedChapter.value = null
      progress.value = progressFor(index)
      syncWaypoints()
    }
  }
}

function registerTrack(el: HTMLElement | null) {
  trackEl.value = el
  if (!initialized) return
  waypoints = measureWaypoints()
  applyPosition()
}

function registerJay(el: HTMLElement | null) {
  jayEl.value = el
  if (!initialized) return
  syncWaypoints()
}

async function initJayJourney(): Promise<void> {
  if (initialized || typeof window === 'undefined') return
  initialized = true
  disposed = false
  useFallbackScroll = false

  reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  reducedMotion.value = reduceQuery.matches
  reduceQuery.addEventListener('change', onReduceChange)

  paused.value = false
  skipped.value = false
  dismissedChapter.value = null
  isMoving.value = false
  transientState.value = null
  facing.value = 'right'
  setRootClass()

  scrollChapter.value = detectChapterFromScroll()
  chapter.value = scrollChapter.value
  progress.value = progressFor(chapter.value)
  positionY.value = 0

  window.addEventListener('resize', onWindowResize, { passive: true })
  window.addEventListener('scroll', onWindowScroll, { passive: true })

  await nextTick()
  syncWaypoints()

  if (typeof ResizeObserver !== 'undefined' && trackEl.value) {
    resizeObserver = new ResizeObserver(() => {
      if (disposed) return
      waypoints = measureWaypoints()
      applyPosition()
    })
    resizeObserver.observe(trackEl.value)
  }

  if (!reducedMotion.value) scheduleArrival(chapter.value)

  try {
    const [gsapModule, triggerModule] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
    if (disposed) return
    const gsap = gsapModule.gsap ?? gsapModule.default
    const ScrollTrigger = triggerModule.ScrollTrigger ?? triggerModule.default
    if (!gsap || !ScrollTrigger) {
      useFallbackScroll = true
      return
    }
    gsap.registerPlugin(ScrollTrigger)
    gsapLib = gsap
    scrollTriggerLib = ScrollTrigger

    const seen = new Set<string>()
    jayChapters.forEach((item, chapterIndex) => {
      item.sectionIds.forEach((sectionId) => {
        if (seen.has(sectionId)) return
        seen.add(sectionId)
        const el = document.getElementById(sectionId)
        if (!el) return
        triggers.push(
          ScrollTrigger.create({
            trigger: el,
            start: `top ${Math.round(CHAPTER_MARKER * 100)}%`,
            end: `bottom ${Math.round(CHAPTER_MARKER * 100)}%`,
            onEnter: () => setScrollChapter(chapterIndex),
            onEnterBack: () => setScrollChapter(chapterIndex),
          }),
        )
      })
    })
  } catch {
    // Chapter detection still works with the lightweight scroll fallback.
    useFallbackScroll = true
  }
}

function destroyJayJourney() {
  if (typeof window === 'undefined') return
  disposed = true
  initialized = false
  clearPendingAnimation()
  for (const trigger of triggers) trigger.kill()
  triggers = []
  activeTween = null
  gsapLib = null
  scrollTriggerLib = null
  waypoints = []

  window.removeEventListener('resize', onWindowResize)
  window.removeEventListener('scroll', onWindowScroll)
  if (resizeFrame) window.cancelAnimationFrame(resizeFrame)
  if (scrollFrame) window.cancelAnimationFrame(scrollFrame)
  resizeFrame = 0
  scrollFrame = 0

  resizeObserver?.disconnect()
  resizeObserver = null
  reduceQuery?.removeEventListener('change', onReduceChange)
  reduceQuery = null

  trackEl.value = null
  jayEl.value = null
  skipped.value = false
  paused.value = false
  dismissedChapter.value = null
  isMoving.value = false
  transientState.value = null
  if (typeof document !== 'undefined') document.documentElement.classList.remove('jay-skipped')
}

function pauseJay() {
  if (paused.value || skipped.value) return
  paused.value = true
  clearPendingAnimation()
  progress.value = progressFor(chapter.value)
  syncWaypoints()
}

function resumeJay() {
  if (!paused.value) return
  paused.value = false
  if (skipped.value) return
  if (scrollChapter.value !== chapter.value) {
    transitionToChapter(scrollChapter.value)
  } else if (!reducedMotion.value) {
    scheduleArrival(chapter.value)
  }
}

function skipJay() {
  if (skipped.value) return
  skipped.value = true
  paused.value = false
  clearPendingAnimation()
  setRootClass()
  void nextTick(() => {
    scrollTriggerLib?.refresh()
    syncWaypoints()
  })
}

function restartJay() {
  const restoring = skipped.value
  skipped.value = false
  paused.value = false
  dismissedChapter.value = null
  clearPendingAnimation()
  setRootClass()

  const index = restoring || scrollChapter.value !== chapter.value ? detectChapterFromScroll() : chapter.value
  if (index !== chapter.value) facing.value = index > chapter.value ? 'right' : 'left'
  scrollChapter.value = index
  chapter.value = index
  progress.value = progressFor(index)

  void nextTick(() => {
    scrollTriggerLib?.refresh()
    syncWaypoints()
    if (!reducedMotion.value) scheduleArrival(index)
  })
}

function dismissNote() {
  dismissedChapter.value = chapter.value
}

function showNote() {
  dismissedChapter.value = null
}

export function useJayJourney() {
  return {
    chapter,
    scrollChapter,
    totalChapters,
    activeChapter,
    paused,
    skipped,
    reducedMotion,
    isMoving,
    animationState,
    facing,
    progress,
    positionY,
    bubbleVisible,
    registerTrack,
    registerJay,
    initJayJourney,
    destroyJayJourney,
    pauseJay,
    resumeJay,
    skipJay,
    restartJay,
    dismissNote,
    showNote,
  }
}
