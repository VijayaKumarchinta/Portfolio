<script setup lang="ts">
import { computed } from 'vue'
import { useJayJourney } from '~/composables/useJayJourney'
import { ARCH_EXHIBITS } from '~/data/jayArchitecture'
import { projects } from '~/data/portfolio'

const journey = useJayJourney()
const featuredProjects = computed(() => projects.filter((project) => project.featured))
const supportingProjects = computed(() => projects.filter((project) => !project.featured))

function openExhibit(exhibitId: string, chapterId: string) {
  journey.selectExhibit(exhibitId, chapterId)
}
</script>

<template>
  <section id="projects" class="shell border-t border-line-2 py-20 sm:py-24" aria-labelledby="projects-title">
    <SectionHeading
      path="~/vijaya/projects"
      chapter="Ch 04 · Projects"
      label="CASE_STUDIES"
      title="Projects."
      heading-id="projects-title"
      :lead="`${projects.length} verified projects across backend engineering, real-time telemetry, AI retrieval, full-stack systems, analytics, and machine learning. Each card is a short case study: the problem, my contribution, architecture, engineering decisions, evidence, and links. In the 3D Project Workshop, click any exhibit pedestal to inspect an interactive architecture walkthrough.`"
    />

    <div class="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label="Interactive architecture exhibits">
      <button
        v-for="exhibit in ARCH_EXHIBITS"
        :key="exhibit.id"
        type="button"
        class="btn btn-ghost min-h-10 px-3.5 py-2 font-mono text-[11px]"
        :aria-pressed="journey.exhibitSelection.value?.id === exhibit.id"
        @click="openExhibit(exhibit.id, exhibit.chapterId)"
      >
        Inspect {{ exhibit.shortLabel }} Exhibit
      </button>
    </div>

    <div class="mt-10 space-y-5">
      <FeaturedProjectCard v-for="project in featuredProjects" :key="project.id" :project="project">
        <template #preview>
          <PlantViewPreview v-if="project.id === 'plantview'" />
          <MachineSensorPreview v-else-if="project.id === 'machine-sensor-api'" />
        </template>
      </FeaturedProjectCard>
    </div>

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
