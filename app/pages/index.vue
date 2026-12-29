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
    <EducationSection />
    <CertificationsSection />
    <ProjectsSection />
    <SkillsSection />
    <ApproachSection />
    <CertificationsSection />
    <ContactSection />
  </div>
</template>
