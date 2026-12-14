<script setup lang="ts">
import { computed } from 'vue'
import { Sparkles } from 'lucide-vue-next'
import { SgIconChip } from '@unas-ui/core'

const props = withDefaults(
  defineProps<{
    size?: 28 | 30 | 32 | 42
    tone?: 'neutral' | 'strong' | 'ink' | 'attn'
    round?: boolean
  }>(),
  { size: 28, tone: 'neutral', round: false },
)

const iconSize = computed(() => ({ 28: 15, 30: 16, 32: 16, 42: 20 })[props.size])
</script>

<template>
  <SgIconChip :size="props.size" :tone="props.tone" :round="props.round">
    <Sparkles :size="iconSize" :stroke-width="1.6" />
  </SgIconChip>
</template>
