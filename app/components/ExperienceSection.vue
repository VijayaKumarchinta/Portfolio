<script setup lang="ts">
import { experience } from '~/data/portfolio'
</script>

<template>
  <section id="experience" class="shell border-t border-line-2 py-20 sm:py-24" aria-labelledby="exp-title">
    <SectionHeading
      path="~/vijaya/experience"
      chapter="Ch 03 · Experience"
      label="WHERE_I_HAVE_WORKED"
      title="Experience."
      heading-id="exp-title"
      lead="Two engineering internships building data pipelines, REST APIs, and IIoT telemetry platforms."
    />

    <div class="mt-10 flex flex-col gap-4">
      <details
        v-for="(job, index) in experience"
        :key="job.id"
        class="job group card overflow-hidden transition-colors duration-300 hover:border-accent-2/70"
        :open="index === 0"
        data-reveal
      >
        <summary
          class="grid cursor-pointer grid-cols-[48px_minmax(0,1fr)] items-start gap-x-4 gap-y-3 p-5 sm:grid-cols-[60px_minmax(0,1fr)_auto] sm:gap-x-5 sm:gap-y-0 sm:p-6"
        >
          <span
            class="grid h-12 w-12 place-items-center rounded-xl border border-line bg-gradient-to-br from-surface-2 to-surface font-mono text-base font-semibold tracking-wide text-accent sm:h-[60px] sm:w-[60px] sm:text-lg"
            aria-hidden="true"
          >
            {{ job.monogram }}
          </span>

          <span class="min-w-0">
            <span class="block font-display text-[clamp(1.3rem,2.4vw,1.75rem)] leading-[1.1] font-semibold tracking-[-0.012em] text-ink">
              {{ job.organization }}
            </span>
            <span class="mt-1.5 block text-[15px] leading-snug font-medium text-ink-soft">{{ job.role }}</span>
            <span class="mt-3 inline-flex items-center rounded-full border border-line bg-bg-2/50 px-2.5 py-1 font-mono text-[10.5px] font-semibold tracking-[0.06em] text-accent uppercase">
              {{ job.type }}
            </span>
          </span>

          <span class="col-start-2 flex items-center justify-between gap-3 font-mono text-[11px] tracking-[0.03em] sm:col-start-auto sm:items-start sm:gap-2.5 sm:text-right sm:text-[11.5px]">
            <span class="flex flex-wrap items-center gap-x-2 gap-y-0.5 sm:flex-col sm:items-end sm:gap-1">
              <span class="font-semibold text-accent">{{ job.dateLabel }}</span>
              <span class="font-normal text-faint">{{ job.location }}</span>
            </span>
            <AppIcon name="chevron" :size="20" class="job-chevron mt-0.5 text-accent transition-transform duration-300" />
          </span>
        </summary>

        <div class="border-t border-line bg-bg-2/30">
          <ol class="job-points">
            <li v-for="point in job.points" :key="point">{{ point }}</li>
          </ol>
          <div class="flex flex-wrap items-center gap-1.5 border-t border-line px-5 py-4 sm:px-6">
            <span class="mr-1 font-mono text-[10px] font-semibold tracking-[0.16em] text-faint uppercase">Stack</span>
            <span v-for="tech in job.stack" :key="tech" class="chip">{{ tech }}</span>
          </div>
        </div>
      </details>
    </div>
  </section>
</template>

<style scoped>
.job[open] .job-chevron {
  transform: rotate(90deg);
}

.job-points {
  counter-reset: point;
  list-style: none;
  margin: 0;
  padding: 0;
}

.job-points li {
  counter-increment: point;
  position: relative;
  padding: 14px 20px 14px 52px;
  font-size: 14.5px;
  line-height: 1.7;
  color: color-mix(in srgb, var(--color-ink) 84%, var(--color-muted));
}

.job-points li + li {
  border-top: 1px solid var(--color-line-2);
}

.job-points li::before {
  content: counter(point, decimal-leading-zero);
  position: absolute;
  left: 20px;
  top: 17px;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--color-accent-2);
}

@media (max-width: 640px) {
  .job-points li {
    padding: 13px 16px 13px 44px;
    font-size: 14px;
  }

  .job-points li::before {
    left: 16px;
    top: 16px;
  }
}
</style>
