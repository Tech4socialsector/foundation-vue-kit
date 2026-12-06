<template>
  <div>
    <MultiSelect
      class="w-full"
      :label="field.label"
      :description="field.description"
      :required="!!field.reqd"
      :disabled="disabled"
      :model-value="selectedValues"
      :options="options"
      :placeholder="`Select ${targetDoctype}...`"
      @update:model-value="onUpdate"
    />
    <div v-if="options.length && !disabled" class="mt-1 flex items-center gap-1">
      <Button v-if="selectedValues.length < options.length" variant="ghost" @click="onUpdate(options.map((o) => o.value))">
        Select all
      </Button>
      <Button v-if="selectedValues.length" variant="ghost" @click="onUpdate([])">Clear all</Button>
    </div>
  </div>
</template>

<script setup>
import { computed, watch } from 'vue'
import { Button, MultiSelect, useCall } from 'frappe-ui'

const props = defineProps({
  field: { type: Object, required: true },
  modelValue: { type: Array, default: () => [] },
  disabled: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue'])

// A Table MultiSelect's child doctype (field.options) has one meaningful
// field: the Link to the doctype being picked from (App Module Setting Role's
// `role` links to Role). Its meta says which field and which doctype.
const childMetaResource = useCall({
  url: `/api/v2/doctype/${props.field.options}/meta`,
  method: 'GET',
  cacheKey: `foundation-vue-kit-meta-${props.field.options}`,
})
const linkField = computed(() => (childMetaResource.data?.fields || []).find((f) => f.fieldtype === 'Link') || null)
const targetDoctype = computed(() => linkField.value?.options || '')

// useCall's url must be a ref/computed to follow the target doctype.
const targetRecordsResource = useCall({
  url: computed(() => `/api/v2/document/${targetDoctype.value}`),
  method: 'GET',
  // An options list, not a paged view: a large fixed limit stands in for "all".
  params: () => ({ fields: JSON.stringify(['name']), limit: 1000 }),
  immediate: false,
})
watch(targetDoctype, (value) => value && targetRecordsResource.fetch(), { immediate: true })

const options = computed(() => (targetRecordsResource.data || []).map((r) => ({ label: String(r.name), value: String(r.name) })))

const selectedValues = computed(() => {
  if (!linkField.value) return []
  return (props.modelValue || []).map((row) => row[linkField.value.fieldname]).filter(Boolean)
})

function onUpdate(values) {
  if (!linkField.value) return
  // Keep the existing rows for values still picked (their names and audit fields).
  const existing = new Map((props.modelValue || []).map((row) => [row[linkField.value.fieldname], row]))
  emit(
    'update:modelValue',
    values.map((v) => existing.get(v) || { [linkField.value.fieldname]: v }),
  )
}
</script>
