<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useJayJourney } from '~/composables/useJayJourney'
import { useJayNavigation } from '~/composables/useJayNavigation'
import { ARCH_EXHIBITS } from '~/data/jayArchitecture'
import { projects } from '~/data/portfolio'

const journey = useJayJourney()
const navigation = useJayNavigation()

const activeStep = ref(0)
const ragMode = ref<'ingest' | 'retrieve'>('ingest')
const closeBtnRef = ref<HTMLButtonElement | null>(null)
let openerEl: HTMLElement | null = null

const activeExhibit = computed(() => {
  const sel = journey.exhibitSelection.value
  if (!sel) return null
  return ARCH_EXHIBITS.find((e) => e.id === sel.id) ?? null
})

const activeProject = computed(() => {
  if (!activeExhibit.value) return null
  return projects.find((p) => p.id === activeExhibit.value!.projectId) ?? null
})

const ragSteps = computed(() =>
  ragMode.value === 'ingest'
    ? [
        { label: '01 · Upload', detail: 'PDF, Excel, or CSV parsed and normalized (PyMuPDF / pandas).' },
        { label: '02 · Chunk', detail: 'Source-aware chunking preserves file and page metadata.' },
        { label: '03 · Embed', detail: 'Local Qwen3-Embedding-0.6B vectors created offline.' },
        { label: '04 · Store', detail: 'Chunks and embeddings saved in PostgreSQL with pgvector.' },
      ]
    : [
        { label: '01 · Query', detail: 'Question classified: semantic lookup vs exact numeric table math.' },
        { label: '02 · Retrieve', detail: 'Vector search through LlamaIndex + pgvector returns top chunks.' },
        { label: '03 · Ground', detail: 'Numeric spreadsheet questions run deterministic pandas code.' },
        { label: '04 · Cite', detail: 'Local Ollama (qwen3:1.7b) answers with source citations.' },
      ],
)

const sensorSampleContract = `{
  "machine_id": "M-04",
  "source_sha256": "e3b0c442... (import ledger key)",
  "validation": "row-level bounds & machine resolution",
  "status": "inserted | duplicate_skipped"
}`

watch(activeExhibit, async (next, prev) => {
  activeStep.value = 0
  ragMode.value = 'ingest'
  if (next && !prev) {
    openerEl = document.activeElement instanceof HTMLElement ? document.activeElement : null
    await nextTick()
    closeBtnRef.value?.focus()
  } else if (!next && prev && openerEl) {
    const restore = openerEl
    openerEl = null
    await nextTick()
    restore.focus()
  }
})

function close() {
  navigation.releaseExhibit()
  journey.releaseExhibit()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && activeExhibit.value) close()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <Transition name="exhibit-fade">
    <aside
      v-if="activeExhibit && activeProject"
      class="exhibit-panel"
      role="dialog"
      aria-modal="false"
      :aria-label="`${activeProject.title} exhibit details`"
    >
      <div class="exhibit-panel__head">
        <div>
          <p class="exhibit-panel__eyebrow">Exhibit · {{ activeProject.category }}</p>
          <h3 class="exhibit-panel__title">{{ activeProject.title }}</h3>
        </div>
        <button ref="closeBtnRef" type="button" class="exhibit-panel__close" aria-label="Close exhibit panel" @click="close">
          <AppIcon name="close" :size="15" />
        </button>
      </div>

      <p class="exhibit-panel__summary">{{ activeProject.problem }}</p>

      <!-- Honest, static interactive walkthroughs tailored to each featured exhibit -->
      <div v-if="activeExhibit.projectId === 'plantview'" class="exhibit-demo">
        <p class="exhibit-demo__label">IIoT Telemetry Flow · static reference diagram</p>
        <div class="exhibit-demo__tabs" role="tablist" aria-label="PlantView pipeline stages">
          <button
            v-for="(step, idx) in activeProject.architecture"
            :key="step"
            type="button"
            role="tab"
            :aria-selected="activeStep === idx"
            class="exhibit-tab"
            :class="{ 'is-active': activeStep === idx }"
            @click="activeStep = idx"
          >
            {{ String(idx + 1).padStart(2, '0') }}
          </button>
        </div>
        <p class="exhibit-demo__detail">{{ activeProject.architecture[activeStep] }}</p>
      </div>

      <div v-else-if="activeExhibit.projectId === 'machine-sensor-api'" class="exhibit-demo">
        <p class="exhibit-demo__label">Idempotent Import Contract · static illustration</p>
        <pre class="exhibit-demo__code">{{ sensorSampleContract }}</pre>
        <p class="exhibit-demo__note">Verified coverage: {{ activeProject.evidence }}</p>
      </div>

      <div v-else-if="activeExhibit.projectId === 'doc-rag-bot'" class="exhibit-demo">
        <div class="flex items-center justify-between gap-2">
          <p class="exhibit-demo__label">Two-Pipeline Flow · static illustration</p>
          <div class="flex gap-1">
            <button
              type="button"
              class="exhibit-pill"
              :class="{ 'is-active': ragMode === 'ingest' }"
              @click="ragMode = 'ingest'"
            >
              Ingest
            </button>
            <button
              type="button"
              class="exhibit-pill"
              :class="{ 'is-active': ragMode === 'retrieve' }"
              @click="ragMode = 'retrieve'"
            >
              Retrieve
            </button>
          </div>
        </div>
        <ul class="exhibit-demo__list">
          <li v-for="item in ragSteps" :key="item.label">
            <span class="exhibit-demo__step">{{ item.label }}</span>
            <span>{{ item.detail }}</span>
          </li>
        </ul>
      </div>

      <div class="exhibit-panel__section">
        <p class="exhibit-panel__label">Key decision</p>
        <p class="exhibit-panel__body">{{ activeProject.decisions[0] }}</p>
      </div>

      <ul class="exhibit-panel__stack" aria-label="Technology stack">
        <li v-for="tech in activeProject.stack.slice(0, 6)" :key="tech" class="exhibit-chip">{{ tech }}</li>
      </ul>

      <div class="exhibit-panel__actions">
        <a
          :href="activeProject.repoUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="exhibit-btn-primary"
        >
          View Repository
          <AppIcon name="arrow-up-right" :size="14" />
        </a>
        <a href="#projects" class="exhibit-btn-ghost" @click="close">All Projects</a>
      </div>
    </aside>
  </Transition>
</template>

<style scoped>
.exhibit-panel {
  position: fixed;
  right: 20px;
  bottom: 84px;
  z-index: 48;
  width: min(390px, calc(100vw - 32px));
  max-height: calc(100dvh - 170px);
  overflow-y: auto;
  padding: 16px 18px;
  border: 1px solid rgba(42, 37, 32, 0.2);
  border-radius: 16px;
  background: rgba(244, 238, 226, 0.96);
  color: #2a2520;
  box-shadow: 0 24px 60px -28px rgba(42, 37, 32, 0.42);
  backdrop-filter: blur(12px);
}

.exhibit-panel__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.exhibit-panel__eyebrow {
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: #a96a3f;
  text-transform: uppercase;
}

.exhibit-panel__title {
  margin-top: 3px;
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 600;
  line-height: 1.2;
  color: #2a2520;
}

.exhibit-panel__close {
  display: grid;
  width: 34px;
  height: 34px;
  flex: none;
  place-items: center;
  border: 1px solid rgba(42, 37, 32, 0.14);
  border-radius: 999px;
  color: #524a42;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.exhibit-panel__close:hover {
  background: rgba(42, 37, 32, 0.08);
  color: #2a2520;
}

.exhibit-panel__summary {
  margin-top: 10px;
  font-size: 13px;
  line-height: 1.6;
  color: #524a42;
}

.exhibit-demo {
  margin-top: 12px;
  padding: 11px 12px;
  border: 1px solid rgba(42, 37, 32, 0.14);
  border-radius: 12px;
  background: #ece4d2;
}

.exhibit-demo__label {
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: #5e6d5b;
  text-transform: uppercase;
}

.exhibit-demo__tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 8px;
}

.exhibit-tab,
.exhibit-pill {
  padding: 4px 10px;
  border: 1px solid rgba(42, 37, 32, 0.18);
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: 10px;
  color: #524a42;
  background: #f5efe3;
  transition: all 0.15s ease;
}

.exhibit-tab.is-active,
.exhibit-pill.is-active {
  border-color: #8a522d;
  background: #8a522d;
  color: #f4ecdc;
}

.exhibit-demo__detail,
.exhibit-demo__note {
  margin-top: 8px;
  font-size: 12.5px;
  line-height: 1.55;
  color: #2a2520;
}

.exhibit-demo__code {
  margin-top: 8px;
  padding: 9px 10px;
  overflow-x: auto;
  border-radius: 8px;
  background: #201c18;
  font-family: var(--font-mono);
  font-size: 10.5px;
  line-height: 1.55;
  color: #efe6d5;
}

.exhibit-demo__list {
  display: grid;
  gap: 6px;
  margin-top: 8px;
  font-size: 12px;
  line-height: 1.45;
  color: #2a2520;
}

.exhibit-demo__list li {
  display: grid;
  gap: 2px;
}

.exhibit-demo__step {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 600;
  color: #8a522d;
}

.exhibit-panel__section {
  margin-top: 12px;
}

.exhibit-panel__label {
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: #6f7d6c;
  text-transform: uppercase;
}

.exhibit-panel__body {
  margin-top: 3px;
  font-size: 12.5px;
  line-height: 1.55;
  color: #524a42;
}

.exhibit-panel__stack {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 12px;
}

.exhibit-chip {
  padding: 3px 8px;
  border: 1px solid rgba(42, 37, 32, 0.16);
  border-radius: 6px;
  background: rgba(228, 220, 201, 0.7);
  font-family: var(--font-mono);
  font-size: 10px;
  color: #524a42;
}

.exhibit-panel__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}

.exhibit-btn-primary,
.exhibit-btn-ghost {
  display: inline-flex;
  min-height: 38px;
  align-items: center;
  gap: 6px;
  padding: 0 14px;
  border-radius: 9px;
  font-size: 12.5px;
  font-weight: 600;
}

.exhibit-btn-primary {
  background: #8a522d;
  color: #f4ecdc;
}

.exhibit-btn-ghost {
  border: 1px solid rgba(42, 37, 32, 0.22);
  color: #2a2520;
}

.exhibit-fade-enter-active,
.exhibit-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.exhibit-fade-enter-from,
.exhibit-fade-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (max-width: 1023.98px) {
  .exhibit-panel {
    right: 12px;
    left: 12px;
    bottom: calc(var(--jay-band, 232px) + 12px + env(safe-area-inset-bottom, 0px));
    width: auto;
    max-height: 55dvh;
  }
}
</style>
