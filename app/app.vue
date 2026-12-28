<script setup lang="ts">
import JayJourney from '~/components/jay/JayJourney.vue'
import { site } from '~/data/portfolio'

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  url: site.siteUrl,
  jobTitle: site.role,
  email: `mailto:${site.email}`,
  sameAs: [site.github, site.linkedin],
  knowsAbout: [
    'Python',
    'SQL',
    'Flask',
    'PostgreSQL',
    'Data Engineering',
    'Industrial IoT',
    'MQTT',
    'Retrieval-Augmented Generation',
    'Vue.js',
  ],
}

useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify(jsonLd),
    },
  ],
})
</script>

<template>
  <div class="app-shell relative min-h-screen">
    <SiteBackground />
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:border focus:border-accent-2 focus:bg-bg focus:px-5 focus:py-3 focus:text-sm focus:text-ink"
    >
      Skip to main content
    </a>
    <NuxtRouteAnnouncer />
    <SiteHeader />
    <main id="main" tabindex="-1" class="outline-none">
      <NuxtPage />
    </main>
    <SiteFooter />
    <JayJourney />
  </div>
</template>
