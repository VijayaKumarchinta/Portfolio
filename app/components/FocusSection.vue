<script setup lang="ts">
import { focusAreas } from '~/data/portfolio'
</script>

<template>
  <section id="focus" class="shell scroll-mt-24 border-t border-line-2 py-20 sm:py-24" aria-labelledby="focus-title">
    <SectionHeading
      path="/home/vijaya/focus"
      label="ENGINEERING_FOCUS"
      title="Technical"
      highlight="Focus."
      heading-id="focus-title"
      lead="Four areas where my projects concentrate: backend engineering, data engineering and analytics, AI and retrieval, and full-stack and cloud delivery."
    />

    <div class="mt-10 grid gap-5 sm:grid-cols-2">
      <article
        v-for="area in focusAreas"
        :key="area.id"
        class="card flex flex-col p-6 transition duration-300 hover:-translate-y-1 hover:border-accent-2/70 sm:p-7"
        data-reveal
      >
        <p class="font-mono text-[11px] font-semibold tracking-[0.16em] text-accent-2 uppercase">
          {{ area.index }} <span class="text-faint">/</span> {{ area.tag }}
        </p>
        <h3 class="mt-3 font-display text-[22px] leading-tight font-bold tracking-[-0.03em] text-ink">
          {{ area.title }}
        </h3>
        <p class="mt-3 text-[15px] leading-[1.7] text-muted">{{ area.description }}</p>
        <ul class="mt-5 space-y-2 border-t border-line pt-5 font-mono text-[12px] text-muted">
          <li v-for="item in area.items" :key="item" class="flex gap-2.5 leading-relaxed">
            <span class="text-accent-2" aria-hidden="true">›</span>
            <span>{{ item }}</span>
          </li>
        </ul>
      </article>
    </div>
  </section>
</template>
