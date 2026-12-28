<script setup lang="ts">
import { skills } from '~/data/portfolio'
</script>

<template>
  <section id="skills" class="shell border-t border-line-2 py-20 sm:py-24" aria-labelledby="skills-title">
    <SectionHeading
      path="/home/vijaya/skills"
      label="TOOLKIT"
      title="Skills."
      heading-id="skills-title"
      lead="The practical toolkit behind these projects. Only technologies supported by the resume, the repository work, and verified professional information are listed here."
    />

    <div class="mt-10 grid gap-5 md:grid-cols-2">
      <article
        v-for="(group, index) in skills"
        :key="group.index"
        class="card p-5 sm:p-6"
        :class="{ 'md:col-span-2': index === skills.length - 1 && skills.length % 2 === 1 }"
        data-reveal
      >
        <p class="font-mono text-[11px] font-semibold tracking-[0.16em] text-accent-2 uppercase">
          {{ group.index }} <span class="text-faint">/</span> {{ group.label }}
        </p>
        <h3 class="mt-2.5 font-display text-[19px] leading-snug font-bold tracking-[-0.025em] text-ink">
          {{ group.title }}
        </h3>
        <p class="mt-2 text-[14px] leading-[1.65] text-muted">{{ group.description }}</p>
        <ul class="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
          <li v-for="item in group.items" :key="item" class="chip">{{ item }}</li>
        </ul>
      </article>
    </div>
  </section>
</template>
