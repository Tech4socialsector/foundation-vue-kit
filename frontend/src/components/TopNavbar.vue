<template>
  <!-- Brand and breadcrumbs on the left; search, theme and account on the right.
  Page actions (Save, New, Delete...) live in each page's own PageHeader. -->
  <div class="flex h-[3.25rem] flex-shrink-0 items-center gap-4 border-b border-outline-gray-1 bg-surface-base px-5">
    <div class="flex min-w-0 flex-1 items-center gap-2">
      <!-- Without a sidebar the brand, normally at the top of the sidebar, sits here. -->
      <template v-if="!hasSidebar">
        <router-link
          :to="{ name: 'Home' }"
          class="flex min-w-0 flex-shrink-0 items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-surface-gray-1"
          aria-label="Home"
        >
          <img v-if="appLogo" :src="appLogo" class="h-8 max-w-[7.5rem] flex-shrink-0 object-contain object-left" alt="" />
          <span class="truncate text-[0.9375rem] font-bold text-ink-gray-8">{{ appName }}</span>
        </router-link>
        <span v-if="!isHome" class="h-6 w-px flex-shrink-0 bg-outline-gray-3" />
      </template>
      <Breadcrumbs v-if="!isHome" />
    </div>

    <div class="flex flex-shrink-0 items-center gap-2">
      <AwesomeBar />
      <Button
        variant="ghost"
        :icon="currentTheme === 'dark' ? 'lucide-moon' : 'lucide-sun'"
        :tooltip="currentTheme === 'dark' ? 'Dark theme - switch to light' : 'Light theme - switch to dark'"
        aria-label="Switch theme"
        @click="toggleTheme"
      />
      <ProfileMenu />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Button } from 'frappe-ui'
import AwesomeBar from '@/components/AwesomeBar.vue'
import Breadcrumbs from '@/components/Breadcrumbs.vue'
import ProfileMenu from '@/components/ProfileMenu.vue'
import { appLogo, appName } from '@/data/branding'
import { currentTheme, toggleTheme } from '@/data/theme'

defineProps({
  hasSidebar: { type: Boolean, default: false },
})

const route = useRoute()
const isHome = computed(() => route.name === 'Home')
</script>
