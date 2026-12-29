<script setup lang="ts">
import { education } from '~/data/portfolio'
</script>

<template>
  <section id="education" class="shell border-t border-line-2 py-20 sm:py-24" aria-labelledby="edu-title">
    <SectionHeading
      path="~/vijaya/education"
      chapter="Ch 02 · Personal"
      label="EDUCATION"
      title="Education."
      highlight="Data Science."
      heading-id="edu-title"
      lead="The formal training behind the engineering work shown above, kept concise."
    />

    <article class="card p-5 sm:p-6" data-reveal>
      <div class="flex items-start gap-4">
        <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-bg-2/70 text-accent" aria-hidden="true">
          <AppIcon name="cap" :size="20" />
        </span>
        <div class="min-w-0">
          <p class="mono-label">Education</p>
          <h3 class="mt-2 font-display text-[21px] leading-tight font-semibold tracking-[-0.01em] text-ink">
            {{ education.degree }}
          </h3>
          <p class="mt-1.5 text-[14.5px] leading-relaxed text-ink-soft">{{ education.institution }}</p>
        </div>
      </div>

      <dl class="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-3">
        <div>
          <dt class="font-mono text-[10px] font-semibold tracking-[0.14em] text-faint uppercase">Duration</dt>
          <dd class="mt-1 font-mono text-[12px] text-muted">{{ education.dateLabel }}</dd>
        </div>
        <div>
          <dt class="font-mono text-[10px] font-semibold tracking-[0.14em] text-faint uppercase">Location</dt>
          <dd class="mt-1 font-mono text-[12px] text-muted">{{ education.location }}</dd>
        </div>
        <div>
          <dt class="font-mono text-[10px] font-semibold tracking-[0.14em] text-faint uppercase">Result</dt>
          <dd class="mt-1 font-mono text-[12px] text-muted">{{ education.score }}</dd>
        </div>
      </dl>
    </article>
  </section>
</template>
