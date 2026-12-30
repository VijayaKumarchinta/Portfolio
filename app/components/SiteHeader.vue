<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { jayChapters } from '~/data/jayStory'
import { navItems, site } from '~/data/portfolio'
import { useJayJourney } from '~/composables/useJayJourney'
import { useScrollSpy } from '~/composables/useScrollSpy'

const config = useRuntimeConfig()
const resumeHref = computed(() => `${config.app.baseURL}${site.resumeFile}`)

const { chapter: activeChapter, progress, skipped } = useJayJourney()
const sectionIds = navItems.map((item) => item.href.replace('#', ''))
const { active: activeSection } = useScrollSpy(sectionIds, 0.4)

const menuOpen = ref(false)
const scrolled = ref(false)
const menuButton = ref<HTMLButtonElement | null>(null)
const headerEl = ref<HTMLElement | null>(null)

const onScroll = () => {
  scrolled.value = window.scrollY > 12
}

const closeMenu = (restoreFocus = false) => {
  if (!menuOpen.value) return
  menuOpen.value = false
  if (restoreFocus) menuButton.value?.focus()
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') closeMenu(true)
}

const onOutsidePointer = (event: PointerEvent) => {
  if (!menuOpen.value) return
  if (headerEl.value && !headerEl.value.contains(event.target as Node)) closeMenu(false)
}

watch(menuOpen, (open) => {
  if (open) {
    document.addEventListener('keydown', onKeydown)
    document.addEventListener('pointerdown', onOutsidePointer)
  } else {
    document.removeEventListener('keydown', onKeydown)
    document.removeEventListener('pointerdown', onOutsidePointer)
  }
})

let desktopQuery: MediaQueryList | null = null
const onDesktop = (event: MediaQueryListEvent | MediaQueryList) => {
  if (event.matches) menuOpen.value = false
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  desktopQuery = window.matchMedia('(min-width: 1280px)')
  desktopQuery.addEventListener('change', onDesktop)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  document.removeEventListener('keydown', onKeydown)
  document.removeEventListener('pointerdown', onOutsidePointer)
  desktopQuery?.removeEventListener('change', onDesktop)
})
</script>

<template>
  <header
    ref="headerEl"
    class="site-header fixed inset-x-0 top-0 z-50 transition-colors duration-300"
    :class="[
      scrolled || menuOpen ? 'is-glass border-b border-line' : 'bg-transparent',
      { 'header-over-scrim': !scrolled && !menuOpen && !skipped },
    ]"
  >
    <div class="shell flex h-[72px] items-center justify-between gap-3">
      <a
        href="#top"
        class="group inline-flex min-h-11 items-center gap-2.5 text-ink transition-colors"
      >
        <span class="grid h-8 w-8 place-items-center rounded-[9px] border border-accent/45 bg-accent/10 font-display text-[13px] font-semibold text-accent transition-colors group-hover:border-accent">
          VK
        </span>
        <span class="font-display text-[15px] font-semibold tracking-[-0.01em] text-ink">Vijaya Kumar</span>
        <span class="hidden rounded-full border border-line px-2 py-0.5 font-mono text-[10px] tracking-[0.12em] text-faint uppercase 2xl:inline">Portfolio</span>
        <span class="sr-only">— Chinta Vijaya Kumar, back to top</span>
      </a>

      <!-- Desktop chapter navigation -->
      <nav class="hidden items-center gap-0.5 xl:flex" aria-label="Chapter navigation">
        <a
          v-for="(item, index) in jayChapters"
          :key="item.id"
          :href="`#${item.primarySectionId}`"
          class="relative rounded-full px-2.5 py-2 text-[13px] transition-colors duration-200"
          :class="activeChapter === index ? 'bg-accent/10 text-ink' : 'text-muted hover:bg-white/[0.035] hover:text-ink'"
          :aria-current="activeChapter === index ? 'location' : undefined"
        >
          <span class="chapter-num" :class="{ 'is-active': activeChapter === index }">{{ item.number }}</span>{{ item.navLabel }}
          <span
            v-if="activeChapter === index"
            class="absolute inset-x-2.5 -bottom-0.5 h-px bg-accent"
            aria-hidden="true"
          />
        </a>
      </nav>

      <div class="flex items-center gap-2">
        <a
          :href="site.github"
          target="_blank"
          rel="noopener noreferrer"
          class="icon-link hidden sm:inline-flex xl:hidden"
          aria-label="GitHub profile (opens in a new tab)"
        >
          <AppIcon name="github" :size="17" />
        </a>

        <a :href="resumeHref" download class="btn btn-ghost hidden px-4 text-[13px] md:inline-flex">
          <AppIcon name="download" :size="15" />
          Resume
        </a>

        <a :href="site.github" target="_blank" rel="noopener noreferrer" class="icon-link hidden xl:inline-flex" aria-label="GitHub profile (opens in a new tab)">
          <AppIcon name="github" :size="17" />
        </a>

        <a href="#contact" class="btn btn-primary hidden px-4 text-[13px] xl:inline-flex">Contact</a>

        <button
          ref="menuButton"
          type="button"
          class="icon-link xl:hidden"
          :aria-expanded="menuOpen"
          aria-controls="mobile-navigation"
          :aria-label="menuOpen ? 'Close navigation menu' : 'Open navigation menu'"
          @click="menuOpen = !menuOpen"
        >
          <AppIcon :name="menuOpen ? 'close' : 'menu'" :size="20" />
        </button>
      </div>
    </div>

    <!-- Journey progress line -->
    <div v-if="!skipped" class="header-progress" aria-hidden="true">
      <span :style="{ transform: `scaleX(${progress})` }" />
    </div>

    <!-- Mobile / tablet navigation -->
    <Transition name="menu">
      <nav
        v-show="menuOpen"
        id="mobile-navigation"
        class="max-h-[calc(100dvh-72px)] overflow-y-auto overscroll-contain border-t border-line bg-bg/96 backdrop-blur-xl xl:hidden"
        aria-label="Mobile section navigation"
      >
        <div class="shell flex flex-col gap-5 py-4">
          <div>
            <p class="mono-label">Journey chapters</p>
            <ul class="mt-2 grid gap-1 sm:grid-cols-2">
              <li v-for="(item, index) in jayChapters" :key="item.id">
                <a
                  :href="`#${item.primarySectionId}`"
                  class="flex min-h-12 items-center justify-between gap-3 rounded-xl px-4 font-mono text-sm transition-colors"
                  :class="activeChapter === index ? 'bg-accent/10 text-ink' : 'text-muted hover:bg-white/[0.035] hover:text-ink'"
                  :aria-current="activeChapter === index ? 'location' : undefined"
                  @click="closeMenu()"
                >
                  <span class="min-w-0">
                    <span class="mr-2 text-accent">{{ item.number }}</span>{{ item.title }}
                  </span>
                  <span v-if="activeChapter === index" class="h-1.5 w-1.5 flex-none rounded-full bg-accent" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          <div class="border-t border-line pt-4">
            <p class="mono-label">Jump to section</p>
            <div class="mt-2 flex flex-wrap gap-2">
              <a
                v-for="item in navItems"
                :key="item.href"
                :href="item.href"
                class="inline-flex min-h-11 items-center rounded-full border border-line bg-surface/40 px-4 font-mono text-xs transition-colors"
                :class="activeSection === item.href.replace('#', '') ? 'border-accent/60 text-ink' : 'text-muted hover:text-ink'"
                @click="closeMenu()"
              >
                {{ item.label }}
              </a>
            </div>
          </div>

          <div class="flex flex-wrap gap-2 border-t border-line pt-4">
            <a :href="resumeHref" download class="btn btn-ghost flex-1" @click="closeMenu()">
              <AppIcon name="download" :size="16" />
              Download Resume
            </a>
            <a :href="site.github" target="_blank" rel="noopener noreferrer" class="btn btn-ghost flex-1" @click="closeMenu()">
              <AppIcon name="github" :size="16" />
              GitHub
              <span class="sr-only">(opens in a new tab)</span>
            </a>
            <a :href="`mailto:${site.email}`" class="btn btn-ghost flex-1" @click="closeMenu()">
              <AppIcon name="mail" :size="16" />
              Email
            </a>
          </div>
        </div>
      </nav>
    </Transition>
  </header>
</template>

<style scoped>
.site-header {
  isolation: isolate;
  --color-muted: #463f37;
  --color-faint: #463f37;
  --color-accent: #6f4020;
}

.site-header::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: rgba(233, 226, 212, 0.88);
  -webkit-backdrop-filter: blur(18px) saturate(1.2);
  backdrop-filter: blur(18px) saturate(1.2);
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
}

.site-header.is-glass::before {
  opacity: 1;
}

@media (min-width: 1024px) {
  .site-header.header-over-scrim {
    --color-ink: #f3ede2;
    --color-ink-soft: #ded5c6;
    --color-muted: #cfc4b3;
    --color-faint: #b3a792;
    --color-accent: #e0a170;
    --color-accent-2: #a9b9a2;
    --color-line: rgba(236, 224, 204, 0.22);
  }

  .site-header.header-over-scrim .btn-ghost,
  .site-header.header-over-scrim .icon-link {
    --color-ink: #2a2520;
    --color-muted: #463f37;
    --color-accent: #6f4020;
    --color-line: rgba(42, 37, 32, 0.22);
  }
}


.chapter-num {
  margin-right: 5px;
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.08em;
  color: var(--color-faint);
}

.chapter-num.is-active {
  color: var(--color-accent);
}

.header-progress {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 1px;
  overflow: hidden;
  background: rgba(236, 224, 204, 0.07);
  pointer-events: none;
}

.header-progress span {
  display: block;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, rgba(143, 180, 171, 0.55), var(--color-accent));
  transform-origin: left center;
  transition: transform 0.12s linear;
}

.menu-enter-active,
.menu-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (prefers-reduced-motion: reduce) {
  .site-header::before,
  .header-progress span,
  .menu-enter-active,
  .menu-leave-active {
    transition: none;
  }
}
</style>
