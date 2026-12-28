import tailwindcss from '@tailwindcss/vite'

// GitHub Pages project site: https://vijayakumarchinta.github.io/Portfolio/
const baseURL = process.env.NUXT_APP_BASE_URL || '/Portfolio/'
const siteUrl = 'https://vijayakumarchinta.github.io/Portfolio/'

const title = 'Chinta Vijaya Kumar — Backend & Data Engineer'
const description =
  'Portfolio of Chinta Vijaya Kumar, a Backend & Data Engineer building Python and Flask APIs, PostgreSQL data pipelines, IIoT telemetry, and RAG applications.'
const socialImage = `${siteUrl}og-image.png`

export default defineNuxtConfig({
  compatibilityDate: '2026-12-26',
  devtools: { enabled: false },

  app: {
    baseURL,
    head: {
      htmlAttrs: { lang: 'en' },
      title,
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: description },
        { name: 'author', content: 'Chinta Vijaya Kumar' },
        { name: 'theme-color', content: '#101820' },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:url', content: siteUrl },
        { property: 'og:site_name', content: 'Chinta Vijaya Kumar — Portfolio' },
        { property: 'og:locale', content: 'en_US' },
        { property: 'og:image', content: socialImage },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: 'Chinta Vijaya Kumar — Backend and Data Engineer portfolio' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: title },
        { name: 'twitter:description', content: description },
        { name: 'twitter:image', content: socialImage },
      ],
      link: [
        { rel: 'canonical', href: siteUrl },
        { rel: 'icon', type: 'image/svg+xml', href: `${baseURL}favicon.svg` },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap',
        },
      ],
    },
  },

  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()],
  },
  typescript: {
    strict: true,
  },
  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ['/'],
    },
  },
})
