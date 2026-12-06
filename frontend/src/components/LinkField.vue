<template>
  <div>
    <div class="flex items-end gap-1.5">
      <Combobox
        class="min-w-0 flex-1"
        open-on-focus
        open-on-click
        :label="field.label"
        :required="!!field.reqd"
        :options="options"
        :loading="recordsResource.loading"
        :disabled="disabled"
        :placeholder="filtersPending ? 'Select a value above first' : `Select ${field.label}`"
        :model-value="modelValue ?? null"
        @update:model-value="(value) => emit('update:modelValue', value || null)"
      />
      <Button
        v-if="linkedRoute"
        variant="ghost"
        icon="lucide-arrow-up-right"
        :tooltip="`Open ${field.label}`"
        :aria-label="`Open ${field.label}`"
        @click="openLinkedRecord"
      />
    </div>
    <p v-if="field.description" class="mt-1.5 text-p-xs text-ink-gray-5">{{ field.description }}</p>

    <!-- Quick entry: just the linked doctype's required fields, like desk's
    Quick Entry dialog, so filling this field doesn't mean leaving the form. -->
    <Dialog v-model="showCreateDialog" :title="`New ${field.options}`" size="lg">
      <div class="space-y-4">
        <FormControl v-if="isPromptNamed" v-model="newRecordName" type="text" label="Name" required />
        <DynamicField
          v-for="createField in createFields"
          :key="createField.fieldname"
          :field="createField"
          :sibling-values="newRecordValues"
          v-model="newRecordValues[createField.fieldname]"
        />
        <ErrorMessage :message="createError" />
      </div>
      <template #actions>
        <div class="flex justify-end gap-2">
          <Button @click="showCreateDialog = false">Cancel</Button>
          <Button variant="solid" icon-left="lucide-plus" :loading="creating" @click="submitNewRecord">Create</Button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Button, Combobox, Dialog, ErrorMessage, FormControl, call, toast, useCall } from 'frappe-ui'
import DynamicField from '@/components/DynamicField.vue'
import { findModuleByDoctype } from '@/data/modules'
import { isDisplayField } from '@/data/useMeta'

const props = defineProps({
  field: { type: Object, required: true },
  modelValue: { default: null },
  // Extra filters ANDed into the options query (e.g. District by the chosen
  // State) - {fieldname: value | [operator, value]}.
  filters: { type: Object, default: () => ({}) },
  disabled: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue'])

// The linked doctype's title_field is what people recognize a record by;
// Frappe falls back to `name` without one.
const metaResource = useCall({
  url: `/api/v2/doctype/${props.field.options}/meta`,
  method: 'GET',
  cacheKey: `foundation-vue-kit-meta-${props.field.options}`,
})
const titleField = computed(() => metaResource.data?.title_field || 'name')

// A cascading filter (District's state) is empty until the field it depends on
// is filled. Querying without it would list every record instead of none.
const filtersPending = computed(() =>
  Object.values(props.filters).some((v) => v == null || v === '' || (Array.isArray(v) && (v[1] == null || v[1] === ''))),
)

// These are bounded master/lookup lists, not a paged view: a large fixed limit
// stands in for "all" (the v2 API has no unlimited sentinel).
const recordsResource = useCall({
  url: `/api/v2/document/${props.field.options}`,
  method: 'GET',
  params: () => ({
    fields: JSON.stringify(titleField.value === 'name' ? ['name'] : ['name', titleField.value]),
    filters: JSON.stringify(props.filters),
    limit: 1000,
  }),
  immediate: false,
})

// Fetch once the meta is in (so the first query already asks for the real
// title field), and again whenever the cascading filters change.
watch(
  () => [JSON.stringify(props.filters), filtersPending.value, !!metaResource.data],
  () => {
    if (props.field.options && metaResource.data && !filtersPending.value) recordsResource.fetch()
  },
  { immediate: true },
)

const createPermissionResource = useCall({
  url: '/api/v2/method/frappe.client.has_permission',
  method: 'GET',
  params: { doctype: props.field.options, docname: '', perm_type: 'create' },
  immediate: !!props.field.options,
  transform: (data) => data?.has_permission,
})

const options = computed(() => {
  if (filtersPending.value) return []
  // String(): an autoincrement doctype's names arrive as numbers, while the
  // stored value is always a string - they must match for the label to show.
  const opts = (recordsResource.data || []).map((r) => ({
    label: String(r[titleField.value] || r.name),
    value: String(r.name),
  }))
  if (createPermissionResource.data) {
    opts.push({
      type: 'custom',
      key: '__create__',
      label: `Create New ${props.field.label}`,
      icon: 'lucide-plus',
      onClick: openCreateDialog,
    })
  }
  return opts
})

// Desk's Link field has an arrow to open the linked record. Here only a doctype
// that has a page of its own (in an App Module Setting) can be opened.
const router = useRouter()
const linkedModuleItem = computed(() => findModuleByDoctype(props.field.options))
const linkedRoute = computed(() => (props.modelValue && linkedModuleItem.value ? linkedModuleItem.value.route : null))

function openLinkedRecord() {
  router.push({ name: 'DoctypeForm', params: { doctypeRoute: linkedRoute.value, name: props.modelValue } })
}

// --- Quick create -----------------------------------------------------------
const showCreateDialog = ref(false)
const newRecordValues = reactive({})
const newRecordName = ref('')
const creating = ref(false)
const createError = ref(null)

const isPromptNamed = computed(() => metaResource.data?.autoname === 'prompt')
const createFields = computed(() =>
  (metaResource.data?.fields || []).filter((f) => f.reqd && isDisplayField(f) && f.fieldtype !== 'Table'),
)

function openCreateDialog() {
  // A doctype with a page of its own opens its full "new" form instead.
  if (linkedModuleItem.value) {
    router.push({ name: 'DoctypeNew', params: { doctypeRoute: linkedModuleItem.value.route } })
    return
  }
  for (const key of Object.keys(newRecordValues)) delete newRecordValues[key]
  newRecordName.value = ''
  createError.value = null
  showCreateDialog.value = true
}

async function submitNewRecord() {
  if (isPromptNamed.value && !newRecordName.value.trim()) {
    createError.value = 'Name is required.'
    return
  }
  creating.value = true
  createError.value = null
  try {
    const doc = { doctype: props.field.options, ...newRecordValues }
    if (isPromptNamed.value) doc.name = newRecordName.value.trim()
    const created = await call('frappe.client.insert', { doc })
    toast.success(`${props.field.options} created`)
    showCreateDialog.value = false
    recordsResource.fetch()
    emit('update:modelValue', String(created.name))
  } catch (e) {
    createError.value = e
  } finally {
    creating.value = false
  }
}
</script>
