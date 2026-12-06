<template>
  <!-- Sized by the caller's classes (h-4 w-4 ...), which Vue merges onto this root. -->
  <svg v-if="ready" viewBox="0 0 24 24" class="lucide-icon" aria-hidden="true">
    <use :href="`#${resolvedName}`" />
  </svg>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { ensureLucideSpriteLoaded, hasLucideSymbol } from '@/data/lucideSprite'

// Renders a Lucide icon by name (e.g. "house", or "lucide-house") from the
// runtime-loaded sprite - see data/lucideSprite.js. An unknown name renders a
// plain circle rather than nothing.
const props = defineProps({
  name: { type: String, required: true },
})

const ready = ref(false)
onMounted(async () => {
  await ensureLucideSpriteLoaded()
  ready.value = true
})

const resolvedName = computed(() => {
  const name = (props.name || '').replace(/^lucide-/, '')
  return ready.value && !hasLucideSymbol(name) ? 'circle' : name
})
</script>

<style scoped>
.lucide-icon {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
