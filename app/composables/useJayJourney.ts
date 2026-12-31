import { computed, ref } from 'vue'
import { jayChapters, type JayAnimationState } from '~/data/jayStory'

export type JayRenderStatus = 'loading' | 'ready' | 'failed'

/** Context item that Jay is currently explaining (a project or a skill group). */
export interface NarrationFocus {
  kind: 'project' | 'skill'
  id: string
}

/**
 * Single journey state shared by the header, scroll sync, 3D scene and UI.
 *
 * Source of truth for progress and direction is the page scroll position
 * (written by useJayScrollSync). The 3D scene reads this state and never keeps
 * its own competing chapter logic.
 */
const progress = ref(0)
const direction = ref<1 | -1>(1)
const moving = ref(false)
const chapter = ref(0)
const scrollChapter = ref(0)
const paused = ref(false)
const skipped = ref(false)
const reducedMotion = ref(false)
const renderStatus = ref<JayRenderStatus>('loading')
const animationState = ref<JayAnimationState>('idle')
const anchor = ref({ x: 0, y: 0, ready: false })
const dismissedChapter = ref<number | null>(null)
const narrationFocus = ref<NarrationFocus | null>(null)
const exhibitSelection = ref<{ id: string; chapterId?: string } | null>(null)

const totalChapters = jayChapters.length
const activeChapter = computed(() => jayChapters[chapter.value] ?? jayChapters[0]!)
const bubbleVisible = computed(() => dismissedChapter.value !== chapter.value)
const fallback = computed(() => renderStatus.value === 'failed')

function toggleDocumentClass() {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('jay-skipped', skipped.value)
}

function setScroll(nextProgress: number, nextDirection: 1 | -1, nextChapter: number) {
  progress.value = Math.min(1, Math.max(0, nextProgress))
  direction.value = nextDirection
  scrollChapter.value = Math.min(totalChapters - 1, Math.max(0, nextChapter))
  if (paused.value) return
  if (scrollChapter.value !== chapter.value) {
    chapter.value = scrollChapter.value
    dismissedChapter.value = null
    narrationFocus.value = null
  }
}

function setNarrationFocus(kind: NarrationFocus['kind'], id: string) {
  const current = narrationFocus.value
  if (current && current.kind === kind && current.id === id) return
  narrationFocus.value = { kind, id }
}

function clearNarrationFocus(kind?: NarrationFocus['kind'], id?: string) {
  const current = narrationFocus.value
  if (!current) return
  if (kind && (current.kind !== kind || current.id !== id)) return
  narrationFocus.value = null
}

function setMoving(value: boolean) {
  if (moving.value !== value) moving.value = value
}

function setReducedMotion(value: boolean) {
  reducedMotion.value = value
}

function setRenderStatus(value: JayRenderStatus) {
  renderStatus.value = value
}

function setAnimationState(state: JayAnimationState) {
  if (animationState.value !== state) animationState.value = state
}

function setAnchor(x: number, y: number) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return
  const current = anchor.value
  if (current.ready && Math.abs(current.x - x) < 0.5 && Math.abs(current.y - y) < 0.5) return
  anchor.value = { x, y, ready: true }
}

function clearAnchor() {
  if (anchor.value.ready) anchor.value = { x: 0, y: 0, ready: false }
}

function pauseJay() {
  if (paused.value || skipped.value) return
  paused.value = true
  moving.value = false
}

function resumeJay() {
  if (!paused.value) return
  paused.value = false
  if (scrollChapter.value !== chapter.value) {
    chapter.value = scrollChapter.value
    dismissedChapter.value = null
    narrationFocus.value = null
  }
}

function skipJay() {
  if (skipped.value) return
  skipped.value = true
  paused.value = false
  moving.value = false
  narrationFocus.value = null
  clearAnchor()
  toggleDocumentClass()
}

function restartJay() {
  // The scene only reloads when it was hidden; otherwise it keeps running.
  const remount = skipped.value
  skipped.value = false
  paused.value = false
  moving.value = false
  dismissedChapter.value = null
  narrationFocus.value = null
  exhibitSelection.value = null
  chapter.value = scrollChapter.value
  if (remount) renderStatus.value = 'loading'
  clearAnchor()
  toggleDocumentClass()
}

function dismissNote() {
  dismissedChapter.value = chapter.value
}

function showNote() {
  dismissedChapter.value = null
}

function selectExhibit(id: string, chapterId?: string) {
  if (!exhibitSelection.value || exhibitSelection.value.id !== id) {
    exhibitSelection.value = { id, chapterId }
  }
}

function releaseExhibit() {
  exhibitSelection.value = null
}

export function useJayJourney() {
  return {
    progress,
    direction,
    moving,
    chapter,
    scrollChapter,
    totalChapters,
    activeChapter,
    paused,
    skipped,
    reducedMotion,
    renderStatus,
    fallback,
    animationState,
    anchor,
    bubbleVisible,
    narrationFocus,
    setScroll,
    setMoving,
    setReducedMotion,
    setRenderStatus,
    setAnimationState,
    setAnchor,
    clearAnchor,
    pauseJay,
    resumeJay,
    skipJay,
    restartJay,
    dismissNote,
    showNote,
      setNarrationFocus,
  clearNarrationFocus,
  selectExhibit,
  releaseExhibit,
  exhibitSelection,
}
}
