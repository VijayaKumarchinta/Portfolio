<script setup lang="ts">
import { ref } from 'vue'
import { projectTheme } from '~/data/background'
import { useBackgroundFocus } from '~/composables/useBackgroundFocus'
import { useJayJourney } from '~/composables/useJayJourney'
import type { Project } from '~/types/portfolio'

const props = defineProps<{ project: Project }>()
const { setProjectFocus } = useBackgroundFocus()
const { setNarrationFocus, clearNarrationFocus } = useJayJourney()
const cardEl = ref<HTMLElement | null>(null)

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
    class="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-accent/50"
    @mouseenter="focusProject"
    @mouseleave="clearProjectFocus"
    @focusin="focusProject"
    @focusout="onFocusOut"
    @click="focusProject"
  >
    <div class="preview-grid relative flex h-20 flex-col justify-between border-b border-line p-4 sm:p-5" aria-hidden="true">
      <div class="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-faint uppercase">
        <span>{{ project.index }} / repo</span>
        <span v-if="project.demoUrl" class="inline-flex items-center gap-1.5 text-good">
          <span class="h-1.5 w-1.5 rounded-full bg-good" />
          demo link
        </span>
        <span v-else>source</span>
      </div>
      <div class="truncate font-mono text-[13px] text-ink">
        <span class="text-accent">~/projects/</span>{{ project.slug }}<span class="text-faint">/</span>
      </div>
    </div>

    <div class="flex flex-1 flex-col p-5 sm:p-6">
      <p class="mono-label">{{ project.category }}</p>
      <h3 class="mt-2 font-display text-[23px] leading-[1.12] font-semibold tracking-[-0.014em] text-ink">
        {{ project.title }}
      </h3>
      <p class="mt-3 text-[15px] leading-[1.7] text-muted">{{ project.summary }}</p>

      <ul class="mt-4 flex flex-wrap gap-1.5" aria-label="Technology stack">
        <li v-for="tech in project.stack" :key="tech" class="chip">{{ tech }}</li>
      </ul>

      <dl class="mt-4 space-y-3 text-[13.5px] leading-[1.65]">
        <div>
          <dt class="font-mono text-[10px] font-semibold tracking-[0.14em] text-faint uppercase">Problem</dt>
          <dd class="mt-0.5 text-muted">{{ project.problem }}</dd>
        </div>
        <div>
          <dt class="font-mono text-[10px] font-semibold tracking-[0.14em] text-faint uppercase">Why it matters</dt>
          <dd class="mt-0.5 text-muted">{{ project.purpose }}</dd>
        </div>
      </dl>

      <details class="highlights mt-4 rounded-[10px] border border-line bg-bg-2/40">
        <summary class="flex min-h-11 cursor-pointer items-center justify-between gap-3 px-3.5 font-mono text-[11px] tracking-[0.12em] text-accent-2 uppercase">
          Case study details
          <AppIcon name="chevron" :size="16" class="highlights-chevron text-muted transition-transform duration-300" />
        </summary>
        <div class="space-y-4 border-t border-line px-4 py-3.5">
          <p class="text-[13.5px] leading-[1.65] text-muted">
            <span class="font-mono text-[10px] font-semibold tracking-[0.12em] text-faint uppercase">What I built: </span>
            {{ project.contribution }}
          </p>

          <div>
            <p class="font-mono text-[10px] font-semibold tracking-[0.12em] text-accent-2 uppercase">Architecture</p>
            <ol class="mt-2 space-y-1.5 text-[13px] leading-[1.65] text-muted">
              <li v-for="(step, index) in project.architecture" :key="step" class="flex gap-2.5">
                <span class="mt-px font-mono text-[10px] text-faint" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
                <span>{{ step }}</span>
              </li>
            </ol>
          </div>

          <div>
            <p class="font-mono text-[10px] font-semibold tracking-[0.12em] text-accent-2 uppercase">Engineering decisions</p>
            <ul class="mt-2 space-y-1.5 text-[13px] leading-[1.65] text-muted">
              <li v-for="decision in project.decisions" :key="decision" class="flex gap-2.5">
                <span class="mt-px text-accent" aria-hidden="true">›</span>
                <span>{{ decision }}</span>
              </li>
            </ul>
          </div>

          <ul class="space-y-2 border-t border-line pt-3 text-[13px] leading-[1.65] text-muted">
            <li v-for="item in project.highlights" :key="item" class="flex gap-2.5">
              <span class="mt-[2px] text-accent-2" aria-hidden="true">›</span>
              <span>{{ item }}</span>
            </li>
          </ul>

          <dl class="space-y-2 border-t border-line pt-3 text-[13px] leading-[1.65]">
            <div>
              <dt class="font-mono text-[10px] font-semibold tracking-[0.12em] text-faint uppercase">Evidence</dt>
              <dd class="mt-0.5 text-muted">{{ project.evidence }}</dd>
            </div>
            <div>
              <dt class="font-mono text-[10px] font-semibold tracking-[0.12em] text-faint uppercase">What it demonstrates</dt>
              <dd class="mt-0.5 text-muted">{{ project.demonstrates }}</dd>
            </div>
          </dl>
        </div>
      </details>

      <div class="mt-auto flex flex-wrap items-center gap-2.5 pt-5">
        <a
          :href="project.repoUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-ghost min-h-11 px-4 text-[13px]"
          :aria-label="`Repository — ${project.title} on GitHub (opens in a new tab)`"
        >
          <AppIcon name="github" :size="15" />
          Repository
        </a>
        <a
          v-if="project.demoUrl"
          :href="project.demoUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="btn min-h-11 border border-accent/50 bg-accent/10 px-4 text-[13px] text-accent hover:-translate-y-0.5 hover:bg-accent/20"
          :aria-label="`Live demo — ${project.title} (opens in a new tab)`"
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
