import { defineComponent, h, ref, type Component } from 'vue'

type Args = Record<string, unknown>
type Slots = Record<string, () => unknown>

/**
 * Storybook render helper for controlled PrimeVue controls. Wraps the component in a tiny stateful component so
 * interactive demos update their own value without adding application code to the library.
 */
export function demo<A extends Args = Args>(
  component: Component,
  options: {
    model?: string
    initial?: unknown
    slots?: (args: A) => Slots | unknown[]
  } = {},
) {
  const model = options.model ?? 'modelValue'
  return (args: A) => () =>
    h(
      defineComponent({
        name: 'StoryDemo',
        setup() {
          const value = ref(options.initial !== undefined ? options.initial : (args as Args)[model])
          return () => {
            const children = options.slots?.(args)
            const props = {
              ...args,
              [model]: value.value,
              [`onUpdate:${model}`]: (next: unknown) => {
                value.value = next
              },
            }
            if (Array.isArray(children)) return h(component, props, () => children)
            return h(component, props, children as Slots | undefined)
          }
        },
      }),
    )
}
