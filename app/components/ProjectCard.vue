<script setup lang="ts">
import { projectTheme } from '~/data/background'
import { useBackgroundFocus } from '~/composables/useBackgroundFocus'
import type { Project } from '~/types/portfolio'

const props = defineProps<{ project: Project }>()
const { setProjectFocus } = useBackgroundFocus()

const focusProject = () => setProjectFocus(projectTheme(props.project.id))
const clearProjectFocus = () => setProjectFocus(null)
</script>

<template>
  <article
    class="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-accent-2/70"
    @mouseenter="focusProject"
    @mouseleave="clearProjectFocus"
    @focusin="focusProject"
    @focusout="clearProjectFocus"
  >
    <div class="preview-grid relative flex h-24 flex-col justify-between border-b border-line p-5" aria-hidden="true">
      <div class="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-faint uppercase">
        <span>{{ project.index }} / repo</span>
        <span v-if="project.demoUrl" class="inline-flex items-center gap-1.5 text-good">
          <span class="h-1.5 w-1.5 rounded-full bg-good" />
          live
        </span>
        <span v-else>source</span>
      </div>
      <div class="truncate font-mono text-[13px] text-ink">
        <span class="text-accent-2">~/projects/</span>{{ project.slug }}<span class="text-faint">/</span>
      </div>
    </div>

    <div class="flex flex-1 flex-col p-5 sm:p-6">
      <p class="mono-label">{{ project.category }}</p>
      <h3 class="mt-2 font-display text-[22px] leading-[1.12] font-bold tracking-[-0.035em] text-ink">
        {{ project.title }}
      </h3>
      <p class="mt-3 text-[15px] leading-[1.7] text-muted">{{ project.summary }}</p>

      <dl class="mt-4 space-y-2.5 text-[13.5px] leading-[1.65]">
        <div>
          <dt class="font-mono text-[10px] font-semibold tracking-[0.14em] text-faint uppercase">Problem</dt>
          <dd class="mt-0.5 text-muted">{{ project.problem }}</dd>
        </div>
        <div>
          <dt class="font-mono text-[10px] font-semibold tracking-[0.14em] text-faint uppercase">What I built</dt>
          <dd class="mt-0.5 text-muted">{{ project.contribution }}</dd>
        </div>
      </dl>

      <details class="highlights mt-4 rounded-xl border border-line bg-bg-2/40">
        <summary class="flex min-h-11 cursor-pointer items-center justify-between gap-3 px-3.5 font-mono text-[11px] tracking-[0.12em] text-accent-2 uppercase">
          Technical highlights
          <AppIcon name="chevron" :size="16" class="highlights-chevron text-muted transition-transform duration-300" />
        </summary>
        <ul class="space-y-2 border-t border-line px-4 py-3.5 text-[13px] leading-[1.65] text-muted">
          <li v-for="item in project.highlights" :key="item" class="flex gap-2.5">
            <span class="mt-[2px] text-accent-2" aria-hidden="true">›</span>
            <span>{{ item }}</span>
          </li>
        </ul>
      </details>

      <div class="mt-4 flex flex-wrap gap-1.5" aria-label="Technology stack">
        <span v-for="tech in project.stack" :key="tech" class="chip">{{ tech }}</span>
      </div>

      <div class="mt-auto flex flex-wrap items-center gap-2.5 pt-5">
        <a
          :href="project.repoUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-ghost min-h-11 px-4 text-[13px]"
          :aria-label="`${project.title} repository on GitHub (opens in a new tab)`"
        >
          <AppIcon name="github" :size="15" />
          Repository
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
      </div>
    </div>
  </article>
</template>

<style scoped>
.highlights[open] .highlights-chevron {
  transform: rotate(90deg);
}
</style>
