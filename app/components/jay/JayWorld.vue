<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import JayDialogue from '~/components/jay/JayDialogue.vue'
import JayFallback from '~/components/jay/JayFallback.vue'
import JayJourneyControls from '~/components/jay/JayJourneyControls.vue'
import JayScene from '~/components/jay/JayScene.client.vue'
import { useJayJourney } from '~/composables/useJayJourney'
import { destroyJayScrollSync, initJayScrollSync } from '~/composables/useJayScrollSync'

const { skipped, renderStatus, animationState, chapter } = useJayJourney()

onMounted(() => {
  void initJayScrollSync()
})

onBeforeUnmount(() => {
  destroyJayScrollSync()
})
</script>

<template>
  <div
    v-if="!skipped"
    class="jay-world"
    :data-jay-state="animationState"
    :data-jay-chapter="chapter"
    :data-jay-render="renderStatus"
  >
    <ClientOnly>
      <JayScene v-if="renderStatus !== 'failed'" />
      <JayFallback v-else />
    </ClientOnly>
    <!-- Desktop reading scrim: dims the 3D scene behind the content column only. -->
    <div class="jay-reading-scrim" aria-hidden="true" />
    <JayDialogue />
    <JayJourneyControls />
  </div>
</template>

<style scoped>
.jay-world {
  position: static;
}

.jay-reading-scrim {
  display: none;
}

@media (min-width: 1024px) {
  .jay-reading-scrim {
    position: fixed;
    inset: 0;
    z-index: 2;
    display: block;
    pointer-events: none;
    background: linear-gradient(
      90deg,
      rgba(18, 15, 12, 0.95) 0%,
      rgba(18, 15, 12, 0.93) calc(100% - var(--jay-stage) - 60px),
      rgba(18, 15, 12, 0.58) calc(100% - var(--jay-stage) + 50px),
      rgba(18, 15, 12, 0) calc(100% - var(--jay-stage) + 220px)
    );
  }
}
</style>
