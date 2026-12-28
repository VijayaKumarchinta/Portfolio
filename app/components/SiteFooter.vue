<script setup lang="ts">
import { computed } from 'vue'
import { site } from '~/data/portfolio'
import { useJayJourney } from '~/composables/useJayJourney'

const config = useRuntimeConfig()
const resumeHref = computed(() => `${config.app.baseURL}${site.resumeFile}`)
const year = new Date().getFullYear()
const { skipped, restartJay } = useJayJourney()
</script>

<template>
  <footer class="site-footer mt-6 border-t border-line">
    <div class="shell flex flex-col gap-5 py-8 md:flex-row md:items-center md:justify-between">
      <div>
        <p class="font-display text-sm font-semibold tracking-tight text-ink">{{ site.name }}</p>
        <p class="mt-1 font-mono text-[11px] text-faint">Backend &amp; Data Engineer · © {{ year }}</p>
      </div>

      <nav aria-label="Footer links" class="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11.5px] text-muted">
        <a href="#top" class="inline-flex min-h-11 items-center transition-colors hover:text-accent">Back to top ↑</a>
        <a :href="site.github" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center transition-colors hover:text-accent">
          GitHub <span class="sr-only">(opens in a new tab)</span>
        </a>
        <a :href="site.linkedin" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center transition-colors hover:text-accent">
          LinkedIn <span class="sr-only">(opens in a new tab)</span>
        </a>
        <a :href="`mailto:${site.email}`" class="inline-flex min-h-11 items-center transition-colors hover:text-accent">Email</a>
        <a :href="resumeHref" download class="inline-flex min-h-11 items-center transition-colors hover:text-accent">Resume</a>
        <button
          v-if="skipped"
          type="button"
          class="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-accent-2/60 px-3.5 font-mono text-[11px] text-accent transition-colors hover:border-accent-2 hover:text-white"
          @click="restartJay"
        >
          <AppIcon name="play" :size="12" />
          Bring Jay back
        </button>
      </nav>
    </div>

    <div class="border-t border-line-2">
      <p class="shell py-4 font-mono text-[10.5px] text-faint">
        <span class="font-semibold text-accent-2">$</span> echo "thanks for visiting"
        <span class="cursor-blink ml-1 text-accent" aria-hidden="true">▌</span>
        <span class="sr-only">Thanks for visiting.</span>
      </p>
    </div>
  </footer>
</template>
