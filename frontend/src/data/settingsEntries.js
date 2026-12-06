import { useCall } from 'frappe-ui'

// Settings doctypes (e.g. App Module Setting itself) the user may write. They
// belong to no App Module Setting but still open through the generic
// list/form pages - the router resolves their route slugs from here.
//
// Shape: [{ doctype, label, is_single, route }]
export const settingsEntriesResource = useCall({
  url: '/api/v2/method/foundation_vue_kit.api.get_settings_entries',
  method: 'GET',
  immediate: false, // a guest gets a 403: the router fetches once signed in
})

export function findSettingsEntryByRoute(routeSlug) {
  return (settingsEntriesResource.data || []).find((e) => e.route === routeSlug)
}
