<template>
  <div class="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-outline-gray-1 pb-4">
    <div class="min-w-0">
      <slot name="title" />
      <p v-if="description" class="mt-0.5 text-sm text-ink-gray-5">{{ description }}</p>
    </div>
    <div class="flex flex-shrink-0 items-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup>
defineProps({
  description: { type: String, default: '' },
})
</script>
