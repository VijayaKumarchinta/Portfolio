<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import JayDialogue from '~/components/jay/JayDialogue.vue'
import JayExhibitPanel from '~/components/jay/JayExhibitPanel.vue'
import JayFallback from '~/components/jay/JayFallback.vue'
import JayJourneyControls from '~/components/jay/JayJourneyControls.vue'
import JayScene from '~/components/jay/JayScene.client.vue'
import { useJayJourney } from '~/composables/useJayJourney'
import { useJayNavigation } from '~/composables/useJayNavigation'
import { destroyJayScrollSync, initJayScrollSync } from '~/composables/useJayScrollSync'

const { skipped, renderStatus, animationState, chapter } = useJayJourney()
const { currentRoomId } = useJayNavigation()
const roomId = computed(() => currentRoomId.value ?? 'intro')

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
    :data-jay-room="roomId"
    :data-jay-render="renderStatus"
  >
    <ClientOnly>
      <JayScene v-if="renderStatus !== 'failed'" />
      <JayFallback v-else />
    </ClientOnly>
    <!-- Desktop reading scrim: keeps left content readable while revealing the open-plan building on the right -->
    <div class="jay-reading-scrim" aria-hidden="true" />
    <JayDialogue />
    <JayExhibitPanel />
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
      rgba(22, 18, 14, 0.94) 0%,
      rgba(22, 18, 14, 0.90) calc(100% - var(--jay-stage) - 42px),
      rgba(22, 18, 14, 0.42) calc(100% - var(--jay-stage) + 28px),
      rgba(22, 18, 14, 0) calc(100% - var(--jay-stage) + 128px)
    );
  }
}
</style>
