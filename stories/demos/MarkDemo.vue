<script setup lang="ts">
import { SgMark, type MarkKind } from '@unas-ui/core'

defineProps<{ kind?: MarkKind; label?: string }>()
</script>

<template>
  <SgMark :kind="kind ?? 'done'">{{ label ?? 'Mark label' }}</SgMark>
</template>
