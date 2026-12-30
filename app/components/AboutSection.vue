<script setup lang="ts">
import { about } from '~/data/portfolio'
</script>

<template>
  <section id="about" class="shell border-t border-line-2 py-20 sm:py-24" aria-labelledby="about-title">
    <div class="grid gap-10 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] xl:items-start xl:gap-14">
      <div>
        <SectionHeading
          path="~/vijaya/about"
          chapter="Ch 02 · Personal"
          label="PROFILE"
          title="About."
          heading-id="about-title"
        />
        <div class="mt-6 max-w-2xl space-y-5 text-[17px] leading-[1.8] text-muted" data-reveal>
          <p class="text-ink-soft">{{ about.paragraphs[0] }}</p>
          <p>{{ about.paragraphs[1] }}</p>
        </div>
      </div>

      <figure
        class="card overflow-hidden"
        :aria-label="about.codeLabel"
        data-reveal
      >
        <div class="flex items-center gap-3 border-b border-line bg-bg-2/60 px-4 py-3">
          <span class="window-dots" aria-hidden="true"><i /><i /><i /></span>
          <span class="truncate font-mono text-[11px] text-muted">~/projects/sensor-ingest/</span>
          <span class="ml-auto font-mono text-[10px] tracking-[0.14em] text-faint">PYTHON</span>
        </div>
        <div class="code-window py-4" aria-hidden="true">
          <span v-for="(line, index) in about.codeLines" :key="index" class="code-line">
            <span class="mr-5 inline-block w-5 text-right text-faint select-none">{{ String(index + 1).padStart(2, '0') }}</span><span v-html="line" />
          </span>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-bg-2/40 px-4 py-2.5 font-mono text-[10.5px] text-faint">
          <span>{{ about.codeFooter }}</span>
          <span class="inline-flex items-center gap-2 text-muted">
            <span class="h-1.5 w-1.5 rounded-full bg-good" aria-hidden="true" />
            Sensor ingestion API
          </span>
        </div>
      </figure>
    </div>
  </section>
</template>
