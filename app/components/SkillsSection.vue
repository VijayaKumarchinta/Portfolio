<script setup lang="ts">
import { skills } from '~/data/portfolio'
import { useBackgroundFocus } from '~/composables/useBackgroundFocus'
import { projectTheme } from '~/data/background'

const { setProjectFocus } = useBackgroundFocus()

function focusGroup(group: typeof skills[number]) {
  setProjectFocus(projectTheme(group.title))
}

function clearGroup() {
  setProjectFocus(null)
}
</script>

<template>
  <section id="skills" class="shell border-t border-line-2 py-20 sm:py-24" aria-labelledby="skills-title">
    <SectionHeading
      path="~/vijaya/skills"
      chapter="Ch 05 · Engineering"
      label="TECHNICAL_CAPABILITIES"
      title="Skills."
      heading-id="skills-title"
      lead="The practical toolkit behind these projects, grouped by capability. Each group shows where I have used it in real work."
    />

    <div class="mt-10 grid gap-5 md:grid-cols-2">
      <article
        v-for="(group, index) in skills"
        :key="group.index"
        class="card group flex flex-col p-5 transition-colors duration-200 hover:border-accent/50 focus-visible:border-accent sm:p-6"
        :class="{ 'md:col-span-2': index === skills.length - 1 && skills.length % 2 === 1 }"
        tabindex="0"
        role="group"
        :aria-label="`${group.title} — skill group`"
        data-reveal
        @mouseenter="focusGroup(group)"
        @mouseleave="clearGroup()"
        @focus="focusGroup(group)"
        @blur="clearGroup()"
      >
        <p class="font-mono text-[10.5px] font-semibold tracking-[0.16em] text-accent-2 uppercase">
          {{ group.index }} <span class="text-faint">/</span> {{ group.label }}
        </p>
        <h3 class="mt-2.5 font-display text-[20px] leading-snug font-semibold tracking-[-0.012em] text-ink">
          {{ group.title }}
        </h3>
        <p class="mt-2 text-[14.5px] leading-[1.68] text-muted">{{ group.description }}</p>
        <ul class="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
          <li v-for="item in group.items" :key="item" class="chip">{{ item }}</li>
        </ul>
        <p class="mt-5 border-t border-line pt-3.5 font-mono text-[11px] leading-[1.65] text-faint">
          <span class="mr-2 text-accent-2 uppercase">Seen in</span>{{ group.usedIn }}
        </p>
      </article>
    </div>
  </section>
</template>
