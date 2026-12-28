<script setup lang="ts">
import { computed } from 'vue'
import { hero, projects, site } from '~/data/portfolio'

const config = useRuntimeConfig()
const resumeHref = computed(() => `${config.app.baseURL}${site.resumeFile}`)
</script>

<template>
  <section id="top" class="relative overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24" aria-labelledby="hero-title">
    <div class="shell grid items-center gap-12 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,0.94fr)] lg:gap-14">
      <div>
        <p class="eyebrow" data-hero>
          <span class="eyebrow-path" aria-hidden="true">~/vijaya/portfolio</span>
          <span aria-hidden="true">ROOT</span>
        </p>

        <h1
          id="hero-title"
          class="mt-5 font-display text-[clamp(2.55rem,7.2vw,5rem)] leading-[0.94] font-bold tracking-[-0.055em] text-ink"
          data-hero
        >
          {{ hero.nameLineOne }}
          <span class="mt-1 block text-accent">{{ hero.nameLineTwo }}</span>
        </h1>

        <p class="mt-6 font-mono text-[13px] leading-relaxed text-accent-2 sm:text-sm" data-hero>
          {{ site.focusLine }}
        </p>

        <p class="mt-5 max-w-xl text-[17px] leading-[1.75] text-muted" data-hero>
          {{ hero.summary }}
        </p>

        <div class="mt-8 flex flex-wrap items-center gap-3" data-hero>
          <a href="#projects" class="btn btn-primary">
            View Projects
            <AppIcon name="arrow-right" :size="16" />
          </a>
          <a :href="resumeHref" download class="btn btn-ghost">
            <AppIcon name="download" :size="16" />
            Download Resume
          </a>
          <a href="#contact" class="btn btn-ghost">
            <AppIcon name="mail" :size="16" />
            Contact
          </a>
          <a :href="site.github" target="_blank" rel="noopener noreferrer" class="icon-link" aria-label="GitHub profile (opens in a new tab)">
            <AppIcon name="github" :size="18" />
          </a>
          <a :href="site.linkedin" target="_blank" rel="noopener noreferrer" class="icon-link" aria-label="LinkedIn profile (opens in a new tab)">
            <AppIcon name="linkedin" :size="17" />
          </a>
        </div>

        <div class="mt-8 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11.5px] text-faint" data-hero>
          <template v-for="(item, index) in hero.meta" :key="item">
            <span>{{ item }}</span>
            <span v-if="index < hero.meta.length - 1" class="text-line" aria-hidden="true">·</span>
          </template>
          <span class="text-line" aria-hidden="true">·</span>
          <a
            :href="site.github"
            target="_blank"
            rel="noopener noreferrer"
            class="text-muted underline decoration-line underline-offset-4 transition-colors hover:text-accent"
          >
            {{ site.githubLabel }}
          </a>
        </div>

        <a
          href="#about"
          class="group mt-9 inline-flex min-h-11 items-center gap-2 font-mono text-[10.5px] tracking-[0.16em] text-faint uppercase transition-colors hover:text-accent"
          data-hero
        >
          <span class="grid h-8 w-8 place-items-center rounded-full border border-line bg-surface/40 text-accent-2 transition-colors group-hover:border-accent-2">
            <AppIcon name="arrow-down" :size="14" />
          </span>
          Scroll to explore
          <span class="sr-only">— About section</span>
        </a>
      </div>

      <div class="relative" data-hero>
        <div class="pointer-events-none absolute -inset-6 -z-10 rounded-[2rem] bg-accent-2/10 blur-3xl" aria-hidden="true" />
        <TerminalPanel />
        <p class="mt-3 text-center font-mono text-[10.5px] tracking-[0.08em] text-faint">
          <span aria-hidden="true">$ </span>try the terminal — {{ projects.length }} projects indexed
        </p>
      </div>
    </div>
  </section>
</template>
