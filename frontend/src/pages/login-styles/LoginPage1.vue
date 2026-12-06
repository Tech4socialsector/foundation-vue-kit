<template>
  <div class="flex min-h-screen flex-col bg-white dark:bg-gray-900 lg:flex-row">
    <!-- Left: brand panel with a decorative preview card, not scattered
    icons - gives the panel real content instead of empty gradient space. -->
    <div
      class="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-gray-900 to-gray-700 p-10 text-white lg:flex lg:w-[46%] xl:w-2/5"
    >
      <div
        class="pointer-events-none absolute inset-0 opacity-[0.06]"
        aria-hidden="true"
        style="background-image: linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px); background-size: 2.75rem 2.75rem"
      />

      <div class="login-in relative z-10 flex items-center gap-3" style="--d: 0ms">
        <div class="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl bg-white/10 text-lg font-semibold">
          FK
        </div>
        <span class="text-lg font-semibold leading-tight">Foundation Vue Kit</span>
      </div>

      <div class="login-in relative z-10" style="--d: 80ms">
        <h1 class="max-w-sm text-3xl font-semibold leading-tight">{{ headline }}</h1>
        <p class="mt-3 max-w-sm text-sm text-white/75">{{ description }}</p>

        <div class="login-float mt-8 flex w-full max-w-xs items-center gap-3 rounded-2xl bg-white/10 p-4 shadow-xl backdrop-blur-sm">
          <span class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-white/15">
            <LucideIcon name="layout-grid" class="h-5 w-5" />
          </span>
          <span class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-white/15">
            <LucideIcon name="users" class="h-5 w-5" />
          </span>
          <span class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-white/15">
            <LucideIcon name="shield-check" class="h-5 w-5" />
          </span>
          <span class="min-w-0 flex-1 truncate text-xs text-white/70">Layout, records and access, built in</span>
        </div>
      </div>

      <p class="login-in relative z-10 text-xs text-white/50" style="--d: 160ms">
        &copy; {{ new Date().getFullYear() }} Foundation Vue Kit
      </p>
    </div>

    <!-- Mobile-only branded strip - same gradient, condensed. -->
    <div class="login-in relative flex items-center gap-3 overflow-hidden bg-gradient-to-br from-gray-900 to-gray-700 p-6 text-white lg:hidden" style="--d: 0ms">
      <div class="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg bg-white/10 text-sm font-semibold">FK</div>
      <span class="text-lg font-semibold leading-tight">Foundation Vue Kit</span>
    </div>

    <div class="flex flex-1 items-center justify-center bg-white px-6 py-10 dark:bg-gray-900 sm:px-10">
      <div class="login-in w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900" style="--d: 40ms">
        <div class="text-center">
          <h2 class="text-xl font-semibold text-gray-900 dark:text-gray-100">Welcome back</h2>
          <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Log in to continue to your dashboard.</p>
        </div>

        <form
          class="login-form mt-6 flex flex-col gap-5 rounded-xl p-0.5 transition-colors"
          :class="shake && 'login-form-shake'"
          @submit.prevent="form.submit"
          @animationend="shake = false"
        >
          <FormControl v-model="form.email.value" type="text" label="Email" autocomplete="username" required>
            <template #prefix>
              <LucideIcon name="mail" class="h-4 w-4 text-gray-400" />
            </template>
          </FormControl>
          <div>
            <FormControl
              v-model="form.password.value"
              :type="form.showPassword.value ? 'text' : 'password'"
              label="Password"
              autocomplete="current-password"
              required
            >
              <template #prefix>
                <LucideIcon name="lock" class="h-4 w-4 text-gray-400" />
              </template>
              <template #suffix>
                <Button
                  variant="ghost"
                  size="sm"
                  type="button"
                  tabindex="-1"
                  :icon="form.showPassword.value ? 'lucide-eye-off' : 'lucide-eye'"
                  @click="form.showPassword.value = !form.showPassword.value"
                />
              </template>
            </FormControl>
            <Button variant="ghost" size="sm" class="mt-1 !px-0" type="button" @click="form.openForgotPassword">
              Forgot password?
            </Button>
          </div>
          <ErrorMessage :message="form.loginResource.error" />
          <Button icon-left="lucide-log-in" variant="solid" size="md" type="submit" :loading="form.loginResource.loading">
            Log in
          </Button>
        </form>
      </div>
    </div>

    <ForgotPasswordDialog v-model="form.showForgotPassword.value" :form="form" />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { Button, ErrorMessage, FormControl } from 'frappe-ui'
import LucideIcon from '@/components/LucideIcon.vue'
import ForgotPasswordDialog from '@/components/ForgotPasswordDialog.vue'
import { useLoginForm } from '@/composables/useLoginForm'

defineProps({
  headline: { type: String, default: 'Shared Vue 3 + frappe-ui base for Foundation apps.' },
  description: {
    type: String,
    default: 'Build once, reuse the layout and generic record screens across every app on this base.',
  },
})

const form = useLoginForm()
const shake = ref(false)
watch(
  () => form.loginResource.error,
  (error) => {
    if (error) shake.value = true
  },
)
</script>

<style scoped>
.login-in {
  opacity: 0;
  animation: login-fade-in 0.6s ease-out var(--d, 0ms) forwards;
}
@keyframes login-fade-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-float {
  animation: login-float 5s ease-in-out infinite;
}
@keyframes login-float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-6px);
  }
}

.login-form-shake {
  animation: login-form-shake 0.4s ease-in-out;
}
@keyframes login-form-shake {
  10%,
  90% {
    transform: translateX(-1px);
  }
  20%,
  80% {
    transform: translateX(2px);
  }
  30%,
  50%,
  70% {
    transform: translateX(-4px);
  }
  40%,
  60% {
    transform: translateX(4px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .login-in,
  .login-float,
  .login-form-shake {
    animation: none;
    opacity: 1;
  }
}
</style>
