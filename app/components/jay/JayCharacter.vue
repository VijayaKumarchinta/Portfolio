<script setup lang="ts">
import { computed } from 'vue'
import idleSheet from '~/assets/jay/jay-idle.png'
import walkSheet from '~/assets/jay/jay-walk.png'
import curiousSheet from '~/assets/jay/jay-curious.png'
import pointingSheet from '~/assets/jay/jay-pointing.png'
import waveSheet from '~/assets/jay/jay-wave.png'
import celebrateSheet from '~/assets/jay/jay-celebrate.png'
import { jayStateLabels, type JayAnimationState, type JayFacing } from '~/data/jayStory'

const props = withDefaults(
  defineProps<{
    state: JayAnimationState
    facing?: JayFacing
    paused?: boolean
    reducedMotion?: boolean
  }>(),
  { facing: 'right', paused: false, reducedMotion: false },
)

const sheets: Record<JayAnimationState, string> = {
  idle: idleSheet,
  walk: walkSheet,
  curious: curiousSheet,
  pointing: pointingSheet,
  wave: waveSheet,
  celebrate: celebrateSheet,
}

const frameCounts: Record<JayAnimationState, number> = {
  idle: 8,
  walk: 4,
  curious: 4,
  pointing: 4,
  wave: 4,
  celebrate: 4,
}

const durations: Record<JayAnimationState, string> = {
  idle: '2.2s',
  walk: '0.56s',
  curious: '0.72s',
  pointing: '0.82s',
  wave: '0.92s',
  celebrate: '1.08s',
}

const spriteStyle = computed(() => ({
  backgroundImage: `url(${sheets[props.state]})`,
  backgroundSize: `${frameCounts[props.state] * 100}% 100%`,
  animationDuration: durations[props.state],
  animationTimingFunction: `steps(${frameCounts[props.state]})`,
}))

const label = computed(() => jayStateLabels[props.state])
</script>

<template>
  <span
    class="jay-sprite"
    :class="{
      'is-paused': paused,
      'is-reduced': reducedMotion,
      'is-facing-left': facing === 'left',
    }"
    :style="spriteStyle"
    role="img"
    :aria-label="label"
  />
</template>

<style scoped>
.jay-sprite {
  display: block;
  width: 44px;
  height: 52px;
  flex: none;
  background-repeat: no-repeat;
  background-position: 0 0;
  image-rendering: pixelated;
  -ms-interpolation-mode: nearest-neighbor;
  animation-name: jay-frames;
  animation-iteration-count: infinite;
  will-change: background-position;
}

.jay-sprite.is-facing-left {
  transform: scaleX(-1);
  transform-origin: center;
}

.jay-sprite.is-paused,
.jay-sprite.is-reduced {
  animation: none;
  background-position-x: 0%;
  will-change: auto;
}

@keyframes jay-frames {
  from {
    background-position-x: 0%;
  }
  to {
    background-position-x: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .jay-sprite {
    animation: none;
    background-position-x: 0%;
    will-change: auto;
  }
}
</style>
