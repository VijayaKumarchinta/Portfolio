<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { navItems, site } from '~/data/portfolio'
import { useScrollSpy } from '~/composables/useScrollSpy'

const config = useRuntimeConfig()
const resumeHref = computed(() => `${config.app.baseURL}${site.resumeFile}`)

const sectionIds = navItems.map((item) => item.href.replace('#', ''))
const { active } = useScrollSpy(sectionIds, 0.4)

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
    class="fixed inset-x-0 top-0 z-50 transition-colors duration-300"
    :class="scrolled || menuOpen ? 'border-b border-line bg-bg/90 backdrop-blur-xl' : 'bg-transparent'"
  >
    <div class="shell flex h-[72px] items-center justify-between gap-3">
      <a
        href="#top"
        class="group inline-flex min-h-11 items-center gap-2 font-mono text-sm text-muted transition-colors hover:text-ink"
      >
        <span class="grid h-8 w-8 place-items-center rounded-lg border border-line bg-surface/70 text-accent-2 transition-colors group-hover:border-accent-2">
          <AppIcon name="terminal" :size="16" />
        </span>
        <span class="text-ink">~/</span><span class="font-semibold tracking-tight text-ink">vijaya</span>
        <span class="hidden rounded-full border border-line px-2 py-0.5 text-[10px] tracking-[0.12em] text-faint uppercase sm:inline">portfolio</span>
        <span class="sr-only">— Chinta Vijaya Kumar, back to top</span>
      </a>

      <!-- Desktop navigation -->
      <nav class="hidden items-center gap-0.5 xl:flex" aria-label="Section navigation">
        <a
          v-for="item in navItems"
          :key="item.href"
          :href="item.href"
          class="relative rounded-full px-3 py-2 text-sm transition-colors duration-200"
          :class="active === item.href.replace('#', '') ? 'bg-white/[0.05] text-ink' : 'text-muted hover:bg-white/[0.04] hover:text-ink'"
          :aria-current="active === item.href.replace('#', '') ? 'location' : undefined"
        >
          {{ item.label }}
          <span
            v-if="active === item.href.replace('#', '')"
            class="absolute inset-x-3 -bottom-0.5 h-px bg-accent-2"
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

    <!-- Mobile / tablet navigation -->
    <Transition name="menu">
      <nav
        v-show="menuOpen"
        id="mobile-navigation"
        class="max-h-[calc(100dvh-72px)] overflow-y-auto overscroll-contain border-t border-line bg-bg/95 backdrop-blur-xl xl:hidden"
        aria-label="Mobile section navigation"
      >
        <div class="shell flex flex-col gap-4 py-4">
          <ul class="grid gap-1 sm:grid-cols-2">
            <li v-for="item in navItems" :key="item.href">
              <a
                :href="item.href"
                class="flex min-h-12 items-center justify-between rounded-xl px-4 font-mono text-sm transition-colors"
                :class="active === item.href.replace('#', '') ? 'bg-white/[0.06] text-ink' : 'text-muted hover:bg-white/[0.04] hover:text-ink'"
                :aria-current="active === item.href.replace('#', '') ? 'location' : undefined"
                @click="closeMenu()"
              >
                <span><span class="mr-2 text-accent-2">›</span>{{ item.label }}</span>
                <span v-if="active === item.href.replace('#', '')" class="h-1.5 w-1.5 rounded-full bg-accent-2" aria-hidden="true" />
              </a>
            </li>
          </ul>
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
.menu-enter-active,
.menu-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
