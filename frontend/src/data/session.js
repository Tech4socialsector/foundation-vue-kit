import { reactive } from 'vue'
import { createResource, setConfig, frappeRequest } from 'frappe-ui'

// Set here, at the first point of use: userResource below fetches while this
// module is still being imported, before main.js runs any statement of its own.
// Without it createResource falls back to a plain fetch that doesn't prefix
// /api/method/.
setConfig('resourceFetcher', frappeRequest)

// `window.user` comes from the page's boot data in production builds - only a
// first-paint hint. userResource below is the authoritative check.
export const session = reactive({
  user: window.user && window.user !== 'Guest' ? window.user : null,
  user_image: null,
  full_name: null,
})

export const userResource = createResource({
  // answers a guest with null instead of a 403 (see foundation_vue_kit.api.get_session_user)
  url: 'foundation_vue_kit.api.get_session_user',
  onError() {
    session.user = null
  },
  onSuccess(user) {
    session.user = user || null
    if (user) userInfoResource.reload().catch(() => {})
  },
})

// The router guard awaits this on the first navigation, so "not checked yet"
// isn't mistaken for "signed out".
export const initialUserCheck = userResource.fetch().catch(() => {})

export const userInfoResource = createResource({
  url: 'frappe.client.get_value',
  makeParams: () => ({
    doctype: 'User',
    filters: session.user,
    fieldname: ['user_image', 'full_name'],
  }),
  onSuccess(data) {
    session.user_image = data?.user_image || null
    session.full_name = data?.full_name || null
  },
})

export const loginResource = createResource({
  url: 'login',
  makeParams({ email, password }) {
    return { usr: email, pwd: password }
  },
  onSuccess() {
    // A full load (not a router push) so the page's boot data - including the
    // new session's CSRF token - is rendered for the signed-in user.
    window.location.href = '/home'
  },
})

export const logoutResource = createResource({
  url: 'logout',
  onSuccess() {
    session.user = null
    window.location.reload()
  },
})
