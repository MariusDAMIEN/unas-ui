/*
 * SSR-safe writing direction (LTR / RTL) detector.
 * Observes `dir` attribute mutations on the target element, its ancestors, and `document.documentElement`.
 */
import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'

export type TextDirection = 'ltr' | 'rtl'

export function resolveElementDirection(el: HTMLElement | null | undefined): TextDirection {
  if (typeof document === 'undefined') return 'ltr'
  const explicit =
    el?.closest?.('[dir]')?.getAttribute('dir') ?? document.documentElement.getAttribute('dir')
  if (explicit === 'rtl') return 'rtl'
  if (explicit === 'ltr') return 'ltr'
  if (el && typeof getComputedStyle === 'function') {
    const computedDir = getComputedStyle(el).direction
    if (computedDir === 'rtl') return 'rtl'
  }
  return document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr'
}

export function useDirection(target?: Ref<HTMLElement | null | undefined>) {
  const dir = ref<TextDirection>('ltr')
  const isRtl = computed(() => dir.value === 'rtl')

  const refresh = () => {
    dir.value = resolveElementDirection(target?.value)
  }

  let observer: MutationObserver | null = null

  const observe = () => {
    observer?.disconnect()
    observer = null
    refresh()
    if (typeof MutationObserver !== 'function' || typeof document === 'undefined') return
    observer = new MutationObserver(refresh)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] })
    let cursor: HTMLElement | null | undefined = target?.value
    while (cursor && cursor !== document.documentElement) {
      observer.observe(cursor, { attributes: true, attributeFilter: ['dir'] })
      cursor = cursor.parentElement
    }
  }

  if (target) {
    watch(target, () => observe(), { flush: 'post' })
  }

  onMounted(() => observe())
  onBeforeUnmount(() => {
    observer?.disconnect()
    observer = null
  })

  return { dir, isRtl, refresh }
}
