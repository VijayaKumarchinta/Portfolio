<script setup lang="ts">
import { principles } from '~/data/portfolio'
</script>

<template>
  <section id="approach" class="shell scroll-mt-24 border-t border-line-2 py-20 sm:py-24" aria-labelledby="approach-title">
    <SectionHeading
      path="/home/vijaya/approach"
      label="ENGINEERING_PRINCIPLES"
      title="Engineering"
      highlight="Approach."
      heading-id="approach-title"
      lead="A short summary of the principles I see reflected across these projects. These are not certifications or unsupported claims — they are the habits behind the work."
    />

    <div class="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      <article
        v-for="principle in principles"
        :key="principle.index"
        class="card flex flex-col p-5 transition-colors duration-300 hover:border-accent-2/70 sm:p-6"
        data-reveal
      >
        <p class="font-mono text-[11px] font-semibold tracking-[0.16em] text-accent-2 uppercase">
          {{ principle.index }} <span class="text-faint">/</span> {{ principle.tag }}
        </p>
        <h3 class="mt-2.5 font-display text-[19px] leading-snug font-bold tracking-[-0.025em] text-ink">
          {{ principle.title }}
        </h3>
        <p class="mt-2.5 text-[14px] leading-[1.7] text-muted">{{ principle.body }}</p>
        <p class="mt-4 border-t border-line pt-3.5 font-mono text-[11px] leading-[1.65] text-faint">
          <span class="mr-2 text-accent-2 uppercase">Seen in</span>{{ principle.seenIn }}
        </p>
      </article>
    </div>
  </section>
</template>
