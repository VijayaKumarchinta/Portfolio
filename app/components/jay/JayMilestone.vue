<script setup lang="ts">
import type { JayChapter } from '~/data/jayStory'

defineProps<{
  chapter: JayChapter
  active: boolean
  reached?: boolean
}>()
</script>

<template>
  <a
    :href="`#${chapter.primarySectionId}`"
    class="jay-milestone"
    :class="{ 'is-active': active, 'is-reached': reached }"
    :aria-current="active ? 'location' : undefined"
  >
    <span class="jay-milestone__node" data-jay-milestone-node aria-hidden="true">
      <span class="jay-milestone__dot" />
    </span>
    <span class="jay-milestone__copy">
      <span class="jay-milestone__num">{{ chapter.number }}</span>
      <span class="jay-milestone__title">{{ chapter.milestoneLabel }}</span>
    </span>
    <span class="sr-only">— go to this section</span>
  </a>
</template>

<style scoped>
.jay-milestone {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 44px;
  padding: 4px 6px 4px 56px;
  border-radius: 12px;
  color: var(--color-faint);
  text-decoration: none;
  transition:
    background-color 0.2s ease,
    color 0.2s ease;
}

.jay-milestone:hover {
  background: rgba(255, 255, 255, 0.045);
  color: var(--color-muted);
}

.jay-milestone__node {
  position: absolute;
  top: 50%;
  left: 26px;
  display: grid;
  width: 18px;
  height: 18px;
  place-items: center;
  border: 1px solid rgba(206, 216, 205, 0.22);
  border-radius: 999px;
  background: var(--color-bg-2);
  transform: translate(-50%, -50%);
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease,
    box-shadow 0.2s ease;
}

.jay-milestone__dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: rgba(141, 158, 147, 0.55);
  transition: background-color 0.2s ease;
}

.jay-milestone.is-reached .jay-milestone__node {
  border-color: rgba(84, 122, 84, 0.9);
}

.jay-milestone.is-reached .jay-milestone__dot {
  background: #547a54;
}

.jay-milestone.is-active .jay-milestone__node {
  border-color: #9fe870;
  background: #101820;
  box-shadow: 0 0 0 4px rgba(159, 232, 112, 0.12);
}

.jay-milestone.is-active .jay-milestone__dot {
  background: #9fe870;
}

.jay-milestone__copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 1px;
  line-height: 1.25;
}

.jay-milestone__num {
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.14em;
  color: var(--color-faint);
  transition: color 0.2s ease;
}

.jay-milestone.is-active .jay-milestone__num {
  color: var(--color-accent-2);
}

.jay-milestone__title {
  font-size: 11.5px;
  font-weight: 500;
  letter-spacing: -0.005em;
  color: inherit;
}

.jay-milestone.is-active .jay-milestone__title {
  color: var(--color-ink);
}
</style>
