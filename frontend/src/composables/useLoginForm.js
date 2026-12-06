import { ref } from 'vue'
import { call } from 'frappe-ui'
import { loginResource } from '@/data/session'

// Shared auth logic for every login page design (login-styles/LoginPage*.vue)
// so only markup/visuals differ between them, not behaviour.
export function useLoginForm() {
  const email = ref('')
  const password = ref('')
  const showPassword = ref(false)

  // Trimmed only on submit: a pasted credential often carries a stray outer
  // space, which Frappe's login compares byte for byte.
  function submit() {
    loginResource.submit({ email: email.value.trim(), password: password.value.trim() }).catch(() => {})
  }

  const showForgotPassword = ref(false)
  const resetEmail = ref('')
  const resetError = ref(null)
  const resetSent = ref(false)
  const resetLoading = ref(false)

  function openForgotPassword() {
    resetEmail.value = email.value
    resetError.value = null
    resetSent.value = false
    showForgotPassword.value = true
  }

  async function submitForgotPassword() {
    const user = resetEmail.value.trim()
    if (!user) return
    resetLoading.value = true
    resetError.value = null
    resetSent.value = false
    try {
      await call('frappe.core.doctype.user.user.reset_password', { user })
      resetSent.value = true
    } catch (e) {
      resetError.value = e
    } finally {
      resetLoading.value = false
    }
  }

  return {
    email,
    password,
    showPassword,
    loginResource,
    submit,
    showForgotPassword,
    resetEmail,
    resetError,
    resetSent,
    resetLoading,
    openForgotPassword,
    submitForgotPassword,
  }
}
