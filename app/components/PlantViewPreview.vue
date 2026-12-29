<script setup lang="ts">
/**
 * Decorative architecture schematic for PlantView (Line 30).
 * All values are taken from the project README; it is marked aria-hidden.
 */
const stages = [
  { index: '01', title: 'Excel → Parquet', detail: 'preprocess', note: 'Clean rows with stable message IDs for replay' },
  { index: '02', title: 'MQTT replay', detail: 'publish', note: 'Replay cycle tracking and idempotent inserts' },
  { index: '03', title: 'Flask + Socket.IO', detail: 'backend', note: 'REST API and live WebSocket broadcasts' },
  { index: '04', title: 'PostgreSQL + Vue 3', detail: 'store + UI', note: 'Live KPIs, trends, events, alarm state' },
]
</script>

<template>
  <div class="preview-grid relative p-5 sm:p-7" aria-hidden="true">
    <div class="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-faint uppercase">
      <span>plantview / line 30</span>
      <span class="inline-flex items-center gap-1.5 text-good">
        <span class="h-1.5 w-1.5 rounded-full bg-good" />
        realtime pipeline
      </span>
    </div>

    <ol class="mt-5 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
      <li
        v-for="stage in stages"
        :key="stage.index"
        class="rounded-xl border border-line bg-bg-2/75 px-3.5 py-3"
      >
        <span class="flex items-center justify-between font-mono text-[9.5px] tracking-[0.12em] uppercase">
          <span class="font-semibold text-accent-2">{{ stage.index }}</span>
          <span class="text-faint">{{ stage.detail }}</span>
        </span>
        <span class="mt-1.5 block text-[13px] leading-snug font-medium text-ink">{{ stage.title }}</span>
        <span class="mt-1 block font-mono text-[10px] leading-[1.6] text-faint">{{ stage.note }}</span>
      </li>
    </ol>

    <div class="mt-5 rounded-xl border border-line bg-bg-2/75 p-3.5">
      <div class="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] text-faint uppercase">
        <span>telemetry stream</span>
        <span>schematic</span>
      </div>
      <svg viewBox="0 0 400 60" preserveAspectRatio="none" class="mt-2 block h-14 w-full">
        <defs>
          <linearGradient id="pv-grad" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stop-color="#7fa67e" stop-opacity="0.32" />
            <stop offset="100%" stop-color="#7fa67e" stop-opacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0,46 L33,40 L66,44 L99,31 L132,38 L165,22 L198,30 L231,18 L264,27 L297,15 L330,22 L363,16 L400,20"
          fill="none"
          stroke="#d79262"
          stroke-width="1.5"
          stroke-linejoin="round"
          stroke-linecap="round"
        />
        <path
          d="M0,46 L33,40 L66,44 L99,31 L132,38 L165,22 L198,30 L231,18 L264,27 L297,15 L330,22 L363,16 L400,20 L400,60 L0,60 Z"
          fill="url(#pv-grad)"
        />
      </svg>
      <div class="mt-1 flex justify-between font-mono text-[9.5px] text-faint">
        <span>replay start</span>
        <span>live window</span>
        <span>now</span>
      </div>
    </div>
  </div>
</template>
