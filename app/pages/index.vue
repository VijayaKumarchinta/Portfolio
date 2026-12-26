<script setup lang="ts">
const root = ref<HTMLElement | null>(null)
useRevealAnimations(root)
</script>

<template>
  <div ref="root">
    <HeroSection />
    <AboutSection />
    <FocusSection />
    <ExperienceSection />
    <ProjectsSection />
    <SkillsSection />
    <ApproachSection />
    <EducationSection />
    <ContactSection />
  </div>
</template>
