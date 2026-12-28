<script setup lang="ts">
import { computed } from 'vue'
import type { JayChapter } from '~/data/jayStory'

const props = withDefaults(
  defineProps<{
    chapter: JayChapter
    total?: number
    compact?: boolean
    tail?: boolean
  }>(),
  { total: 0, compact: false, tail: false },
)

defineEmits<{ dismiss: [] }>()

const chapterCount = computed(() => {
  if (!props.total) return ''
  return ` / ${String(props.total).padStart(2, '0')}`
})
</script>

<template>
  <div class="jay-bubble" :class="{ 'is-compact': compact, 'has-tail': tail && !compact }">
    <div class="jay-bubble__head">
      <p class="jay-bubble__eyebrow">
        <span>Ch {{ chapter.number }}{{ chapterCount }}</span>
        <span aria-hidden="true">·</span>
        <span>{{ chapter.eyebrow }}</span>
      </p>
      <button
        type="button"
        class="jay-bubble__close"
        aria-label="Dismiss Jay's chapter note"
        title="Dismiss chapter note"
        @click="$emit('dismiss')"
      >
        <AppIcon name="close" :size="12" />
      </button>
    </div>
    <p class="jay-bubble__text">{{ chapter.dialogue }}</p>
  </div>
</template>

<style scoped>
.jay-bubble {
  position: relative;
  padding: 10px 11px 11px;
  border: 1px solid var(--color-line);
  border-radius: 14px;
  background: linear-gradient(180deg, rgba(22, 31, 40, 0.94), rgba(11, 19, 26, 0.9));
  box-shadow: 0 12px 28px -20px rgba(0, 0, 0, 0.85);
}

.jay-bubble.has-tail::before {
  content: '';
  position: absolute;
  top: -5px;
  left: 20px;
  width: 8px;
  height: 8px;
  border-top: 1px solid var(--color-line);
  border-left: 1px solid var(--color-line);
  background: #161f28;
  transform: rotate(45deg);
}

.jay-bubble__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.jay-bubble__eyebrow {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.13em;
  line-height: 1.3;
  color: var(--color-accent-2);
  text-transform: uppercase;
}

.jay-bubble__close {
  position: relative;
  display: grid;
  width: 26px;
  height: 26px;
  flex: none;
  place-items: center;
  margin: -4px -4px -4px 0;
  border-radius: 999px;
  color: var(--color-faint);
  transition:
    background-color 0.2s ease,
    color 0.2s ease;
}

.jay-bubble__close::after {
  content: '';
  position: absolute;
  inset: -9px;
}

.jay-bubble__close:hover {
  background: rgba(255, 255, 255, 0.06);
  color: var(--color-ink);
}

.jay-bubble__text {
  margin-top: 4px;
  font-size: 12px;
  line-height: 1.55;
  color: var(--color-ink-soft);
}

.jay-bubble.is-compact {
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}

.jay-bubble.is-compact .jay-bubble__head {
  justify-content: flex-start;
  gap: 6px;
}

.jay-bubble.is-compact .jay-bubble__close {
  margin: -5px 0 -5px auto;
}

.jay-bubble.is-compact .jay-bubble__text {
  margin-top: 2px;
  font-size: 11.5px;
  line-height: 1.45;
  color: var(--color-muted);
}
</style>
