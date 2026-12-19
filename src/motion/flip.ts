/*
 * FLIP layout transitions (First, Last, Invert, Play) with the Web Animations API.
 *
 *   const flip = useFlip(listRef)
 *   await flip(() => items.value.reverse())   // children carrying `data-flip-id` glide to their new place
 *
 * Elements are matched by `data-flip-id`, so the same id on two different elements produces a shared-element
 * transition (e.g. a card morphing into a detail panel). Only transform and opacity are animated.
 */
import { nextTick, type Ref } from 'vue'
import { animate, type AnimateOptions } from './animate'
import { motionAllowed } from './preferences'

interface Snapshot {
  rect: DOMRect
}

function collect(container: ParentNode): Map<string, HTMLElement> {
  const map = new Map<string, HTMLElement>()
  container.querySelectorAll<HTMLElement>('[data-flip-id]').forEach((el) => {
    map.set(el.dataset.flipId!, el)
  })
  return map
}

export type FlipRunner = (mutate: () => void | Promise<void>) => Promise<void>

export function useFlip(
  container: Ref<HTMLElement | null | undefined>,
  options: AnimateOptions & { scale?: boolean } = { spring: 'gentle' },
): FlipRunner {
  return async (mutate) => {
    const root = container.value
    if (!root || !motionAllowed()) {
      await mutate()
      await nextTick()
      return
    }
    const before = new Map<string, Snapshot>()
    collect(root).forEach((el, id) => before.set(id, { rect: el.getBoundingClientRect() }))
    await mutate()
    await nextTick()
    const animations: Promise<unknown>[] = []
    collect(root).forEach((el, id) => {
      const first = before.get(id)
      const last = el.getBoundingClientRect()
      if (!first) {
        const a = animate(
          el,
          [
            { opacity: 0, transform: 'scale(0.96)' },
            { opacity: 1, transform: 'none' },
          ],
          {
            ...options,
          },
        )
        if (a) animations.push(a.finished.catch(() => {}))
        return
      }
      const dx = first.rect.left - last.left
      const dy = first.rect.top - last.top
      const sx = options.scale && last.width ? first.rect.width / last.width : 1
      const sy = options.scale && last.height ? first.rect.height / last.height : 1
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && sx === 1 && sy === 1) return
      el.style.transformOrigin = 'top left'
      const a = animate(
        el,
        [{ transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` }, { transform: 'none' }],
        { fill: 'none', ...options },
      )
      if (a) animations.push(a.finished.catch(() => {}))
    })
    await Promise.all(animations)
  }
}
