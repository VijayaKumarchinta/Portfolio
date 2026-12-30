<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { projects, site, skills, terminalIntro } from '~/data/portfolio'

type Tone = 'default' | 'accent' | 'warn' | 'good' | 'dim'

interface OutputLine {
  text: string
  tone?: Tone
}

interface HistoryEntry {
  command: string
  output: OutputLine[]
}

const config = useRuntimeConfig()
const resumeHref = computed(() => `${config.app.baseURL}${site.resumeFile}`)

const MAX_HISTORY = 20
const MAX_INPUT = 80

function outputFor(raw: string): OutputLine[] | null {
  const command = raw.trim().replace(/\s+/g, ' ').toLowerCase()

  switch (command) {
    case 'whoami':
      return [
        { text: `${site.name} — ${site.role}`, tone: 'accent' },
        { text: 'focus: backend APIs · data pipelines · IIoT · RAG', tone: 'default' },
        { text: 'status: open to backend, data, and full-stack roles', tone: 'good' },
      ]
    case 'ls projects/':
    case 'ls projects':
      return projects.map((project, index) => ({
        text: `${String(index + 1).padStart(2, '0')}  ${project.slug}/  —  ${project.category}`,
        tone: project.featured ? ('accent' as Tone) : ('default' as Tone),
      }))
    case 'cat skills.txt':
      return skills.map((group) => ({
        text: `${group.label.toLowerCase()}: ${group.items.join(', ')}`,
        tone: 'default' as Tone,
      }))
    case 'contact --info':
      return [
        { text: `email:    ${site.email}`, tone: 'default' },
        { text: `github:   ${site.githubLabel}`, tone: 'default' },
        { text: `linkedin: Vijaya Kumar Chinta`, tone: 'default' },
        { text: `resume:   ${resumeHref.value}`, tone: 'accent' },
      ]
    case 'help':
      return [
        ...terminalIntro.map((entry) => ({
          text: `${entry.command.padEnd(16)}  ${entry.description}`,
          tone: 'default' as Tone,
        })),
        { text: `${'clear'.padEnd(16)}  Clear the terminal output`, tone: 'dim' as Tone },
      ]
    default:
      return null
  }
}

const history = ref<HistoryEntry[]>([
  { command: 'whoami', output: outputFor('whoami') ?? [] },
])
const input = ref('')
const outputEl = ref<HTMLElement | null>(null)

const toneClass: Record<Tone, string> = {
  default: 'text-muted',
  accent: 'text-accent',
  warn: 'text-warn',
  good: 'text-good',
  dim: 'text-faint',
}

function scrollToBottom() {
  nextTick(() => {
    if (outputEl.value) outputEl.value.scrollTop = outputEl.value.scrollHeight
  })
}

function run(raw: string) {
  const command = raw.trim().replace(/\s+/g, ' ').slice(0, MAX_INPUT)
  if (!command) return

  if (command.toLowerCase() === 'clear') {
    history.value = []
    input.value = ''
    return
  }

  const output = outputFor(command) ?? [
    {
      text: `command not found: ${command}. Type 'help' for allowed commands.`,
      tone: 'warn' as Tone,
    },
  ]

  history.value = [...history.value, { command, output }].slice(-MAX_HISTORY)
  input.value = ''
  scrollToBottom()
}

const quickCommands = terminalIntro
</script>

<template>
  <div class="terminal-panel overflow-hidden rounded-[16px] border border-line bg-[#191511]/95 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.75)]">
    <div class="flex items-center gap-3 border-b border-line bg-white/5 px-4 py-3">
      <span class="window-dots" aria-hidden="true"><i /><i /><i /></span>
      <span class="truncate font-mono text-[11px] tracking-wide text-muted">vijaya@workspace: ~</span>
      <span class="ml-auto hidden font-mono text-[10px] tracking-[0.12em] text-faint uppercase sm:inline">whoami</span>
    </div>

    <div class="p-4 sm:p-5">
      <div
        ref="outputEl"
        class="max-h-[290px] space-y-3 overflow-y-auto pr-1 font-mono text-[12px] leading-[1.75] sm:text-[12.5px]"
        role="log"
        aria-live="polite"
        aria-label="Terminal output"
        tabindex="0"
      >
        <p v-if="!history.length" class="text-faint">Terminal cleared. Type <span class="text-muted">help</span> to start again.</p>
        <div v-for="(entry, entryIndex) in history" :key="`${entryIndex}-${entry.command}`">
          <p class="text-faint">
            <span class="font-semibold text-accent-2">$</span>
            <span class="ml-1.5 text-ink">{{ entry.command }}</span>
          </p>
          <p
            v-for="(line, lineIndex) in entry.output"
            :key="lineIndex"
            class="break-words whitespace-pre-wrap"
            :class="toneClass[line.tone ?? 'default']"
          >
            {{ line.text }}
          </p>
        </div>
      </div>

      <form class="mt-4 flex items-center gap-2 rounded-xl border border-line bg-white/5 px-3 transition-colors focus-within:border-accent/70 focus-within:ring-2 focus-within:ring-accent/30" @submit.prevent="run(input)">
        <label for="terminal-input" class="font-mono text-sm font-semibold text-accent">
          <span aria-hidden="true">$</span>
          <span class="sr-only">Terminal command</span>
        </label>
        <input
          id="terminal-input"
          v-model="input"
          type="text"
          name="terminal-command"
          class="h-11 w-full min-w-0 bg-transparent font-mono text-base text-ink placeholder:text-faint focus:outline-none sm:text-[13px]"
          placeholder="type a command, or tap one below"
          autocomplete="off"
          autocapitalize="none"
          spellcheck="false"
          enterkeyhint="send"
          :maxlength="MAX_INPUT"
          aria-describedby="terminal-hint"
        />
        <button
          type="submit"
          class="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg border border-line px-3 font-mono text-[11px] text-muted transition-colors hover:border-accent-2 hover:text-ink"
        >
          Run
          <AppIcon name="arrow-right" :size="13" />
        </button>
      </form>

      <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="Quick commands">
        <button
          v-for="entry in quickCommands"
          :key="entry.command"
          type="button"
          class="inline-flex min-h-11 items-center rounded-full border border-line bg-white/5 px-3.5 font-mono text-[11px] text-muted transition-colors hover:border-accent-2 hover:bg-accent/10 hover:text-ink"
          @click="run(entry.command)"
        >
          {{ entry.command }}
        </button>
      </div>

      <p id="terminal-hint" class="mt-3 font-mono text-[10.5px] leading-relaxed text-faint">
        Predefined commands only. No shell access. Type <span class="text-muted">help</span> to see the list.
      </p>
    </div>
  </div>
</template>

<style scoped>
.terminal-panel {
  --color-ink: #f3ede2;
  --color-ink-soft: #ded5c6;
  --color-muted: #cfc4b3;
  --color-faint: #b3a792;
  --color-accent: #e0a170;
  --color-accent-2: #a9b9a2;
  --color-good: #a9b9a2;
  --color-warn: #c28a52;
  --color-line: rgba(236, 224, 204, 0.2);
}
</style>
