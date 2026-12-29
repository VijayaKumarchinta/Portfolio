<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useJayJourney } from '~/composables/useJayJourney'
import { projectNarration, skillNarration } from '~/data/jayStory'
import { projects } from '~/data/portfolio'

/**
 * Narration panel. Jay is the visual narrator for Vijayakumar, so this panel
 * always speaks in the first person as Vijayakumar.
 *
 * The scene projects Jay's head to viewport pixels and writes the anchor to the
 * shared journey state; this component clamps the panel around that anchor so
 * the words come from where Jay stands. When the visitor focuses a project or a
 * skill group, the panel switches to that item's explanation.
 */
const journey = useJayJourney()
const { anchor, activeChapter, bubbleVisible, totalChapters, skipped, narrationFocus } = journey

type BubbleSide = 'bottom' | 'top' | 'right'

const bubbleEl = ref<HTMLElement | null>(null)
const pos = ref({ left: 0, top: 0, side: 'bottom' as BubbleSide, tail: 50, ready: false })

let frame = 0
let observer: ResizeObserver | null = null

const totalLabel = computed(() => String(totalChapters).padStart(2, '0'))
const visible = computed(() => !skipped.value && anchor.value.ready)

const focusEntry = computed(() => {
  const focus = narrationFocus.value
  if (!focus) return null
  if (focus.kind === 'project') {
    const entry = projectNarration[focus.id]
    if (!entry) return null
    const project = projects.find((item) => item.id === focus.id)
    return {
      key: `project:${focus.id}`,
      heading: entry.heading,
      text: entry.text,
      meta: `Project ${project?.index ?? ''} · ${activeChapter.value.identifier}`,
    }
  }
  const entry = skillNarration[focus.id]
  if (!entry) return null
  return {
    key: `skill:${focus.id}`,
    heading: entry.heading,
    text: entry.text,
    meta: `Skill group ${focus.id} · ${activeChapter.value.identifier}`,
  }
})

const item = computed(
  () =>
    focusEntry.value ?? {
      key: `chapter:${activeChapter.value.id}`,
      heading: activeChapter.value.heading,
      text: activeChapter.value.dialogue,
      meta: `Ch ${activeChapter.value.number} / ${totalLabel.value} · ${activeChapter.value.identifier}`,
    },
)

const bubbleStyle = computed(() => ({
  transform: `translate3d(${pos.value.left}px, ${pos.value.top}px, 0)`,
  '--jay-tail': `${pos.value.tail}px`,
}))

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function place() {
  frame = 0
  const a = anchor.value
  const el = bubbleEl.value
  if (!a.ready || !el) return
  const w = window.innerWidth
  const h = window.innerHeight
  const bw = el.offsetWidth
  const bh = el.offsetHeight
  if (!bw || !bh) return

  let left = 0
  let top = 0
  let side: BubbleSide = 'bottom'
  let tail = 50

  if (w >= 1024) {
    // Desktop: panel floats in the right-hand stage, above Jay's head.
    const stage = Math.min(450, Math.max(300, w * 0.31))
    const minLeft = w - stage + 10
    const maxLeft = w - bw - 14
    left = a.x - bw * 0.5
    left = minLeft <= maxLeft ? clamp(left, minLeft, maxLeft) : clamp(left, 14, Math.max(14, w - bw - 14))
    const minTop = 84
    const maxTop = Math.max(minTop, h - bh - 16)
    top = a.y - bh - 16
    if (top < minTop) {
      top = Math.min(maxTop, a.y + 26)
      side = 'top'
    }
    top = clamp(top, minTop, maxTop)
    tail = clamp(a.x - left, 28, Math.max(28, bw - 28))
  } else {
    // Tablet / phone: panel sits beside Jay inside the bottom 3D strip.
    const band = w < 640 ? 224 : 232
    const bandTop = h - band
    left = a.x - bw - 28
    left = clamp(left, 12, Math.max(12, w - bw - 12))
    top = a.y + 20 - bh
    top = clamp(top, bandTop + 10, Math.max(bandTop + 10, h - bh - 62))
    side = 'right'
    tail = clamp(a.y - top, 28, Math.max(28, bh - 28))
  }

  const next = {
    left: Math.round(left),
    top: Math.round(top),
    side,
    tail: Math.round(tail),
    ready: true,
  }
  const current = pos.value
  if (
    current.ready &&
    current.left === next.left &&
    current.top === next.top &&
    current.side === next.side &&
    current.tail === next.tail
  ) {
    return
  }
  pos.value = next
}

function schedulePlace() {
  if (!frame) {
    frame = window.requestAnimationFrame(place)
  }
}

watch([anchor, () => item.value.key, bubbleVisible], async () => {
  if (!bubbleVisible.value) return
  await nextTick()
  schedulePlace()
})

watch(bubbleEl, (el, prev) => {
  if (prev) observer?.unobserve(prev)
  if (el) {
    observer?.observe(el)
    schedulePlace()
  }
})

function onResize() {
  schedulePlace()
}

onMounted(() => {
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(schedulePlace)
    if (bubbleEl.value) observer.observe(bubbleEl.value)
  }
  window.addEventListener('resize', onResize, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  observer?.disconnect()
  observer = null
  if (frame) window.cancelAnimationFrame(frame)
})
</script>

<template>
  <div v-if="!skipped" class="jay-dialogue-layer">
    <section
      v-if="visible && bubbleVisible"
      ref="bubbleEl"
      class="jay-dialogue"
      :class="[`is-${pos.side}`, { 'is-ready': pos.ready }]"
      :style="bubbleStyle"
      role="note"
      aria-label="Vijayakumar narration"
    >
      <div class="jay-dialogue__head">
        <span class="jay-dialogue__signal" aria-hidden="true" />
        <p class="jay-dialogue__narrator">Vijayakumar <span aria-hidden="true">/</span> Narration</p>
        <button
          type="button"
          class="jay-dialogue__close"
          aria-label="Dismiss narration"
          title="Dismiss narration"
          @click="journey.dismissNote()"
        >
          <AppIcon name="close" :size="12" />
        </button>
      </div>
      <div class="jay-dialogue__body" tabindex="0" aria-live="polite" aria-label="Narration text">
        <div :key="item.key" class="jay-dialogue__content">
          <p class="jay-dialogue__heading">{{ item.heading }}</p>
          <p class="jay-dialogue__text">{{ item.text }}</p>
          <p class="jay-dialogue__meta">{{ item.meta }}</p>
        </div>
      </div>
    </section>

    <button
      v-else-if="visible && !bubbleVisible"
      type="button"
      class="jay-note-toggle"
      @click="journey.showNote()"
    >
      <AppIcon name="note" :size="13" />
      Show narration
    </button>
  </div>
</template>

<style scoped>
.jay-dialogue-layer {
  position: relative;
  z-index: 46;
}

.jay-dialogue {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 46;
  width: min(340px, max(280px, calc(var(--jay-stage, 300px) - 14px)));
  padding: 11px 13px 11px;
  border: 1px solid rgba(236, 224, 204, 0.17);
  border-radius: 14px;
  background: #1c1712;
  box-shadow:
    0 24px 52px -30px rgba(0, 0, 0, 0.92),
    inset 0 1px 0 rgba(255, 255, 255, 0.045);
  opacity: 0;
  pointer-events: none;
  will-change: transform;
  transition:
    opacity 0.25s ease,
    transform 0.12s linear;
}

.jay-dialogue.is-ready {
  opacity: 1;
  pointer-events: auto;
}

/* Tail: points back toward Jay */
.jay-dialogue::after {
  content: '';
  position: absolute;
  width: 10px;
  height: 10px;
  background: #1c1712;
  border: 1px solid rgba(236, 224, 204, 0.17);
}

.jay-dialogue.is-bottom::after {
  bottom: -6px;
  left: var(--jay-tail, 50%);
  border-top: 0;
  border-left: 0;
  transform: translateX(-50%) rotate(45deg);
}

.jay-dialogue.is-top::after {
  top: -6px;
  left: var(--jay-tail, 50%);
  border-right: 0;
  border-bottom: 0;
  transform: translateX(-50%) rotate(45deg);
}

.jay-dialogue.is-right::after {
  top: var(--jay-tail, 50%);
  right: -6px;
  border-bottom: 0;
  border-left: 0;
  transform: translateY(-50%) rotate(45deg);
}

.jay-dialogue__head {
  display: flex;
  align-items: center;
  gap: 7px;
}

.jay-dialogue__signal {
  width: 6px;
  height: 6px;
  flex: none;
  border-radius: 999px;
  background: var(--color-accent);
  box-shadow: 0 0 0 3px rgba(215, 146, 98, 0.16);
}

.jay-dialogue__narrator {
  min-width: 0;
  flex: 1 1 auto;
  overflow: hidden;
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.14em;
  line-height: 1.3;
  color: var(--color-accent);
  text-overflow: ellipsis;
  text-transform: uppercase;
  white-space: nowrap;
}

.jay-dialogue__narrator span {
  color: var(--color-faint);
}

.jay-dialogue__close {
  position: relative;
  display: grid;
  width: 30px;
  height: 30px;
  flex: none;
  place-items: center;
  margin: -8px -8px -8px 0;
  border-radius: 999px;
  color: var(--color-faint);
  transition:
    background-color 0.2s ease,
    color 0.2s ease;
}

.jay-dialogue__close::after {
  content: '';
  position: absolute;
  inset: -7px;
}

.jay-dialogue__close:hover {
  background: rgba(236, 224, 204, 0.08);
  color: var(--color-ink);
}

.jay-dialogue__body {
  margin-top: 5px;
  border-radius: 6px;
}

.jay-dialogue__body:focus-visible {
  outline-offset: 2px;
}

/* Keyed content fades in on every change; the old text is replaced at once so
   the panel can never show stale narration. */
.jay-dialogue__content {
  animation: jay-line-in 0.22s ease both;
}

@keyframes jay-line-in {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.jay-dialogue__heading {
  font-family: var(--font-display);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.28;
  color: var(--color-ink);
}

.jay-dialogue__text {
  margin-top: 4px;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--color-ink-soft);
}

.jay-dialogue__meta {
  margin-top: 8px;
  padding-top: 6px;
  border-top: 1px solid rgba(236, 224, 204, 0.1);
  font-family: var(--font-mono);
  font-size: 8.5px;
  font-weight: 500;
  letter-spacing: 0.11em;
  line-height: 1.4;
  color: var(--color-faint);
  text-transform: uppercase;
}

.jay-note-toggle {
  position: fixed;
  z-index: 46;
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  gap: 6px;
  padding: 0 14px;
  border: 1px solid rgba(236, 224, 204, 0.17);
  border-radius: 999px;
  background: #1c1712;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--color-muted);
  text-transform: uppercase;
  transition:
    border-color 0.2s ease,
    color 0.2s ease;
}

.jay-note-toggle:hover {
  border-color: rgba(215, 146, 98, 0.6);
  color: var(--color-ink);
}

@media (min-width: 1024px) {
  .jay-note-toggle {
    right: 20px;
    bottom: 86px;
  }
}

@media (max-width: 1023.98px) {
  .jay-dialogue {
    display: flex;
    flex-direction: column;
    width: clamp(190px, calc(100vw - 126px), 320px);
    max-height: calc(var(--jay-band, 224px) - 84px);
    padding: 8px 10px 9px;
  }

  .jay-dialogue__body {
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding-right: 3px;
    scrollbar-width: thin;
  }

  .jay-dialogue__heading {
    font-size: 12.5px;
  }

  .jay-dialogue__text {
    margin-top: 2px;
    font-size: 11.5px;
    line-height: 1.48;
  }

  .jay-dialogue__meta {
    display: none;
  }

  .jay-dialogue__close {
    width: 28px;
    height: 28px;
  }

  .jay-note-toggle {
    left: 12px;
    bottom: calc(66px + env(safe-area-inset-bottom, 0px));
  }
}

@media (prefers-reduced-motion: reduce) {
  .jay-dialogue {
    transition: none;
  }

  .jay-dialogue__content {
    animation: none;
  }
}
</style>
