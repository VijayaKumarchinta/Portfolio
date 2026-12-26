<script setup lang="ts">
import { computed } from 'vue'
import { projectTheme } from '~/data/background'
import { useBackgroundFocus } from '~/composables/useBackgroundFocus'
import { projects } from '~/data/portfolio'

const featuredProject = computed(() => projects.find((project) => project.featured))
const supportingProjects = computed(() => projects.filter((project) => !project.featured))

const { setProjectFocus } = useBackgroundFocus()
const focusFeatured = () => {
  if (featuredProject.value) setProjectFocus(projectTheme(featuredProject.value.id))
}
const clearProjectFocus = () => setProjectFocus(null)
</script>

<template>
  <section id="projects" class="shell scroll-mt-24 border-t border-line-2 py-20 sm:py-24" aria-labelledby="projects-title">
    <SectionHeading
      path="/home/vijaya/projects"
      label="FEATURED_WORK"
      title="Projects."
      heading-id="projects-title"
      :lead="`${projects.length} verified projects that show backend engineering, real-time data, AI retrieval, full-stack systems, analytics, and machine learning. PlantView is the primary project because it combines most of these areas.`"
    />

    <article
      v-if="featuredProject"
      class="card mt-10 overflow-hidden border-accent-2/50 shadow-[0_28px_70px_-32px_rgba(0,0,0,0.8)]"
      aria-labelledby="featured-project-title"
      data-reveal
      @mouseenter="focusFeatured"
      @mouseleave="clearProjectFocus"
      @focusin="focusFeatured"
      @focusout="clearProjectFocus"
    >
      <div class="border-b border-line">
        <PlantViewPreview />
      </div>

      <div class="grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,0.96fr)_minmax(0,1.04fr)] lg:gap-12 lg:p-9">
        <div>
          <div class="rounded-xl border border-line bg-bg-2/55 px-4 py-3.5 font-mono text-[11.5px] leading-[1.9]">
            <p class="text-muted">
              <span class="font-semibold text-accent-2">$</span>
              <span class="text-ink"> project --inspect {{ featuredProject.slug }}</span>
            </p>
            <p class="text-faint">category: {{ featuredProject.category }}</p>
            <p class="text-faint">status: active · main branch</p>
          </div>

          <p class="mt-6 font-mono text-[11px] font-semibold tracking-[0.16em] text-accent-2 uppercase">
            {{ featuredProject.index }} / Featured project
          </p>
          <h3
            id="featured-project-title"
            class="mt-2 font-display text-[clamp(2rem,4.2vw,3rem)] leading-[1.02] font-bold tracking-[-0.05em] text-ink"
          >
            {{ featuredProject.title }}
          </h3>
          <p class="mt-3 font-mono text-[11px] tracking-[0.14em] text-accent-2 uppercase">{{ featuredProject.category }}</p>

          <p class="mt-5 text-[16.5px] leading-[1.75] text-ink-soft">{{ featuredProject.summary }}</p>

          <div class="mt-6 flex flex-wrap gap-1.5" aria-label="Technology stack">
            <span v-for="tech in featuredProject.stack" :key="tech" class="chip">{{ tech }}</span>
          </div>

          <div class="mt-7 flex flex-wrap items-center gap-3">
            <a
              :href="featuredProject.repoUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-primary"
              :aria-label="`${featuredProject.title} repository on GitHub (opens in a new tab)`"
            >
              View Repository
              <AppIcon name="arrow-up-right" :size="16" />
            </a>
            <span class="font-mono text-[11px] text-faint">No public live demo configured</span>
          </div>
        </div>

        <div class="lg:border-l lg:border-line lg:pl-10">
          <dl class="space-y-4 text-[14.5px] leading-[1.7]">
            <div>
              <dt class="font-mono text-[10.5px] font-semibold tracking-[0.14em] text-faint uppercase">Problem</dt>
              <dd class="mt-1 text-muted">{{ featuredProject.problem }}</dd>
            </div>
            <div>
              <dt class="font-mono text-[10.5px] font-semibold tracking-[0.14em] text-faint uppercase">What I built</dt>
              <dd class="mt-1 text-muted">{{ featuredProject.contribution }}</dd>
            </div>
          </dl>

          <ul class="mt-5 space-y-2.5 border-t border-line pt-5 text-[14px] leading-[1.7] text-muted">
            <li v-for="item in featuredProject.highlights" :key="item" class="flex gap-2.5">
              <span class="mt-[3px] text-accent-2" aria-hidden="true">›</span>
              <span>{{ item }}</span>
            </li>
          </ul>
        </div>
      </div>
    </article>

    <div class="mt-5 grid gap-5 md:grid-cols-2">
      <ProjectCard
        v-for="project in supportingProjects"
        :key="project.id"
        :project="project"
        data-reveal
      />
    </div>
  </section>
</template>
