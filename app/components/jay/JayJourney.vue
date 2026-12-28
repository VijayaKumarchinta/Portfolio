<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import JayCharacter from '~/components/jay/JayCharacter.vue'
import JayControls from '~/components/jay/JayControls.vue'
import JayMilestone from '~/components/jay/JayMilestone.vue'
import JayPath from '~/components/jay/JayPath.vue'
import JaySpeechBubble from '~/components/jay/JaySpeechBubble.vue'
import { useJayJourney } from '~/composables/useJayJourney'
import { jayChapters } from '~/data/jayStory'

const {
  chapter,
  totalChapters,
  activeChapter,
  paused,
  skipped,
  reducedMotion,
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
} = useJayJourney()

const trackRef = ref<HTMLElement | null>(null)
const jayRef = ref<HTMLElement | null>(null)
const totalLabel = computed(() => String(totalChapters).padStart(2, '0'))

onMounted(() => {
  registerTrack(trackRef.value)
  registerJay(jayRef.value)
  void initJayJourney()
})

onBeforeUnmount(() => {
  destroyJayJourney()
})
</script>

<template>
  <aside v-show="!skipped" class="jay-journey" aria-label="Jay guided portfolio tour">
    <!-- Desktop reading rail (1280px and wider) -->
    <div class="jay-rail">
      <div class="jay-rail__head">
        <p class="jay-rail__kicker">
          <span class="jay-rail__signal" aria-hidden="true" />
          Jay / Field guide
        </p>
        <p class="jay-rail__count" aria-hidden="true">{{ activeChapter.number }} / {{ totalLabel }}</p>
      </div>

      <div ref="trackRef" class="jay-track">
        <JayPath :progress="progress" />
        <ol class="jay-milestones" aria-label="Tour chapters">
          <li v-for="(item, index) in jayChapters" :key="item.id" class="jay-milestones__item">
            <JayMilestone :chapter="item" :active="index === chapter" :reached="index <= chapter" />
          </li>
        </ol>
        <div ref="jayRef" class="jay-walker" :style="{ transform: `translate3d(0, ${positionY}px, 0)` }">
          <JayCharacter
            :state="animationState"
            :facing="facing"
            :paused="paused"
            :reduced-motion="reducedMotion"
          />
        </div>
      </div>

      <div class="jay-rail__note">
        <JaySpeechBubble
          v-if="bubbleVisible"
          :chapter="activeChapter"
          :total="totalChapters"
          tail
          @dismiss="dismissNote"
        />
        <div v-else class="jay-hidden-note">
          <p class="jay-hidden-note__label">Chapter note hidden</p>
          <button type="button" class="jay-note-btn" @click="showNote">
            <AppIcon name="note" :size="13" />
            Show chapter note
          </button>
        </div>
      </div>

      <JayControls
        :paused="paused"
        @pause="pauseJay"
        @resume="resumeJay"
        @restart="restartJay"
        @skip="skipJay"
      />
    </div>

    <!-- Tablet and mobile compact dock (below 1280px) -->
    <div class="jay-dock">
      <JayPath compact :progress="progress" />
      <JayCharacter
        :state="animationState"
        :facing="facing"
        :paused="paused"
        :reduced-motion="reducedMotion"
      />
      <div class="jay-dock__copy">
        <JaySpeechBubble
          v-if="bubbleVisible"
          :chapter="activeChapter"
          :total="totalChapters"
          compact
          @dismiss="dismissNote"
        />
        <template v-else>
          <p class="jay-dock__eyebrow">Ch {{ activeChapter.number }} / {{ totalLabel }} · {{ activeChapter.eyebrow }}</p>
          <button type="button" class="jay-note-btn" @click="showNote">
            <AppIcon name="note" :size="12" />
            Show note
          </button>
        </template>
      </div>
      <JayControls
        compact
        :paused="paused"
        @pause="pauseJay"
        @resume="resumeJay"
        @restart="restartJay"
        @skip="skipJay"
      />
    </div>
  </aside>
</template>

<style scoped>
.jay-journey {
  position: static;
}

.jay-rail,
.jay-dock {
  display: none;
}

.jay-note-btn {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  gap: 6px;
  padding: 0 12px;
  border: 1px solid var(--color-line);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.025);
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-muted);
  transition:
    border-color 0.2s ease,
    color 0.2s ease;
}

.jay-note-btn:hover {
  border-color: rgba(127, 166, 126, 0.85);
  color: var(--color-ink);
}

@media (min-width: 1280px) {
  .jay-rail {
    position: fixed;
    top: 96px;
    right: 20px;
    z-index: 40;
    display: flex;
    width: 224px;
    height: calc(100dvh - 116px);
    flex-direction: column;
    gap: 10px;
    padding: 12px;
    overflow-y: auto;
    overscroll-behavior: contain;
    border: 1px solid var(--color-line);
    border-radius: 18px;
    background: linear-gradient(180deg, rgba(22, 31, 40, 0.94), rgba(11, 19, 26, 0.97));
    box-shadow: 0 22px 60px -30px rgba(0, 0, 0, 0.9);
    backdrop-filter: blur(10px);
    scrollbar-width: thin;
    scrollbar-color: rgba(206, 216, 205, 0.22) transparent;
  }

  .jay-rail__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .jay-rail__kicker {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-family: var(--font-mono);
    font-size: 9px;
    font-weight: 500;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-accent-2);
  }

  .jay-rail__signal {
    width: 6px;
    height: 6px;
    flex: none;
    border-radius: 999px;
    background: #9fe870;
    box-shadow: 0 0 0 3px rgba(159, 232, 112, 0.12);
  }

  .jay-rail__count {
    font-family: var(--font-mono);
    font-size: 9px;
    letter-spacing: 0.1em;
    color: var(--color-faint);
  }

  .jay-track {
    position: relative;
    flex: 1 1 auto;
    min-height: 280px;
    /* 26px top and bottom leaves room for Jay to center on the first and last nodes. */
    padding: 26px 0;
  }

  .jay-milestones {
    display: flex;
    height: 100%;
    margin: 0;
    padding: 0;
    flex-direction: column;
    justify-content: space-between;
    list-style: none;
  }

  .jay-milestones__item {
    display: flex;
    margin: 0;
    padding: 0;
  }

  .jay-walker {
    position: absolute;
    top: 0;
    left: 4px;
    z-index: 2;
    width: 44px;
    height: 52px;
    pointer-events: none;
    will-change: transform;
  }

  .jay-rail__note {
    min-height: 108px;
  }

  .jay-hidden-note {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    padding: 6px 2px;
  }

  .jay-hidden-note__label {
    font-family: var(--font-mono);
    font-size: 9px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--color-faint);
  }
}

@media (max-width: 1279.98px) {
  .jay-dock {
    position: fixed;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 45;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 12px calc(8px + env(safe-area-inset-bottom, 0px));
    border-top: 1px solid var(--color-line);
    background: rgba(11, 19, 26, 0.97);
    box-shadow: 0 -14px 36px -22px rgba(0, 0, 0, 0.9);
    backdrop-filter: blur(10px);
  }

  .jay-dock__copy {
    min-width: 0;
    flex: 1 1 auto;
  }

  .jay-dock__eyebrow {
    font-family: var(--font-mono);
    font-size: 9px;
    font-weight: 500;
    letter-spacing: 0.12em;
    line-height: 1.3;
    text-transform: uppercase;
    color: var(--color-accent-2);
  }

  .jay-dock__copy :deep(.jay-note-btn) {
    margin-top: 4px;
  }
}

@media (min-width: 640px) and (max-width: 1279.98px) {
  .jay-dock {
    gap: 14px;
    padding: 8px 24px calc(8px + env(safe-area-inset-bottom, 0px));
  }
}

@media (max-width: 639.98px) {
  .jay-dock {
    gap: 8px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .jay-note-btn {
    transition: none;
  }
}
</style>
