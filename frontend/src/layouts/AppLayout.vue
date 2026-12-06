<template>
  <!-- fixed inset-0 rather than h-screen: 100vh can go stale when the viewport
  changes (DevTools closing, a phone's collapsing URL bar) and leave a band
  below the shell; pinning to the window edges always matches. -->
  <MobileShell v-if="isMobile">
    <slot />
  </MobileShell>
  <div v-else class="fixed inset-0 flex bg-surface-base text-ink-gray-8">
    <!-- Only a module set to "Use Sidebar" has one; everything else is a tile on Home. -->
    <AppSidebar v-if="hasSidebar" />
    <div class="flex min-w-0 flex-1 flex-col">
      <TopNavbar :has-sidebar="hasSidebar" />
      <main class="flex-1 overflow-y-auto px-5 py-4 sm:px-6">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'
import AppSidebar from '@/components/AppSidebar.vue'
import TopNavbar from '@/components/TopNavbar.vue'
import MobileShell from '@/components/MobileShell.vue'
import { activeModule } from '@/data/modules'

const props = defineProps({
  noSidebar: { type: Boolean, default: false },
})

const isMobile = useBreakpoints(breakpointsTailwind).smaller('sm')
const hasSidebar = computed(() => !props.noSidebar && !!activeModule.value?.sidebar)
</script>
