<script setup lang="ts">
import { certifications } from '~/data/portfolio'
</script>

<template>
  <section
    id="certifications"
    class="shell border-t border-line-2 py-20 sm:py-24"
    aria-labelledby="certs-title"
  >
    <SectionHeading
      path="~/vijaya/certifications"
      chapter="Ch 05 · Engineering"
      label="VERIFIED_CREDENTIALS"
      title="Certifications."
      heading-id="certs-title"
      lead="Verified credentials earned alongside the projects, not separate from them."
    />

    <div class="mt-10 flex flex-col gap-5">
      <article
        v-for="cert in certifications"
        :key="cert.name"
        class="card p-5 sm:p-6"
        data-reveal
        :aria-labelledby="`cert-${cert.name.replace(/[^a-zA-Z0-9 ]/g, '')}`"
      >
        <div class="flex items-start gap-4">
          <span
            class="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-bg-2/70 text-accent"
            aria-hidden="true"
          >
            <AppIcon name="award" :size="20" />
          </span>
          <div class="min-w-0">
            <h3
              :id="`cert-${cert.name.replace(/[^a-zA-Z0-9 ]/g, '')}`"
              class="mt-2 font-display text-[21px] leading-tight font-semibold tracking-[-0.01em] text-ink"
            >
              {{ cert.name }}
            </h3>
            <p class="mt-1.5 font-mono text-[12.5px] text-muted">{{ cert.issuer }}</p>
          </div>
        </div>

        <dl class="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
          <div>
            <dt class="font-mono text-[10px] font-semibold tracking-[0.14em] text-faint uppercase">Issued</dt>
            <dd class="mt-1 font-mono text-[12px] text-muted">{{ cert.date }}</dd>
          </div>
          <div class="sm:text-right">
            <dt class="font-mono text-[10px] font-semibold tracking-[0.14em] text-faint uppercase">Credential</dt>
            <dd class="mt-1">
              <a
                v-if="cert.credentialUrl"
                :href="cert.credentialUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line px-3.5 font-mono text-[11px] text-muted transition-colors hover:border-accent-2 hover:text-accent"
                :aria-label="`View ${cert.name} credential PDF (opens in a new tab)`"
              >
                View credential
                <AppIcon name="arrow-up-right" :size="13" />
              </a>
              <span v-else class="font-mono text-[11px] text-faint">Not published online</span>
            </dd>
          </div>
        </dl>
      </article>
    </div>
  </section>
</template>
