import { ref } from 'vue'
import { useCall } from 'frappe-ui'

// Records across every doctype in the user's modules (foundation_vue_kit.api.global_search).
export const searchQuery = ref('')

export const searchResource = useCall({
  url: '/api/v2/method/foundation_vue_kit.api.global_search',
  method: 'GET',
  params: () => ({ txt: searchQuery.value }),
  immediate: false,
})
