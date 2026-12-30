<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useJayJourney } from '~/composables/useJayJourney'

/**
 * Static fallback Jay for browsers without WebGL (or when the 3D model cannot
 * load). It sits in the same stage position as the 3D Jay and reports its head
 * position as the dialogue anchor. All portfolio content stays fully usable.
 */
const journey = useJayJourney()
const markerRef = ref<HTMLElement | null>(null)

let observer: ResizeObserver | null = null
let frame = 0

function updateAnchor() {
  const el = markerRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  journey.setAnchor(rect.left + rect.width / 2, rect.top + rect.height / 2)
}

function scheduleUpdate() {
  if (!frame) {
    frame = window.requestAnimationFrame(() => {
      frame = 0
      updateAnchor()
    })
  }
}

onMounted(() => {
  updateAnchor()
  window.addEventListener('resize', scheduleUpdate, { passive: true })
  if (typeof ResizeObserver !== 'undefined' && markerRef.value) {
    observer = new ResizeObserver(scheduleUpdate)
    observer.observe(markerRef.value)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', scheduleUpdate)
  observer?.disconnect()
  observer = null
  if (frame) window.cancelAnimationFrame(frame)
})
</script>

<template>
  <div class="jay-fallback" aria-hidden="true">
    <svg class="jay-fallback__bot" viewBox="0 0 200 260" focusable="false">
      <defs>
        <linearGradient id="jay-shell" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#5a5045" />
          <stop offset="100%" stop-color="#352f28" />
        </linearGradient>
        <linearGradient id="jay-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3a332b" />
          <stop offset="100%" stop-color="#221d18" />
        </linearGradient>
        <radialGradient id="jay-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#d79262" stop-opacity="0.3" />
          <stop offset="100%" stop-color="#d79262" stop-opacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="100" cy="132" rx="86" ry="112" fill="url(#jay-glow)" />

      <!-- Antenna -->
      <line x1="128" y1="36" x2="128" y2="13" stroke="#a2937f" stroke-width="3" stroke-linecap="round" />
      <circle cx="128" cy="11" r="5.5" fill="#d79262" />

      <!-- Side sensor pods -->
      <rect x="26" y="76" width="16" height="34" rx="7" fill="#221d18" />
      <rect x="158" y="76" width="16" height="34" rx="7" fill="#221d18" />
      <rect x="25" y="86" width="4" height="14" rx="2" fill="#86b0a8" />
      <rect x="171" y="86" width="4" height="14" rx="2" fill="#86b0a8" />

      <!-- Helmet and visor -->
      <rect x="40" y="34" width="120" height="102" rx="46" fill="url(#jay-shell)" stroke="#17130f" stroke-width="3" />
      <rect x="55" y="62" width="90" height="50" rx="24" fill="#0a0807" stroke="#3a3028" stroke-width="2" />
      <rect x="72" y="76" width="15" height="22" rx="7.5" fill="#ffd9a0" />
      <rect x="113" y="76" width="15" height="22" rx="7.5" fill="#ffd9a0" />
      <rect x="76" y="80" width="7" height="8" rx="3.5" fill="#fff2dc" />
      <rect x="117" y="80" width="7" height="8" rx="3.5" fill="#fff2dc" />

      <!-- Backpack edges -->
      <rect x="40" y="156" width="18" height="50" rx="7" fill="#8a5a3a" stroke="#1d140d" stroke-width="2" />
      <rect x="142" y="156" width="18" height="50" rx="7" fill="#8a5a3a" stroke="#1d140d" stroke-width="2" />

      <!-- Neck and torso -->
      <rect x="88" y="132" width="24" height="16" fill="#1d1915" />
      <rect x="58" y="146" width="84" height="72" rx="24" fill="url(#jay-body)" stroke="#17130f" stroke-width="3" />
      <rect x="78" y="166" width="44" height="24" rx="7" fill="#2c2620" stroke="#4a3f33" stroke-width="1.5" />
      <rect x="89" y="172" width="22" height="8" rx="4" fill="#d79262" />
      <circle cx="82" cy="176" r="2.4" fill="#86b0a8" />
      <circle cx="118" cy="176" r="2.4" fill="#86b0a8" />

      <!-- Arms -->
      <rect x="30" y="152" width="22" height="60" rx="11" fill="url(#jay-body)" stroke="#17130f" stroke-width="2.5" />
      <circle cx="41" cy="217" r="9" fill="#d8cfc0" />
      <rect x="148" y="152" width="22" height="60" rx="11" fill="url(#jay-body)" stroke="#17130f" stroke-width="2.5" />
      <circle cx="159" cy="217" r="9" fill="#d8cfc0" />

      <!-- Legs and feet -->
      <rect x="68" y="214" width="25" height="32" rx="10" fill="url(#jay-body)" stroke="#17130f" stroke-width="2.5" />
      <rect x="107" y="214" width="25" height="32" rx="10" fill="url(#jay-body)" stroke="#17130f" stroke-width="2.5" />
      <rect x="63" y="242" width="36" height="12" rx="6" fill="#14110e" />
      <rect x="101" y="242" width="36" height="12" rx="6" fill="#14110e" />
      <rect x="70" y="250" width="22" height="3" rx="1.5" fill="#d79262" />
      <rect x="108" y="250" width="22" height="3" rx="1.5" fill="#d79262" />
    </svg>
    <span ref="markerRef" class="jay-fallback__anchor" />
  </div>
</template>

<style scoped>
.jay-fallback {
  position: fixed;
  right: calc(var(--jay-stage, 0px) / 2);
  bottom: 19%;
  z-index: 45;
  width: clamp(170px, 16vw, 220px);
  pointer-events: none;
  transform: translateX(50%);
}

.jay-fallback__bot {
  display: block;
  width: 100%;
  height: auto;
  filter: drop-shadow(0 22px 24px rgba(0, 0, 0, 0.55));
}

.jay-fallback__anchor {
  position: absolute;
  top: 2%;
  left: 64%;
  width: 1px;
  height: 1px;
}

@media (max-width: 1023.98px) {
  .jay-fallback {
    right: 24vw;
    bottom: calc(34px + env(safe-area-inset-bottom, 0px));
    width: clamp(102px, 26vw, 132px);
  }
}
</style>
