<script setup lang="ts">
/**
 * Decorative architecture schematic for the Machine Sensor API.
 * All values come from the verified project README; it is marked aria-hidden.
 */
const stages = [
  { index: '01', title: 'Pickle → CSV', detail: 'import', note: 'Batched inserts with per-row validation' },
  { index: '02', title: 'SHA-256 ledger', detail: 'idempotency', note: 'Duplicate imports are detected and blocked' },
  { index: '03', title: 'Flask REST API', detail: 'layers', note: 'Routes, services, and database access' },
  { index: '04', title: 'PostgreSQL + pytest', detail: 'verify', note: 'Statistics, pagination, exports, 53 tests' },
]

const metrics = [
  { value: '55,918', label: 'readings imported' },
  { value: '12', label: 'machines resolved' },
  { value: '53', label: 'pytest tests' },
]
</script>

<template>
  <div class="preview-grid relative p-5 sm:p-7" aria-hidden="true">
    <div class="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-faint uppercase">
      <span>machine_sensor_api / ingest</span>
      <span class="inline-flex items-center gap-1.5 text-good">
        <span class="h-1.5 w-1.5 rounded-full bg-good" />
        idempotent import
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
        <span>verified dataset coverage</span>
        <span>schematic</span>
      </div>
      <dl class="mt-3 grid grid-cols-3 gap-2">
        <div v-for="metric in metrics" :key="metric.label" class="rounded-lg border border-line bg-surface/40 px-3 py-2.5">
          <dt class="font-mono text-[9.5px] tracking-[0.08em] text-faint uppercase">{{ metric.label }}</dt>
          <dd class="mt-1 font-display text-xl leading-none font-semibold tracking-[-0.01em] text-ink">{{ metric.value }}</dd>
        </div>
      </dl>
      <div class="mt-3 flex h-1.5 overflow-hidden rounded-full bg-surface" aria-hidden="true">
        <span class="h-full w-[42%] bg-accent-2/80" />
        <span class="h-full w-[22%] bg-accent-2/55" />
        <span class="h-full w-[16%] bg-accent-2/35" />
        <span class="h-full w-[20%] bg-accent-2/20" />
      </div>
    </div>
  </div>
</template>
