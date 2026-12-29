<script setup lang="ts">
import { computed } from 'vue'
import { projects } from '~/data/portfolio'

const featuredProjects = computed(() => projects.filter((project) => project.featured))
const supportingProjects = computed(() => projects.filter((project) => !project.featured))
</script>

<template>
  <section id="projects" class="shell border-t border-line-2 py-20 sm:py-24" aria-labelledby="projects-title">
    <SectionHeading
      path="~/vijaya/projects"
      chapter="Ch 03 · Projects"
      label="CASE_STUDIES"
      title="Projects."
      heading-id="projects-title"
      :lead="`${projects.length} verified projects across backend engineering, real-time telemetry, AI retrieval, full-stack systems, analytics, and machine learning. Each card is a short case study: the problem, my contribution, architecture, engineering decisions, evidence, and links. Hover or focus a project to hear my narration.`"
    />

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
