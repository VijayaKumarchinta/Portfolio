<script setup lang="ts">
defineProps<{
  path: string
  label: string
  title: string
  highlight?: string
  lead?: string
  headingId: string
  chapter?: string
}>()
</script>

<template>
  <header class="max-w-3xl" data-reveal>
    <p class="eyebrow">
      <span class="eyebrow-path" aria-hidden="true">{{ path }}</span>
      <span v-if="chapter" class="chapter-badge">{{ chapter }}</span>
      <span aria-hidden="true">{{ label }}</span>
    </p>
    <h2 :id="headingId" class="section-title">
      {{ title }}<template v-if="highlight">{{ ' ' }}<span class="text-accent">{{ highlight }}</span></template>
    </h2>
    <p v-if="lead" class="section-lead">{{ lead }}</p>
    <slot />
  </header>
</template>
