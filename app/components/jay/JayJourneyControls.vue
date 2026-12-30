<script setup lang="ts">
import { computed } from 'vue'
import { useJayJourney } from '~/composables/useJayJourney'

const journey = useJayJourney()
const { activeChapter, totalChapters, paused, progress } = journey

const totalLabel = computed(() => String(totalChapters).padStart(2, '0'))
const percent = computed(() => Math.round(progress.value * 100))
const pauseLabel = computed(() => (paused.value ? 'Resume Jay' : 'Pause Jay'))

function togglePause() {
  if (paused.value) journey.resumeJay()
  else journey.pauseJay()
}
</script>

<template>
  <div class="jay-hud" role="group" aria-label="Jay journey controls">
    <div class="jay-hud__meta">
      <span class="jay-hud__count">Ch {{ activeChapter.number }} / {{ totalLabel }}</span>
      <span class="jay-hud__bar" aria-hidden="true">
        <span class="jay-hud__bar-fill" :style="{ transform: `scaleX(${progress})` }" />
      </span>
      <span class="sr-only">Journey progress {{ percent }} percent</span>
    </div>
    <div class="jay-hud__buttons">
      <button
        type="button"
        class="jay-hud__btn is-primary"
        :aria-label="pauseLabel"
        :title="pauseLabel"
        :aria-pressed="paused"
        @click="togglePause"
      >
        <AppIcon :name="paused ? 'play' : 'pause'" :size="14" />
        <span class="sr-only">{{ paused ? 'Resume' : 'Pause' }}</span>
      </button>
      <button
        type="button"
        class="jay-hud__btn"
        aria-label="Restart Jay at the current chapter"
        title="Restart Jay"
        @click="journey.restartJay()"
      >
        <AppIcon name="restart" :size="13" />
        <span class="sr-only">Restart</span>
      </button>
      <button
        type="button"
        class="jay-hud__btn"
        aria-label="Hide Jay and use the page without the 3D guide"
        title="Hide Jay"
        @click="journey.skipJay()"
      >
        <AppIcon name="skip" :size="13" />
        <span class="sr-only">Hide Jay</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.jay-hud {
  position: fixed;
  z-index: 47;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 5px 5px 5px 12px;
  border: 1px solid rgba(236, 224, 204, 0.22);
  border-radius: 999px;
  background: rgba(24, 20, 16, 0.94);
  color: #f3ede2;
  box-shadow: 0 16px 40px -26px rgba(0, 0, 0, 0.9);
  --color-ink: #f3ede2;
  --color-muted: #d2c7b6;
  --color-accent: #e0a170;
  --color-accent-2: #b4c4ae;
}

.jay-hud__meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.jay-hud__count {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: #e6c3a1;
  text-transform: uppercase;
  white-space: nowrap;
}

.jay-hud__bar {
  display: block;
  width: 58px;
  height: 4px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(206, 216, 205, 0.14);
}

.jay-hud__bar-fill {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(143, 180, 171, 0.85), var(--color-accent));
  transform-origin: left center;
  transition: transform 0.12s linear;
}

.jay-hud__buttons {
  display: flex;
  align-items: center;
  gap: 2px;
}

.jay-hud__btn {
  display: inline-flex;
  width: 40px;
  height: 40px;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  color: #d6cbb9;
  transition:
    background-color 0.2s ease,
    color 0.2s ease;
}

.jay-hud__btn:hover {
  background: rgba(224, 161, 112, 0.2);
  color: #ffffff;
}

.jay-hud__btn.is-primary {
  color: #f6efe2;
}

.jay-hud__btn[aria-pressed='true'] {
  background: rgba(215, 146, 98, 0.2);
  color: #f3d2b3;
}

@media (min-width: 1024px) {
  .jay-hud {
    right: 20px;
    bottom: 20px;
  }
}

@media (max-width: 1023.98px) {
  .jay-hud {
    left: 12px;
    bottom: calc(10px + env(safe-area-inset-bottom, 0px));
    gap: 4px;
    padding: 3px;
  }

  .jay-hud__meta {
    padding-left: 9px;
  }

  .jay-hud__bar {
    display: none;
  }
}

@media (max-width: 399.98px) {
  .jay-hud__count {
    display: none;
  }

  .jay-hud__meta {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .jay-hud__bar-fill,
  .jay-hud__btn {
    transition: none;
  }
}
</style>
