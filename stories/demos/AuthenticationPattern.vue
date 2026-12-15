<script setup lang="ts">
import { computed, ref } from 'vue'
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import InputOtp from 'primevue/inputotp'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import SelectButton from 'primevue/selectbutton'
import { ArrowLeft, LockKeyhole } from 'lucide-vue-next'
import { SgAlert, SgBrand, SgField, SgKbd, SgMark, SgSurface } from '@unas-ui/core'

type Mode = 'Sign in' | 'Sign up' | 'Reset password' | 'Two-factor'

const mode = ref<Mode>('Sign in')
const modes: Mode[] = ['Sign in', 'Sign up', 'Reset password', 'Two-factor']

const email = ref('')
const password = ref('')
const name = ref('')
const remember = ref(true)
const accepted = ref(false)
const otp = ref('')
const error = ref('')
const success = ref('')

const copy = computed(() => {
  switch (mode.value) {
    case 'Sign up':
      return {
        title: 'Create your account',
        description: 'Start a new workspace or join an existing team.',
        submit: 'Create account',
      }
    case 'Reset password':
      return {
        title: 'Reset your password',
        description: 'We will email you a secure link to choose a new password.',
        submit: 'Send reset link',
      }
    case 'Two-factor':
      return {
        title: 'Verify it is you',
        description: 'Enter the six-digit code from your authenticator app.',
        submit: 'Verify code',
      }
    default:
      return {
        title: 'Welcome back',
        description: 'Sign in to continue to your workspace.',
        submit: 'Sign in',
      }
  }
})

function switchMode(next: Mode) {
  mode.value = next
  error.value = ''
  success.value = ''
}

function submit() {
  error.value = ''
  success.value = ''
  if (mode.value === 'Sign in') {
    if (!email.value.trim() || !password.value) {
      error.value = 'Enter your email address and password to continue.'
      return
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim())) {
      error.value = 'Enter a valid email address.'
      return
    }
    success.value = 'Signed in. Redirecting to your workspace…'
  } else if (mode.value === 'Sign up') {
    if (!name.value.trim() || !email.value.trim() || !password.value) {
      error.value = 'Complete every field to create your account.'
      return
    }
    if (!accepted.value) {
      error.value = 'Accept the terms of service to continue.'
      return
    }
    success.value = 'Account created. Check your inbox to verify your email address.'
  } else if (mode.value === 'Reset password') {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim())) {
      error.value = 'Enter the email address associated with your account.'
      return
    }
    success.value = 'If an account exists for this address, a reset link is on its way.'
  } else {
    if (!/^\d{6}$/.test(otp.value)) {
      error.value = 'Enter the six-digit code from your authenticator app.'
      return
    }
    success.value = 'Code verified. Welcome back.'
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-shell">
      <div class="auth-demo">
        <span class="sg-caption">Preview state</span>
        <SelectButton
          :model-value="mode"
          :options="modes"
          :allow-empty="false"
          aria-label="Authentication screen"
          @update:model-value="switchMode"
        />
      </div>

      <SgSurface material="solid" class="auth-card">
        <header class="auth-head">
          <SgBrand label="ATLAS" />
          <h1 class="auth-title">{{ copy.title }}</h1>
          <p class="auth-desc">{{ copy.description }}</p>
        </header>

        <SgAlert v-if="error" tone="danger" :live="true" :title="error" />
        <SgAlert v-if="success" tone="success" :live="true" :title="success" />

        <form class="auth-form" novalidate @submit.prevent="submit">
          <template v-if="mode === 'Sign in'">
            <SgField v-slot="{ id }" label="Email address" required>
              <InputText
                :id="id"
                v-model="email"
                type="email"
                autocomplete="email"
                placeholder="you@company.com"
                fluid
              />
            </SgField>
            <SgField v-slot="{ id }" label="Password" required>
              <Password
                :id="id"
                v-model="password"
                toggle-mask
                :feedback="false"
                placeholder="Enter your password"
                autocomplete="current-password"
                :input-props="{ 'aria-expanded': undefined, 'aria-haspopup': undefined }"
                fluid
              />
            </SgField>
            <div class="auth-row">
              <label class="auth-check" for="auth-remember">
                <Checkbox v-model="remember" binary input-id="auth-remember" />
                Remember this device
              </label>
              <button type="button" class="sg-link" @click="switchMode('Reset password')">
                Forgot password?
              </button>
            </div>
          </template>

          <template v-else-if="mode === 'Sign up'">
            <SgField v-slot="{ id }" label="Full name" required>
              <InputText :id="id" v-model="name" autocomplete="name" placeholder="Maya Lin" fluid />
            </SgField>
            <SgField v-slot="{ id }" label="Work email" required>
              <InputText
                :id="id"
                v-model="email"
                type="email"
                autocomplete="email"
                placeholder="you@company.com"
                fluid
              />
            </SgField>
            <SgField
              v-slot="{ id }"
              label="Password"
              hint="Use at least 10 characters with a mix of letters and numbers."
              required
            >
              <Password
                :id="id"
                v-model="password"
                toggle-mask
                autocomplete="new-password"
                :input-props="{ role: 'combobox' }"
                fluid
              />
            </SgField>
            <label class="auth-check" for="auth-terms">
              <Checkbox v-model="accepted" binary input-id="auth-terms" />
              <span> I agree to the terms of service and privacy policy. </span>
            </label>
          </template>

          <template v-else-if="mode === 'Reset password'">
            <SgField v-slot="{ id }" label="Email address" required>
              <InputText
                :id="id"
                v-model="email"
                type="email"
                autocomplete="email"
                placeholder="you@company.com"
                fluid
              />
            </SgField>
            <button type="button" class="back-link sg-link" @click="switchMode('Sign in')">
              <ArrowLeft :size="14" :stroke-width="1.7" aria-hidden="true" />
              Back to sign in
            </button>
          </template>

          <template v-else>
            <div class="otp-block">
              <span class="sg-label">Verification code</span>
              <InputOtp
                v-model="otp"
                :length="6"
                :pt="{ pcInputText: { root: { 'aria-label': 'Verification code digit' } } }"
              />
            </div>
            <button type="button" class="back-link sg-link" @click="switchMode('Sign in')">
              <ArrowLeft :size="14" :stroke-width="1.7" aria-hidden="true" />
              Back to sign in
            </button>
          </template>

          <Button type="submit" :label="copy.submit" rounded class="auth-submit" />
        </form>

        <footer class="auth-foot">
          <template v-if="mode === 'Sign in'">
            <span class="sg-meta">New to Atlas?</span>
            <button type="button" class="sg-link" @click="switchMode('Sign up')">
              Create an account
            </button>
          </template>
          <template v-else-if="mode === 'Sign up'">
            <span class="sg-meta">Already have an account?</span>
            <button type="button" class="sg-link" @click="switchMode('Sign in')">Sign in</button>
          </template>
          <template v-else-if="mode === 'Reset password'">
            <span class="sg-meta">Remembered it?</span>
            <button type="button" class="sg-link" @click="switchMode('Sign in')">Sign in</button>
          </template>
          <template v-else>
            <span class="sg-meta">Lost your device?</span>
            <button type="button" class="sg-link" @click="switchMode('Reset password')">
              Use a recovery code
            </button>
          </template>
        </footer>
      </SgSurface>

      <div class="auth-notes">
        <SgMark kind="done">Session protected with two-factor authentication</SgMark>
        <span class="sg-meta">
          Press <SgKbd keys="mod+K" /> for the command palette in the application shell.
        </span>
        <LockKeyhole :size="16" :stroke-width="1.6" aria-hidden="true" class="lock" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  min-height: 620px;
  place-items: center;
  padding: var(--s5) var(--s3);
  border-radius: var(--r-l);
  background:
    radial-gradient(
      70% 60% at 100% 0%,
      color-mix(in srgb, var(--now) 15%, transparent),
      transparent 60%
    ),
    radial-gradient(
      60% 60% at 0% 100%,
      color-mix(in srgb, var(--sand) 18%, transparent),
      transparent 60%
    ),
    var(--ground);
}

.auth-shell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s4);
  width: min(460px, 100%);
  max-width: 100%;
  min-width: 0;
}

.auth-demo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--s2);
  max-width: 100%;
  min-width: 0;
}

.auth-card {
  display: flex;
  flex-direction: column;
  gap: var(--s4);
  width: 100%;
  min-width: 0;
  padding: var(--s5);
}

.auth-head {
  display: flex;
  flex-direction: column;
  gap: var(--s2);
}

.auth-title {
  margin-top: var(--s2);
  color: var(--ink);
  font-family: var(--f-display);
  font-size: var(--t-2xl);
  font-weight: var(--w-display);
  letter-spacing: var(--tracking-display);
  line-height: 1.1;
}

.auth-desc {
  color: var(--ink-2);
  font-size: var(--t-m);
  line-height: var(--lh-read);
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: var(--s4);
}

.auth-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--s2);
}

.auth-check {
  display: inline-flex;
  align-items: flex-start;
  gap: var(--s2);
  color: var(--ink-2);
  font-size: var(--t-s);
  line-height: var(--lh-ui);
  cursor: pointer;
}

.otp-block {
  display: flex;
  flex-direction: column;
  gap: var(--s2);
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: var(--s1);
  align-self: flex-start;
  color: var(--ink-2);
  font-size: var(--t-s);
  text-decoration: none;
}

.auth-submit {
  justify-content: center;
  width: 100%;
}

.auth-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--s2);
  padding-top: var(--s3);
  border-top: 1px solid var(--rule-soft);
}

.auth-notes {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--s2) var(--s3);
  text-align: center;
}

.lock {
  color: var(--ink-3);
}

@media (width <= 480px) {
  .auth-card {
    padding: var(--s4);
  }

  .auth-page {
    padding: var(--s4) var(--s2);
  }
}
</style>
