<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import SelectButton from 'primevue/selectbutton'
import ToggleSwitch from 'primevue/toggleswitch'
import { SgField, SgMark, SgSurface } from '@unas-ui/core'
import { domains } from '../fixtures'

const form = reactive({
  name: '',
  domain: null as string | null,
  notifications: true,
  digest: false,
  visibility: 'Workspace',
})
const submitted = ref(false)
const nameError = computed(() =>
  submitted.value && !form.name.trim() ? 'Enter a project name before saving.' : undefined,
)
const saved = ref(false)

function submit() {
  submitted.value = true
  saved.value = false
  if (nameError.value) return
  saved.value = true
}
</script>

<template>
  <div class="pattern-page">
    <header class="pattern-head">
      <p class="sg-eyebrow">Patterns · forms</p>
      <h1 class="sg-title">Forms</h1>
      <p class="sg-lead">
        A complete form composition using SgField with PrimeVue InputText, Select, Checkbox,
        ToggleSwitch and SelectButton. Labels, hints, errors and descriptions are wired to every
        control.
      </p>
    </header>

    <SgSurface material="solid" as="section" class="pattern-card">
      <form class="form-grid" novalidate @submit.prevent="submit">
        <SgField
          v-slot="{ id, describedby, invalid }"
          label="Project name"
          hint="Shown to everyone in the workspace."
          required
          :error="nameError"
        >
          <InputText
            :id="id"
            v-model="form.name"
            :invalid="invalid"
            :aria-invalid="invalid || undefined"
            :aria-describedby="describedby"
            placeholder="e.g. Atlas"
            fluid
          />
        </SgField>

        <SgField
          v-slot="{ labelId, describedby }"
          label="Domain"
          hint="Used to group projects in navigation."
          composite
        >
          <Select
            v-model="form.domain"
            :options="domains"
            :aria-labelledby="labelId"
            :pt="{ label: { 'aria-describedby': describedby } }"
            placeholder="Select a domain"
            show-clear
            fluid
          />
        </SgField>

        <fieldset class="form-fieldset">
          <legend class="sg-field-label">Updates</legend>
          <span class="form-inline">
            <Checkbox v-model="form.notifications" binary input-id="form-notifications" />
            <label for="form-notifications">Email notifications</label>
          </span>
          <span class="form-inline">
            <ToggleSwitch v-model="form.digest" input-id="form-digest" />
            <label for="form-digest">Weekly digest</label>
          </span>
        </fieldset>

        <div class="form-fieldset">
          <span class="sg-field-label">Visibility</span>
          <SelectButton
            v-model="form.visibility"
            :options="['Workspace', 'Private']"
            :allow-empty="false"
            aria-label="Visibility"
          />
        </div>

        <div class="form-actions">
          <Button type="submit" label="Save project" />
          <Button
            type="button"
            label="Reset"
            severity="secondary"
            text
            @click="
              () => {
                form.name = ''
                form.domain = null
                form.notifications = true
                form.digest = false
                form.visibility = 'Workspace'
                submitted = false
                saved = false
              }
            "
          />
          <SgMark v-if="saved" kind="done">Project saved</SgMark>
        </div>
      </form>
    </SgSurface>
  </div>
</template>

<style scoped>
.pattern-page {
  display: flex;
  flex-direction: column;
  gap: 22px;
  max-width: 1080px;
}

.pattern-head {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pattern-card {
  padding: 24px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr));
  gap: 22px 24px;
}

.form-fieldset {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 0;
  border: 0;
}

.form-fieldset legend {
  margin-bottom: 8px;
  padding: 0;
}

.form-inline {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.form-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 16px;
  grid-column: 1 / -1;
}

.sg-field-label {
  font-size: var(--t-s);
  font-weight: var(--w-label);
}
</style>
