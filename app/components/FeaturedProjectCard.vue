<script setup lang="ts">
import { computed } from 'vue'
import { projectTheme } from '~/data/background'
import { useBackgroundFocus } from '~/composables/useBackgroundFocus'
import type { Project } from '~/types/portfolio'

const props = defineProps<{ project: Project }>()
const { setProjectFocus } = useBackgroundFocus()

const titleId = computed(() => `featured-${props.project.id}-title`)
const repoLabel = computed(() => props.project.repoUrl.replace('https://github.com/VijayaKumarchinta/', ''))
const focusProject = () => setProjectFocus(projectTheme(props.project.id))
const clearProjectFocus = () => setProjectFocus(null)
</script>

<template>
  <article
    class="card overflow-hidden border-accent-2/50 shadow-[0_28px_70px_-32px_rgba(0,0,0,0.8)]"
    :aria-labelledby="titleId"
    data-reveal
    @mouseenter="focusProject"
    @mouseleave="clearProjectFocus"
    @focusin="focusProject"
    @focusout="clearProjectFocus"
  >
    <div class="border-b border-line">
      <slot name="preview" />
    </div>

    <div class="grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,0.96fr)_minmax(0,1.04fr)] lg:gap-12 lg:p-9">
      <div>
        <div class="rounded-xl border border-line bg-bg-2/55 px-4 py-3.5 font-mono text-[11.5px] leading-[1.9]">
          <p class="text-muted">
            <span class="font-semibold text-accent-2">$</span>
            <span class="text-ink"> project --inspect {{ project.slug }}</span>
          </p>
          <p class="text-faint">category: {{ project.category }}</p>
          <p class="break-all text-faint">source: github.com/VijayaKumarchinta/{{ repoLabel }}</p>
        </div>

        <p class="mt-6 font-mono text-[11px] font-semibold tracking-[0.16em] text-accent-2 uppercase">
          {{ project.index }} / Featured project
        </p>
        <h3
          :id="titleId"
          class="mt-2 font-display text-[clamp(2rem,4.2vw,3rem)] leading-[1.02] font-bold tracking-[-0.05em] text-ink"
        >
          {{ project.title }}
        </h3>
        <p class="mt-3 font-mono text-[11px] tracking-[0.14em] text-accent-2 uppercase">{{ project.category }}</p>

        <p class="mt-5 text-[16.5px] leading-[1.75] text-ink-soft">{{ project.summary }}</p>

        <ul class="mt-6 flex flex-wrap gap-1.5" aria-label="Technology stack">
          <li v-for="tech in project.stack" :key="tech" class="chip">{{ tech }}</li>
        </ul>

        <div class="mt-7 flex flex-wrap items-center gap-3">
          <a
            :href="project.repoUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-primary"
            :aria-label="`View Repository — ${project.title} on GitHub (opens in a new tab)`"
          >
            View Repository
            <AppIcon name="arrow-up-right" :size="16" />
          </a>
          <a
            v-if="project.demoUrl"
            :href="project.demoUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="btn min-h-11 border border-accent-2/60 bg-accent/10 px-4 text-[13px] text-accent hover:-translate-y-0.5 hover:bg-accent/20"
            :aria-label="`${project.title} live demo (opens in a new tab)`"
          >
            Live demo
            <AppIcon name="arrow-up-right" :size="15" />
          </a>
          <span v-else class="font-mono text-[11px] text-faint">No public live demo configured</span>
        </div>
      </div>

      <div class="lg:border-l lg:border-line lg:pl-10">
        <dl class="space-y-4 text-[14.5px] leading-[1.7]">
          <div>
            <dt class="font-mono text-[10.5px] font-semibold tracking-[0.14em] text-faint uppercase">Problem</dt>
            <dd class="mt-1 text-muted">{{ project.problem }}</dd>
          </div>
          <div>
            <dt class="font-mono text-[10.5px] font-semibold tracking-[0.14em] text-faint uppercase">What I built</dt>
            <dd class="mt-1 text-muted">{{ project.contribution }}</dd>
          </div>
        </dl>

        <ul class="mt-5 space-y-2.5 border-t border-line pt-5 text-[14px] leading-[1.7] text-muted">
          <li v-for="item in project.highlights" :key="item" class="flex gap-2.5">
            <span class="mt-[3px] text-accent-2" aria-hidden="true">›</span>
            <span>{{ item }}</span>
          </li>
        </ul>
      </div>
    </div>
  </article>
</template>
