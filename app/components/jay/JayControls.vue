<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ paused: boolean; compact?: boolean }>(), { compact: false })
const emit = defineEmits<{
  pause: []
  resume: []
  restart: []
  skip: []
}>()

const pauseLabel = computed(() => (props.paused ? "Resume Jay's guidance" : "Pause Jay's guidance"))

function togglePause() {
  if (props.paused) emit('resume')
  else emit('pause')
}
</script>

<template>
  <div class="jay-controls" :class="{ 'is-compact': compact }" role="group" aria-label="Jay guide controls">
    <button
      type="button"
      class="jay-control jay-control--toggle"
      :aria-label="pauseLabel"
      :title="pauseLabel"
      @click="togglePause"
    >
      <AppIcon :name="paused ? 'play' : 'pause'" :size="14" />
      <span :class="{ 'sr-only': compact }">{{ paused ? 'Resume' : 'Pause' }}</span>
    </button>
    <button
      type="button"
      class="jay-control jay-control--restart"
      aria-label="Restart Jay at this chapter and show the note again"
      title="Restart Jay at this chapter"
      @click="emit('restart')"
    >
      <AppIcon name="restart" :size="13" />
      <span :class="{ 'sr-only': compact }">Restart</span>
    </button>
    <button
      type="button"
      class="jay-control jay-control--quiet"
      aria-label="Skip Jay's guidance"
      title="Skip Jay's guidance"
      @click="emit('skip')"
    >
      <AppIcon name="skip" :size="13" />
      <span :class="{ 'sr-only': compact }">Skip</span>
    </button>
  </div>
</template>

<style scoped>
.jay-controls {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.jay-controls:not(.is-compact) .jay-control--toggle {
  grid-column: 1 / -1;
}

.jay-controls.is-compact {
  display: flex;
  flex: none;
  align-items: center;
  gap: 4px;
}

.jay-control {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0 10px;
  border: 1px solid var(--color-line);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.025);
  color: var(--color-muted);
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease,
    color 0.2s ease;
}

.jay-control:hover {
  border-color: rgba(127, 166, 126, 0.85);
  background: rgba(127, 166, 126, 0.08);
  color: var(--color-ink);
}

.jay-control--toggle {
  border-color: rgba(127, 166, 126, 0.45);
  color: var(--color-ink);
}

.jay-control--quiet {
  color: var(--color-faint);
}

.jay-controls.is-compact .jay-control {
  width: 44px;
  flex: none;
  padding: 0;
  border-radius: 999px;
}

/* Restart is optional in the compact dock and hidden on narrow phones. */
.jay-controls.is-compact .jay-control--restart {
  display: none;
}

@media (min-width: 640px) {
  .jay-controls.is-compact .jay-control--restart {
    display: inline-flex;
  }
}
</style>
