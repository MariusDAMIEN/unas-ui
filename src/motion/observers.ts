/*
 * Shared observers. One IntersectionObserver per (rootMargin, threshold) pair and one visibilitychange listener
 * for the whole application, however many components subscribe.
 */
import { onScopeDispose, ref, watch, type Ref } from 'vue'

type InViewCallback = (entry: IntersectionObserverEntry) => void

interface SharedObserver {
  observer: IntersectionObserver
  callbacks: Map<Element, Set<InViewCallback>>
}

const observers = new Map<string, SharedObserver>()

/** Observes `el` with a pooled IntersectionObserver. Returns an unsubscribe function. SSR/no-IO safe. */
export function observeIntersection(
  el: Element,
  callback: InViewCallback,
  options: { rootMargin?: string; threshold?: number } = {},
): () => void {
  if (typeof IntersectionObserver === 'undefined') return () => {}
  const key = `${options.rootMargin ?? '0px'}|${options.threshold ?? 0}`
  let shared = observers.get(key)
  if (!shared) {
    const callbacks = new Map<Element, Set<InViewCallback>>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) callbacks.get(entry.target)?.forEach((cb) => cb(entry))
      },
      { rootMargin: options.rootMargin ?? '0px', threshold: options.threshold ?? 0 },
    )
    shared = { observer, callbacks }
    observers.set(key, shared)
  }
  const { observer, callbacks } = shared
  let set = callbacks.get(el)
  if (!set) {
    set = new Set()
    callbacks.set(el, set)
    observer.observe(el)
  }
  set.add(callback)
  return () => {
    const current = callbacks.get(el)
    if (!current) return
    current.delete(callback)
    if (current.size === 0) {
      callbacks.delete(el)
      observer.unobserve(el)
    }
    if (callbacks.size === 0) {
      observer.disconnect()
      observers.delete(key)
    }
  }
}

/** Number of live pooled observers (exposed for leak tests). */
export function sharedObserverCount(): number {
  return observers.size
}

/** Reactive "is this element in the viewport" flag. Defaults to `true` where IntersectionObserver is missing. */
export function useInView(
  target: Ref<Element | null | undefined>,
  options: { rootMargin?: string; threshold?: number; once?: boolean } = {},
): Ref<boolean> {
  const inView = ref(typeof IntersectionObserver === 'undefined')
  let stop: (() => void) | undefined
  watch(
    target,
    (el) => {
      stop?.()
      stop = undefined
      if (!el) return
      stop = observeIntersection(
        el,
        (entry) => {
          inView.value = entry.isIntersecting
          if (entry.isIntersecting && options.once) {
            stop?.()
            stop = undefined
          }
        },
        options,
      )
    },
    { immediate: true, flush: 'post' },
  )
  onScopeDispose(() => stop?.())
  return inView
}

const visible = ref(typeof document === 'undefined' ? true : document.visibilityState !== 'hidden')
let visibilitySubscribers = 0
const onVisibility = () => (visible.value = document.visibilityState !== 'hidden')

/** Reactive page visibility (shared listener, released when the last subscriber's scope ends). */
export function usePageVisible(): Readonly<Ref<boolean>> {
  if (typeof document !== 'undefined') {
    if (visibilitySubscribers++ === 0) {
      onVisibility()
      document.addEventListener('visibilitychange', onVisibility)
    }
    onScopeDispose(() => {
      if (--visibilitySubscribers === 0)
        document.removeEventListener('visibilitychange', onVisibility)
    })
  }
  return visible
}

/**
 * Runs `callback` after the current state has been painted (two animation frames). Revealing in the same frame as
 * the hidden state was applied would skip the CSS transition entirely (the browser never sees the "from" style).
 * Falls back to a synchronous call where requestAnimationFrame is unavailable (SSR, tests).
 */
export function afterPaint(callback: () => void): void {
  if (typeof requestAnimationFrame !== 'function') {
    callback()
    return
  }
  requestAnimationFrame(() => requestAnimationFrame(callback))
}
