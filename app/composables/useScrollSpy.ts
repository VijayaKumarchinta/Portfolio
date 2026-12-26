import { onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * Tracks which section is currently in the reading zone.
 * Returns the id (without '#') of the active section, or '' before mount.
 */
export function useScrollSpy(ids: string[], offsetRatio = 0.4) {
  const active = ref('')

  let frame = 0

  const update = () => {
    frame = 0
    const marker = window.innerHeight * offsetRatio
    let current = ''
    for (const id of ids) {
      const el = document.getElementById(id)
      if (el && el.getBoundingClientRect().top <= marker) {
        current = id
      }
    }
    // At the very bottom, highlight the last section.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      current = ids[ids.length - 1] ?? current
    }
    active.value = current
  }

  const onScroll = () => {
    if (!frame) frame = window.requestAnimationFrame(update)
  }

  onMounted(() => {
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
  })

  onBeforeUnmount(() => {
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
    if (frame) window.cancelAnimationFrame(frame)
  })

  return { active }
}
