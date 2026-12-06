import { createResource } from 'frappe-ui'

// Which of the 10 built-in login page designs to render, fetched before
// anyone is signed in (allow_guest=True on the backend method).
export const loginSettingsResource = createResource({
  url: 'foundation_vue_kit.api.get_login_settings',
  auto: true,
  cache: 'foundation-vue-kit-login-settings',
})
