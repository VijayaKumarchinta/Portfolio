import { computed, readonly, ref } from 'vue'
import type { BackgroundDomain, BackgroundFocus } from '~/types/background'

/**
 * Shared visual focus for the background.
 * Section scroll updates sectionFocus. Project hover/focus updates projectFocus,
 * which takes priority until it is cleared.
 */
const sectionFocus = ref<BackgroundFocus>('all')
const projectFocus = ref<BackgroundDomain | null>(null)
const focus = computed<BackgroundFocus>(() => projectFocus.value ?? sectionFocus.value)

export function useBackgroundFocus() {
  const setSectionFocus = (value: BackgroundFocus) => {
    if (sectionFocus.value !== value) sectionFocus.value = value
  }

  const setProjectFocus = (value: BackgroundDomain | null) => {
    if (projectFocus.value !== value) projectFocus.value = value
  }

  return {
    focus: readonly(focus),
    setSectionFocus,
    setProjectFocus,
  }
}
