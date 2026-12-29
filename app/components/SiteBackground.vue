<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'
import {
  backgroundLayers,
  blueprintClusters,
  blueprintEdges,
  blueprintNodes,
  compactBlueprint,
  fallbackSectionVisual,
  sectionOrder,
  sectionVisuals,
} from '~/data/background'
import type {
  BackgroundDomain,
  BackgroundFocus,
  BackgroundLayer,
  BackgroundLayerId,
  BlueprintEdge,
  BlueprintNode,
  LabelPlacement,
} from '~/types/background'
import { useBackgroundFocus } from '~/composables/useBackgroundFocus'
import { useScrollSpy } from '~/composables/useScrollSpy'

const { focus, setSectionFocus } = useBackgroundFocus()
const { active } = useScrollSpy(sectionOrder, 0.4)

const sectionVisual = computed(() => sectionVisuals[active.value] ?? fallbackSectionVisual)
const isMinimal = computed(() => sectionVisual.value.minimal === true)

watch(
  () => sectionVisual.value.focus,
  (next) => setSectionFocus(next),
  { immediate: true },
)

// ---------------------------------------------------------------------------
// Blueprint geometry (computed once from app/data/background.ts)
// ---------------------------------------------------------------------------

const nodeById = new Map(blueprintNodes.map((node) => [node.id, node]))

function edgePath(edge: BlueprintEdge): string {
  const from = nodeById.get(edge.from)
  const to = nodeById.get(edge.to)
  if (!from || !to) return ''
  if (from.x === to.x || from.y === to.y) return `M ${from.x} ${from.y} L ${to.x} ${to.y}`

  const route = edge.route ?? (Math.abs(to.x - from.x) >= Math.abs(to.y - from.y) ? 'h' : 'v')
  if (route === 'c') {
    const c1x = Math.round(from.x + (to.x - from.x) * 0.5)
    const c1y = from.y
    const c2x = to.x
    const c2y = Math.round(from.y + (to.y - from.y) * 0.5)
    return `M ${from.x} ${from.y} C ${c1x} ${c1y} ${c2x} ${c2y} ${to.x} ${to.y}`
  }
  if (route === 'h') {
    const mx = Math.round((from.x + to.x) / 2)
    return `M ${from.x} ${from.y} H ${mx} V ${to.y} H ${to.x}`
  }
  const my = Math.round((from.y + to.y) / 2)
  return `M ${from.x} ${from.y} V ${my} H ${to.x} V ${to.y}`
}

const edges = blueprintEdges.map((edge) => ({ ...edge, d: edgePath(edge) }))
const pulseEdges = edges.filter((edge) => edge.pulse)

function labelFor(node: BlueprintNode): { x: number; y: number; anchor: 'start' | 'middle' | 'end' } {
  if (node.hub) return { x: node.x, y: node.y + 50, anchor: 'middle' }
  const placement: LabelPlacement = node.labelPlacement ?? 'bottom'
  switch (placement) {
    case 'top':
      return { x: node.x, y: node.y - 14, anchor: 'middle' }
    case 'left':
      return { x: node.x - 14, y: node.y + 3.5, anchor: 'end' }
    case 'right':
      return { x: node.x + 14, y: node.y + 3.5, anchor: 'start' }
    default:
      return { x: node.x, y: node.y + 22, anchor: 'middle' }
  }
}

function sublabelFor(node: BlueprintNode): { x: number; y: number; anchor: 'middle' | 'end' } {
  // The hub sublabel sits above its rings, left of the terminal, to stay in the hero column gap.
  if (node.hub) return { x: node.x - 14, y: node.y - 32, anchor: 'end' }
  return { x: node.x, y: labelFor(node).y + 14, anchor: 'middle' }
}

function domainClass(domain: BackgroundDomain): string {
  return `bp-${domain}`
}

const compactLinks = compactBlueprint.nodes.map((node) => ({
  domain: node.domain,
  d: `M ${node.x} ${node.y} Q ${node.x} ${compactBlueprint.hub.y} ${compactBlueprint.hub.x} ${compactBlueprint.hub.y}`,
}))

// ---------------------------------------------------------------------------
// Layer refs and pointer parallax
// ---------------------------------------------------------------------------

const rootEl = ref<HTMLElement | null>(null)
const baseEl = ref<HTMLElement | null>(null)
const glowEl = ref<HTMLElement | null>(null)
const gridEl = ref<HTMLElement | null>(null)
const blueprintEl = ref<HTMLElement | null>(null)
const detailsEl = ref<HTMLElement | null>(null)

const layerRefs: Record<BackgroundLayerId, Ref<HTMLElement | null>> = {
  base: baseEl,
  glow: glowEl,
  grid: gridEl,
  blueprint: blueprintEl,
  details: detailsEl,
}

let disposed = false
let teardown: (() => void) | null = null

onMounted(async () => {
  if (!rootEl.value) return

  type QuickSetter = (value: number) => void
  interface LayerSetter {
    layer: BackgroundLayer
    el: HTMLElement
    xTo: QuickSetter
    yTo: QuickSetter
  }

  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  const hoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)')

  let gsap: typeof import('gsap')['gsap'] | null = null
  const setters: LayerSetter[] = []
  let attached = false
  let rafId = 0
  let pointerX = 0
  let pointerY = 0
  let factor = 1

  const canTrack = () => !reduceQuery.matches && hoverQuery.matches && window.innerWidth >= 768

  const applyPointer = () => {
    rafId = 0
    for (const setter of setters) {
      const amplitude = setter.layer.depth * factor
      setter.xTo(pointerX * amplitude * 0.8 * setter.layer.direction)
      setter.yTo(pointerY * amplitude * 0.55 * setter.layer.direction)
    }
  }

  const schedule = () => {
    if (!rafId) rafId = requestAnimationFrame(applyPointer)
  }

  const onPointerMove = (event: PointerEvent) => {
    pointerX = Math.max(-1, Math.min(1, (event.clientX / window.innerWidth - 0.5) * 2))
    pointerY = Math.max(-1, Math.min(1, (event.clientY / window.innerHeight - 0.5) * 2))
    schedule()
  }

  const onPointerLeave = () => {
    pointerX = 0
    pointerY = 0
    schedule()
  }

  const attach = () => {
    if (attached) return
    attached = true
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('blur', onPointerLeave)
  }

  const detach = () => {
    if (attached) {
      attached = false
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('blur', onPointerLeave)
    }
    pointerX = 0
    pointerY = 0
    schedule()
  }

  const syncTracking = () => {
    factor = window.innerWidth >= 1024 ? 1 : 0.5
    if (canTrack() && setters.length) attach()
    else detach()
  }

  const ensureSetters = async () => {
    if (setters.length || disposed) return
    if (!gsap) {
      try {
        const mod = await import('gsap')
        gsap = mod.gsap ?? null
      } catch {
        gsap = null
      }
    }
    if (!gsap || disposed) return
    for (const layer of backgroundLayers) {
      const el = layerRefs[layer.id].value
      if (!el) continue
      gsap.set(el, { force3D: true })
      setters.push({
        layer,
        el,
        xTo: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3.out' }) as QuickSetter,
        yTo: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3.out' }) as QuickSetter,
      })
    }
  }

  const onPreferenceChange = () => {
    if (reduceQuery.matches) {
      detach()
      return
    }
    void ensureSetters().then(() => {
      if (!disposed) syncTracking()
    })
  }

  const onResize = () => syncTracking()

  reduceQuery.addEventListener('change', onPreferenceChange)
  hoverQuery.addEventListener('change', onPreferenceChange)
  window.addEventListener('resize', onResize, { passive: true })

  if (!reduceQuery.matches) {
    await ensureSetters()
    if (!disposed) syncTracking()
  }

  teardown = () => {
    reduceQuery.removeEventListener('change', onPreferenceChange)
    hoverQuery.removeEventListener('change', onPreferenceChange)
    window.removeEventListener('resize', onResize)
    if (attached) {
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('blur', onPointerLeave)
      attached = false
    }
    if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
    if (gsap && setters.length) {
      const elements = setters.map((setter) => setter.el)
      gsap.killTweensOf(elements)
      gsap.set(elements, { clearProps: 'transform' })
    }
  }
})

onBeforeUnmount(() => {
  disposed = true
  teardown?.()
  teardown = null
})
</script>

<template>
  <div
    ref="rootEl"
    class="site-background"
    aria-hidden="true"
    :data-focus="focus"
    :data-minimal="isMinimal ? 'true' : 'false'"
    :style="{ '--bg-intensity': sectionVisual.intensity }"
  >
    <!-- 1. Base environment -->
    <div ref="baseEl" class="bg-layer bg-base">
      <div class="bg-base__gradient" />
    </div>

    <!-- 2. Ambient glow -->
    <div ref="glowEl" class="bg-layer bg-glow">
      <div class="bg-glow__blob bg-glow__blob--green" />
      <div class="bg-glow__blob bg-glow__blob--cyan" />
    </div>

    <!-- 3. Technical grid -->
    <div ref="gridEl" class="bg-layer bg-grid">
      <div class="bg-grid__pattern" />
    </div>

    <!-- 4. Project-inspired engineering blueprint -->
    <div ref="blueprintEl" class="bg-layer bg-blueprint">
      <svg
        class="blueprint blueprint--desktop"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid meet"
        focusable="false"
      >
        <g
          v-for="cluster in blueprintClusters"
          :key="cluster.id"
          class="bp-domain"
          :class="[domainClass(cluster.domain), { 'bp-hide-desktop': cluster.tier === 'desktop' }]"
        >
          <text :x="cluster.x" :y="cluster.y" :text-anchor="cluster.anchor" class="bp-caption">
            {{ cluster.title }}
          </text>
        </g>

        <path
          v-for="edge in edges"
          :id="`bg-edge-${edge.id}`"
          :key="edge.id"
          :d="edge.d"
          class="bp-edge bp-domain"
          :class="[
            domainClass(edge.domain),
            { 'bp-edge--dashed': edge.style === 'dashed', 'bp-hide-desktop': edge.tier === 'desktop' },
          ]"
        />

        <g
          v-for="edge in pulseEdges"
          :key="`pulse-${edge.id}`"
          class="bp-pulse bp-domain"
          :class="domainClass(edge.domain)"
        >
          <circle r="2.4" class="bp-pulse-dot">
            <animateMotion :dur="`${edge.pulseDuration ?? 8}s`" repeatCount="indefinite">
              <mpath :href="`#bg-edge-${edge.id}`" />
            </animateMotion>
          </circle>
        </g>

        <g
          v-for="node in blueprintNodes"
          :key="node.id"
          class="bp-node bp-domain"
          :class="[domainClass(node.domain), { 'bp-hide-desktop': node.tier === 'desktop' }]"
        >
          <template v-if="node.hub">
            <circle :cx="node.x" :cy="node.y" r="26" class="bp-hub-ring bp-hub-ring--outer" />
            <circle :cx="node.x" :cy="node.y" r="15" class="bp-hub-ring" />
            <circle :cx="node.x" :cy="node.y" r="2.8" class="bp-dot" />
          </template>
          <template v-else>
            <circle :cx="node.x" :cy="node.y" r="7" class="bp-ring" />
            <circle :cx="node.x" :cy="node.y" r="2.6" class="bp-dot" />
          </template>
          <text
            :x="labelFor(node).x"
            :y="labelFor(node).y"
            :text-anchor="labelFor(node).anchor"
            class="bp-label"
            :class="{ 'bp-label--hub': node.hub }"
          >
            {{ node.label }}
          </text>
          <text
            v-if="node.sublabel"
            :x="sublabelFor(node).x"
            :y="sublabelFor(node).y"
            :text-anchor="sublabelFor(node).anchor"
            class="bp-sublabel"
          >
            {{ node.sublabel }}
          </text>
        </g>
      </svg>

      <!-- Compact, static composition for mobile -->
      <svg
        class="blueprint blueprint--compact"
        viewBox="0 0 360 640"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
      >
        <g>
          <circle :cx="compactBlueprint.hub.x" :cy="compactBlueprint.hub.y" r="92" class="bp-compact-orbit" />
          <circle :cx="compactBlueprint.hub.x" :cy="compactBlueprint.hub.y" r="48" class="bp-compact-orbit" />
        </g>
        <path
          v-for="link in compactLinks"
          :key="`compact-${link.domain}`"
          :d="link.d"
          class="bp-compact-edge bp-domain"
          :class="domainClass(link.domain)"
        />
        <g
          v-for="node in compactBlueprint.nodes"
          :key="`compact-${node.domain}`"
          class="bp-domain bp-compact-node"
          :class="domainClass(node.domain)"
        >
          <circle :cx="node.x" :cy="node.y" r="11" class="bp-compact-ring" />
          <circle :cx="node.x" :cy="node.y" r="3.2" class="bp-compact-dot" />
        </g>
        <g class="bp-domain bp-compact-node bp-shared">
          <circle :cx="compactBlueprint.hub.x" :cy="compactBlueprint.hub.y" r="20" class="bp-compact-ring" />
          <circle :cx="compactBlueprint.hub.x" :cy="compactBlueprint.hub.y" r="4.4" class="bp-compact-dot" />
        </g>
      </svg>
    </div>

    <!-- 5. Foreground technical markers -->
    <div ref="detailsEl" class="bg-layer bg-details">
      <span class="bg-corner bg-corner--tl" />
      <span class="bg-corner bg-corner--tr" />
      <span class="bg-corner bg-corner--bl" />
      <span class="bg-corner bg-corner--br" />
      <span class="bg-tick bg-tick--left" />
      <span class="bg-tick bg-tick--right" />
    </div>
  </div>
</template>

<style scoped>
.site-background {
  --bg-intensity: 1;
  --domain-iot: var(--color-warn);
  --domain-backend: var(--color-accent);
  --domain-ai: #a96a3f;
  --domain-data: #6f7d6c;
  --domain-shared: #8a7860;

  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
  background: var(--color-bg-2);
}

  /* Soft reading scrim keeps blueprint detail away from body copy. */
  .site-background::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(ellipse 70% 55% at 50% 30%, rgba(255, 250, 240, 0.55) 0%, rgba(255, 250, 240, 0.18) 52%, transparent 100%);
  }

.bg-layer {
  position: absolute;
  inset: -16px;
  will-change: transform;
}

/* 1. Base environment */
.bg-base__gradient {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(1100px 520px at 78% -6%, rgba(169, 106, 63, 0.18), transparent 62%),
    radial-gradient(900px 520px at -6% 30%, rgba(111, 125, 108, 0.18), transparent 62%),
    linear-gradient(180deg, #f6efe1, var(--color-bg-2) 55%, #efe6d2);
}

/* 2. Ambient glow */
.bg-glow__blob {
  position: absolute;
  border-radius: 999px;
  will-change: transform;
}

.bg-glow__blob--green {
  top: -30vmax;
  right: -18vmax;
  width: 64vmax;
  height: 64vmax;
  background: radial-gradient(closest-side, rgba(111, 125, 108, 0.22), transparent 70%);
  animation: bg-drift-a 24s ease-in-out infinite alternate;
}

.bg-glow__blob--cyan {
  bottom: -24vmax;
  left: -18vmax;
  width: 48vmax;
  height: 48vmax;
  background: radial-gradient(closest-side, rgba(169, 106, 63, 0.2), transparent 70%);
  animation: bg-drift-b 28s ease-in-out infinite alternate;
}

@keyframes bg-drift-a {
  from {
    transform: translate3d(0, 0, 0);
  }
  to {
    transform: translate3d(-2.5vmax, 1.8vmax, 0);
  }
}

@keyframes bg-drift-b {
  from {
    transform: translate3d(0, 0, 0);
  }
  to {
    transform: translate3d(2vmax, -1.6vmax, 0);
  }
}

/* 3. Technical grid */
.bg-grid__pattern {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(42, 37, 32, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(42, 37, 32, 0.06) 1px, transparent 1px),
    linear-gradient(rgba(42, 37, 32, 0.035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(42, 37, 32, 0.035) 1px, transparent 1px);
  background-size: 56px 56px, 56px 56px, 224px 224px, 224px 224px;
  -webkit-mask-image: radial-gradient(ellipse 85% 70% at 50% 35%, #000 20%, transparent 82%);
  mask-image: radial-gradient(ellipse 85% 70% at 50% 35%, #000 20%, transparent 82%);
}

/* 4. Blueprint */
  .bg-blueprint {

  opacity: calc(0.5 * var(--bg-intensity, 1));

  transition: opacity 0.5s ease;

}

.blueprint {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.blueprint--compact {
  display: none;
  background: rgba(228, 220, 201, 0.05);
}

.bp-domain {
  transition: opacity 0.45s ease;
}

.bp-iot {
  --domain-color: var(--domain-iot);
}

.bp-backend {
  --domain-color: var(--domain-backend);
}

.bp-ai {
  --domain-color: var(--domain-ai);
}

.bp-data {
  --domain-color: var(--domain-data);
}

.bp-shared {
  --domain-color: var(--domain-shared);
}

.bp-edge {
  fill: none;
  stroke: var(--domain-color);
  stroke-width: 1;
  stroke-linejoin: round;
  opacity: 0.42;
}

.bp-edge--dashed {
  stroke-dasharray: 4 5;
  opacity: 0.34;
}

.bp-node .bp-dot,
.bp-pulse-dot {
  fill: var(--domain-color);
}

.bp-node .bp-ring {
  fill: none;
  stroke: var(--domain-color);
  stroke-width: 1;
  opacity: 0.45;
}

.bp-node .bp-hub-ring {
  fill: none;
  stroke: var(--domain-color);
  stroke-width: 1;
  opacity: 0.5;
}

.bp-node .bp-hub-ring--outer {
  stroke-dasharray: 3 6;
  opacity: 0.3;
}

.bp-label {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.05em;
  fill: var(--color-muted);
  opacity: 0.3;
}

.bp-label--hub {
  font-size: 12px;
  letter-spacing: 0.12em;
  fill: var(--color-ink);
  opacity: 0.7;
  text-transform: uppercase;
}

.bp-sublabel {
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.12em;
  fill: var(--color-faint);
  opacity: 0.26;
  text-transform: uppercase;
}

.bp-caption {
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 500;
  letter-spacing: 0.2em;
  fill: var(--domain-color);
  opacity: 0.42;
}

.bp-pulse {
  opacity: 0.9;
}

/* Compact mobile composition */
.bp-compact-orbit {
  fill: none;
  stroke: rgba(236, 224, 204, 0.14);
  stroke-width: 1;
  stroke-dasharray: 2 7;
}

.bp-compact-edge {
  fill: none;
  stroke: var(--domain-color);
  stroke-width: 1;
  opacity: 0.32;
}

.bp-compact-ring {
  fill: none;
  stroke: var(--domain-color);
  stroke-width: 1;
  opacity: 0.4;
}

  .bp-compact-dot {

  fill: var(--domain-color);

}



  .bp-compact-ring {

    fill: none;

    stroke: var(--domain-color);

    stroke-width: 1;

    opacity: 0.5;

  }

/* Section / project focus: keep the active domain and the shared hub bright */
.site-background[data-focus='iot'] .bp-domain:not(.bp-iot):not(.bp-shared),
.site-background[data-focus='backend'] .bp-domain:not(.bp-backend):not(.bp-shared),
.site-background[data-focus='ai'] .bp-domain:not(.bp-ai):not(.bp-shared),
.site-background[data-focus='data'] .bp-domain:not(.bp-data):not(.bp-shared) {
  opacity: 0.14;
}

.site-background[data-focus='iot'] .bp-edge.bp-iot,
.site-background[data-focus='backend'] .bp-edge.bp-backend,
.site-background[data-focus='ai'] .bp-edge.bp-ai,
.site-background[data-focus='data'] .bp-edge.bp-data {
  opacity: 0.6;
}

.site-background[data-focus='iot'] .bp-node.bp-iot .bp-label,
.site-background[data-focus='backend'] .bp-node.bp-backend .bp-label,
.site-background[data-focus='ai'] .bp-node.bp-ai .bp-label,
.site-background[data-focus='data'] .bp-node.bp-data .bp-label {
  opacity: 0.52;
}

.site-background[data-focus='iot'] g.bp-iot .bp-caption,
.site-background[data-focus='backend'] g.bp-backend .bp-caption,
.site-background[data-focus='ai'] g.bp-ai .bp-caption,
.site-background[data-focus='data'] g.bp-data .bp-caption {
  opacity: 0.58;
}

/* Education and Contact: keep the background minimal */
.site-background[data-minimal='true'] .bg-blueprint {
  opacity: 0.12;
}

.site-background[data-minimal='true'] .bp-caption,
.site-background[data-minimal='true'] .bp-label,
.site-background[data-minimal='true'] .bp-sublabel {
  opacity: 0;
}

.site-background[data-minimal='true'] .bp-pulse {
  opacity: 0.2;
}

/* 5. Foreground markers */
.bg-details {
  inset: 0;
}

.bg-corner {
  position: absolute;
  width: 18px;
  height: 18px;
  border: 0 solid color-mix(in srgb, var(--color-accent) 52%, transparent);
}

.bg-corner--tl {
  top: 16px;
  left: 16px;
  border-top-width: 1px;
  border-left-width: 1px;
}

.bg-corner--tr {
  top: 16px;
  right: 16px;
  border-top-width: 1px;
  border-right-width: 1px;
}

.bg-corner--bl {
  bottom: 16px;
  left: 16px;
  border-bottom-width: 1px;
  border-left-width: 1px;
}

.bg-corner--br {
  bottom: 16px;
  right: 16px;
  border-bottom-width: 1px;
  border-right-width: 1px;
}

.bg-tick {
  position: absolute;
  top: 50%;
  width: 10px;
  height: 1px;
  background: color-mix(in srgb, var(--color-accent) 60%, transparent);
}

.bg-tick--left {
  left: 10px;
}

.bg-tick--right {
  right: 10px;
}

/* Tablet: fewer nodes and connections, no labels, no signal pulses */
@media (max-width: 1023px) {
  .bp-hide-desktop,
  .bp-pulse,
  .bp-label,
  .bp-sublabel,
  .bp-caption {
    display: none;
  }
}

/* Mobile: static compact composition, simplified grid and glow */
@media (max-width: 767px) {
  .blueprint--desktop {
    display: none;
  }

  .blueprint--compact {
    display: block;
  }

  .bg-details {
    display: none;
  }

  .bg-layer {
    will-change: auto;
  }

  .bg-glow__blob {
    animation: none;
  }

  .bg-glow__blob--green {
    opacity: 0.6;
  }

  .bg-glow__blob--cyan {
    display: none;
  }

    .bg-grid__pattern {
    background-image:
      linear-gradient(rgba(42, 37, 32, 0.05) 1px, transparent 1px),
      linear-gradient(90deg, rgba(42, 37, 32, 0.05) 1px, transparent 1px);
    background-size: 44px 44px, 44px 44px;
    -webkit-mask-image: radial-gradient(ellipse 100% 70% at 50% 30%, #000 25%, transparent 85%);
    mask-image: radial-gradient(ellipse 100% 70% at 50% 30%, #000 25%, transparent 85%);
  }

  .site-background::after {
    background: linear-gradient(180deg, rgba(255, 250, 240, 0.4), rgba(255, 250, 240, 0.12));
  }

  .bg-blueprint {
    opacity: calc(0.44 * var(--bg-intensity, 1));
  }

  .site-background[data-minimal='true'] .bg-blueprint {
    opacity: 0.14;
  }
}

@media (prefers-reduced-motion: reduce) {
  .bp-pulse {
    display: none;
  }

  .bg-glow__blob {
    animation: none;
  }

  .bg-layer {
    will-change: auto;
  }
}
</style>
