<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ progress: number; compact?: boolean }>(), { compact: false })
const percent = computed(() => `${Math.round(Math.min(1, Math.max(0, props.progress)) * 100)}%`)
</script>

<template>
  <div v-if="compact" class="jay-path-compact" aria-hidden="true">
    <span class="jay-path-compact__fill" :style="{ width: percent }" />
  </div>
  <div v-else class="jay-path" aria-hidden="true">
    <span class="jay-path__fill" :style="{ height: percent }" />
  </div>
</template>

<style scoped>
.jay-path {
  position: absolute;
  top: 48px;
  bottom: 48px;
  left: 26px;
  width: 2px;
  border-radius: 999px;
  pointer-events: none;
  background-color: rgba(84, 122, 84, 0.22);
  background-image: repeating-linear-gradient(
    to bottom,
    rgba(159, 232, 112, 0.36) 0 4px,
    transparent 4px 10px
  );
}

.jay-path__fill {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  min-height: 2px;
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(159, 232, 112, 0.92), rgba(84, 122, 84, 0.65));
  transition: height 0.25s ease;
}

.jay-path-compact {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  overflow: hidden;
  background: rgba(206, 216, 205, 0.08);
}

.jay-path-compact__fill {
  display: block;
  height: 100%;
  border-radius: 0 999px 999px 0;
  background: linear-gradient(90deg, rgba(84, 122, 84, 0.8), #9fe870);
  transition: width 0.25s ease;
}
</style>
