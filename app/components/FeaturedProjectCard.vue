<script setup lang="ts">
import { computed, ref } from 'vue'
import { projectTheme } from '~/data/background'
import { useBackgroundFocus } from '~/composables/useBackgroundFocus'
import { useJayJourney } from '~/composables/useJayJourney'
import type { Project } from '~/types/portfolio'

const props = defineProps<{ project: Project }>()
const { setProjectFocus } = useBackgroundFocus()
const { setNarrationFocus, clearNarrationFocus } = useJayJourney()
const cardEl = ref<HTMLElement | null>(null)

const titleId = computed(() => `featured-${props.project.id}-title`)
const repoLabel = computed(() => props.project.repoUrl.replace('https://github.com/VijayaKumarchinta/', ''))

function focusProject() {
  setProjectFocus(projectTheme(props.project.id))
  setNarrationFocus('project', props.project.id)
}

function clearProjectFocus() {
  setProjectFocus(null)
  clearNarrationFocus('project', props.project.id)
}

function onFocusOut(event: FocusEvent) {
  const next = event.relatedTarget as Node | null
  if (next && cardEl.value?.contains(next)) return
  clearProjectFocus()
}
</script>

<template>
  <article
    ref="cardEl"
    class="card featured-card overflow-hidden transition-colors duration-300"
    :aria-labelledby="titleId"
    data-reveal
    @mouseenter="focusProject"
    @mouseleave="clearProjectFocus"
    @focusin="focusProject"
    @focusout="onFocusOut"
    @click="focusProject"
  >
    <div class="border-b border-line">
      <slot name="preview" />
    </div>

    <div class="grid gap-8 p-6 sm:p-8 lg:p-9 xl:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] xl:gap-12">
      <div>
        <div class="rounded-[10px] border border-line bg-bg-2/55 px-4 py-3.5 font-mono text-[11.5px] leading-[1.9]">
          <p class="text-muted">
            <span class="font-semibold text-accent">$</span>
            <span class="text-ink"> project --inspect {{ project.slug }}</span>
          </p>
          <p class="text-faint">category: {{ project.category }}</p>
          <p class="break-all text-faint">source: github.com/VijayaKumarchinta/{{ repoLabel }}</p>
        </div>

        <p class="mt-6 font-mono text-[10.5px] font-semibold tracking-[0.16em] text-accent-2 uppercase">
          {{ project.index }} <span class="text-faint">/</span> Featured case study
        </p>
        <h3
          :id="titleId"
          class="mt-2 font-display text-[clamp(1.9rem,3.6vw,2.6rem)] leading-[1.06] font-semibold tracking-[-0.018em] text-ink"
        >
          {{ project.title }}
        </h3>
        <p class="mt-3 font-mono text-[10.5px] tracking-[0.14em] text-accent-2 uppercase">{{ project.category }}</p>

        <p class="mt-5 text-[16px] leading-[1.75] text-ink-soft">{{ project.summary }}</p>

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
            class="btn min-h-11 border border-accent/50 bg-accent/10 px-4 text-[13px] text-accent hover:-translate-y-0.5 hover:bg-accent/20"
            :aria-label="`${project.title} live demo (opens in a new tab)`"
          >
            Live demo
            <AppIcon name="arrow-up-right" :size="15" />
          </a>
          <span v-else class="font-mono text-[11px] text-faint">No public live demo configured</span>
        </div>
      </div>

      <div class="xl:border-l xl:border-line xl:pl-10">
        <dl class="space-y-4 text-[14.5px] leading-[1.7]">
          <div>
            <dt class="font-mono text-[10px] font-semibold tracking-[0.14em] text-faint uppercase">Problem</dt>
            <dd class="mt-1 text-muted">{{ project.problem }}</dd>
          </div>
          <div>
            <dt class="font-mono text-[10px] font-semibold tracking-[0.14em] text-faint uppercase">Why it matters</dt>
            <dd class="mt-1 text-muted">{{ project.purpose }}</dd>
          </div>
          <div>
            <dt class="font-mono text-[10px] font-semibold tracking-[0.14em] text-faint uppercase">What I built</dt>
            <dd class="mt-1 text-muted">{{ project.contribution }}</dd>
          </div>
        </dl>

        <div class="mt-5 border-t border-line pt-5">
          <p class="font-mono text-[10px] font-semibold tracking-[0.14em] text-accent-2 uppercase">Architecture</p>
          <ol class="mt-2.5 space-y-2 text-[13.5px] leading-[1.65] text-muted">
            <li v-for="(step, index) in project.architecture" :key="step" class="flex gap-3">
              <span class="mt-px font-mono text-[10.5px] text-faint" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
              <span>{{ step }}</span>
            </li>
          </ol>
        </div>

        <div class="mt-5 border-t border-line pt-5">
          <p class="font-mono text-[10px] font-semibold tracking-[0.14em] text-accent-2 uppercase">Engineering decisions</p>
          <ul class="mt-2.5 space-y-2 text-[13.5px] leading-[1.65] text-muted">
            <li v-for="decision in project.decisions" :key="decision" class="flex gap-2.5">
              <span class="mt-px text-accent" aria-hidden="true">›</span>
              <span>{{ decision }}</span>
            </li>
          </ul>
        </div>

        <dl class="mt-5 space-y-3 border-t border-line pt-5 text-[13.5px] leading-[1.65]">
          <div>
            <dt class="font-mono text-[10px] font-semibold tracking-[0.14em] text-faint uppercase">Evidence</dt>
            <dd class="mt-1 text-muted">{{ project.evidence }}</dd>
          </div>
          <div>
            <dt class="font-mono text-[10px] font-semibold tracking-[0.14em] text-faint uppercase">What it demonstrates</dt>
            <dd class="mt-1 text-muted">{{ project.demonstrates }}</dd>
          </div>
        </dl>
      </div>
    </div>
  </article>
</template>
