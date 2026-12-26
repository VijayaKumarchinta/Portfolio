<script setup lang="ts">
import { computed } from 'vue'
import { contactMethods, site } from '~/data/portfolio'
import type { ContactMethod } from '~/types/portfolio'

const config = useRuntimeConfig()
const resumeHref = computed(() => `${config.app.baseURL}${site.resumeFile}`)

const methods = computed(() =>
  contactMethods.map((method) => ({
    ...method,
    href: method.download ? resumeHref.value : method.href,
  })),
)

function trailingIcon(method: ContactMethod): 'download' | 'arrow-up-right' | 'arrow-right' {
  if (method.download) return 'download'
  if (method.external) return 'arrow-up-right'
  return 'arrow-right'
}
</script>

<template>
  <section id="contact" class="shell scroll-mt-24 border-t border-line-2 py-20 sm:py-24" aria-labelledby="contact-title">
    <div class="grid gap-10 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:items-start lg:gap-14">
      <div>
        <SectionHeading
          path="/home/vijaya/contact"
          label="GET_IN_TOUCH"
          title="Contact."
          heading-id="contact-title"
          lead="Backend & Data Engineer ready for the next build."
        />
        <div class="mt-6 max-w-lg space-y-4 text-[16px] leading-[1.8] text-muted" data-reveal>
          <p>
            I work on data ingestion pipelines, REST APIs, and real-time IIoT systems. I am open to backend, data engineering, and full-stack roles where reliability and data integrity matter.
          </p>
          <p>Reach me via email, GitHub, or LinkedIn.</p>
        </div>
        <div class="mt-6 flex flex-wrap gap-2" data-reveal>
          <a :href="`mailto:${site.email}`" class="btn btn-primary">
            <AppIcon name="mail" :size="16" />
            Send Email
          </a>
          <a :href="resumeHref" download class="btn btn-ghost">
            <AppIcon name="download" :size="16" />
            Download Resume
          </a>
        </div>
      </div>

      <div class="card overflow-hidden" data-reveal>
        <div class="flex items-center gap-3 border-b border-line bg-bg-2/60 px-4 py-3">
          <span class="window-dots" aria-hidden="true"><i /><i /><i /></span>
          <span class="font-mono text-[11px] text-muted">~/contact</span>
          <span class="ml-auto font-mono text-[10px] tracking-[0.12em] text-good uppercase">available</span>
        </div>

        <div class="p-4 sm:p-5">
          <p class="font-mono text-[12px] text-faint">
            <span class="font-semibold text-accent-2">$</span>
            <span class="ml-1.5 text-ink">contact --info</span>
          </p>

          <ul class="mt-4 grid gap-2">
            <li v-for="method in methods" :key="method.label">
              <a
                :href="method.href"
                class="group flex min-h-14 items-center gap-3.5 rounded-xl border border-line bg-bg-2/40 px-3.5 py-3 transition-colors duration-200 hover:border-accent-2/70 hover:bg-accent/5"
                :target="method.external ? '_blank' : undefined"
                :rel="method.external ? 'noopener noreferrer' : undefined"
                :download="method.download ? '' : undefined"
              >
                <span class="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-line bg-surface/70 text-accent">
                  <AppIcon :name="method.icon" :size="17" />
                </span>
                <span class="min-w-0">
                  <span class="block font-mono text-[10px] tracking-[0.14em] text-faint uppercase">{{ method.label }}</span>
                  <span class="block truncate text-[14px] text-ink transition-colors group-hover:text-white">{{ method.value }}</span>
                </span>
                <span class="ml-auto text-muted transition-colors group-hover:text-accent">
                  <AppIcon :name="trailingIcon(method)" :size="16" />
                </span>
                <span v-if="method.external" class="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>
