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
    <JayDialogue />
    <JayExhibitPanel />
    <JayJourneyControls />
  </div>
</template>

<style scoped>
.jay-world {
  position: static;
}
</style>
