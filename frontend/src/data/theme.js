import { ref, watchEffect } from 'vue'

const STORAGE_KEY = 'foundation-vue-kit-theme'

function savedTheme() {
  try {
    return localStorage.getItem(STORAGE_KEY) || 'light'
  } catch {
    return 'light'
  }
}

export const currentTheme = ref(savedTheme())

// frappe-ui's components and its Tailwind preset (`dark:` variants) key off
// `[data-theme="dark"]` on the root element.
watchEffect(() => {
  document.documentElement.setAttribute('data-theme', currentTheme.value === 'dark' ? 'dark' : 'light')
  try {
    localStorage.setItem(STORAGE_KEY, currentTheme.value)
  } catch {
    // not remembered
  }
})

export function toggleTheme() {
  currentTheme.value = currentTheme.value === 'dark' ? 'light' : 'dark'
}
