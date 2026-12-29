<script setup lang="ts">
import { certifications, education } from '~/data/portfolio'
</script>

<template>
  <section id="education" class="shell border-t border-line-2 py-20 sm:py-24" aria-labelledby="edu-title">
    <SectionHeading
      path="~/vijaya/education"
      chapter="Ch 05 · Education & Certifications"
      label="ACADEMIC_RECORDS"
      title="Education &"
      highlight="Credentials."
      heading-id="edu-title"
      lead="The formal background behind the engineering work shown above."
    />

    <div class="mt-10 grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <article class="card p-5 sm:p-6" data-reveal>
        <div class="flex items-start gap-4">
          <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-bg-2/70 text-accent" aria-hidden="true">
            <AppIcon name="cap" :size="20" />
          </span>
          <div class="min-w-0">
            <p class="mono-label">Education</p>
            <h3 class="mt-2 font-display text-[21px] leading-tight font-semibold tracking-[-0.01em] text-ink">
              {{ education.degree }}
            </h3>
            <p class="mt-1.5 text-[14.5px] leading-relaxed text-ink-soft">{{ education.institution }}</p>
          </div>
        </div>

        <dl class="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-3">
          <div>
            <dt class="font-mono text-[10px] font-semibold tracking-[0.14em] text-faint uppercase">Duration</dt>
            <dd class="mt-1 font-mono text-[12px] text-muted">{{ education.dateLabel }}</dd>
          </div>
          <div>
            <dt class="font-mono text-[10px] font-semibold tracking-[0.14em] text-faint uppercase">Location</dt>
            <dd class="mt-1 font-mono text-[12px] text-muted">{{ education.location }}</dd>
          </div>
          <div>
            <dt class="font-mono text-[10px] font-semibold tracking-[0.14em] text-faint uppercase">CGPA</dt>
            <dd class="mt-1 font-mono text-[12px] text-muted">{{ education.score }}</dd>
          </div>
        </dl>
      </article>

      <article class="card p-5 sm:p-6" data-reveal aria-labelledby="certs-title">
        <div class="flex items-start gap-4">
          <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-bg-2/70 text-accent" aria-hidden="true">
            <AppIcon name="award" :size="20" />
          </span>
          <div>
            <p class="mono-label">Certifications</p>
            <h3 id="certs-title" class="mt-2 font-display text-[21px] leading-tight font-semibold tracking-[-0.01em] text-ink">
              Verified credentials
            </h3>
          </div>
        </div>

        <ul class="mt-6 divide-y divide-line border-t border-line">
          <li v-for="cert in certifications" :key="cert.name" class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-4">
            <div class="min-w-0">
              <p class="text-[15px] leading-snug font-medium text-ink">{{ cert.name }}</p>
              <p class="mt-1 font-mono text-[11px] text-muted">{{ cert.issuer }} <span class="text-faint">·</span> {{ cert.date }}</p>
            </div>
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
          </li>
        </ul>
      </article>
    </div>
  </section>
</template>
