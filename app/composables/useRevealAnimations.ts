import { onBeforeUnmount, onMounted, type Ref } from 'vue'

/**
 * Hero entrance and section reveal animations with GSAP.
 * - Client-side only (imports GSAP after mount).
 * - Skipped entirely when the user prefers reduced motion; content stays visible.
 * - All tweens and ScrollTriggers are created inside a gsap.context and reverted on unmount.
 */
export function useRevealAnimations(root: Ref<HTMLElement | null>) {
  let ctx: { revert: () => void } | null = null
  let disposed = false

  onMounted(async () => {
    const el = root.value
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let gsapModule: typeof import('gsap')
    let triggerModule: typeof import('gsap/ScrollTrigger')
    try {
      ;[gsapModule, triggerModule] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
    } catch {
      return
    }
    if (disposed) return

    const gsap = gsapModule.gsap ?? gsapModule.default
    const ScrollTrigger = triggerModule.ScrollTrigger ?? triggerModule.default
    if (!gsap || !ScrollTrigger) return
    gsap.registerPlugin(ScrollTrigger)

    ctx = gsap.context(() => {
      const heroItems = gsap.utils.toArray<HTMLElement>('[data-hero]')
      if (heroItems.length) {
        gsap.from(heroItems, {
          opacity: 0,
          y: 18,
          duration: 0.65,
          ease: 'power3.out',
          stagger: 0.08,
          clearProps: 'transform',
        })
      }

      const revealItems = gsap.utils.toArray<HTMLElement>('[data-reveal]')
      for (const item of revealItems) {
        gsap.from(item, {
          opacity: 0,
          y: 24,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: item,
            start: 'top 88%',
            once: true,
          },
        })
      }
    }, el)
  })

  onBeforeUnmount(() => {
    disposed = true
    ctx?.revert()
    ctx = null
  })
}
