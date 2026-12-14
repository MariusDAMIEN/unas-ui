<script setup lang="ts">
// Status mark: an 8 px dot whose shape changes with the state, always followed by a word.
import type { MarkKind } from '../types'

withDefaults(defineProps<{ kind?: MarkKind }>(), { kind: 'done' })
</script>

<template>
  <span class="sg-mark" :class="`sg-mark--${kind}`"><slot /></span>
</template>

<style scoped>
.sg-mark {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--ink-2);
  font-size: var(--t-s);
  white-space: nowrap;
}

.sg-mark::before {
  content: '';
  flex: none;
  width: 8px;
  height: 8px;
  border: 1.5px solid;
  border-radius: 50%;
}

.sg-mark--done::before {
  background: currentColor;
}

.sg-mark--attn {
  color: var(--attn);
  font-weight: 550;
}

.sg-mark--attn::before {
  border-color: var(--attn-mark);
  background: var(--attn-mark);
}

.sg-mark--hyp {
  font-style: italic;
}

.sg-mark--hyp::before {
  border-style: dotted;
}

.sg-mark--fault {
  color: var(--fault);
  font-weight: 550;
}

.sg-mark--fault::before {
  background: currentColor;
}

.sg-mark--off {
  color: var(--ink-3);
}

.sg-mark--off::before {
  border-style: dashed;
}
</style>
