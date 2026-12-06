// Format checks for Data fields, keyed off Frappe's own Data `options`
// convention (Email / Phone / URL), the same checks desk runs. Each validator
// returns an error string, or '' when the value is fine; an empty value is
// always fine here (being required is checked separately, via `reqd`).

export function validateEmail(value) {
  if (!value) return ''
  // Deliberately simple: catches obvious typos without rejecting real addresses.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address.'
  return ''
}

export function validatePhone(value) {
  if (!value) return ''
  if (!/^\+?[\d\s()-]{4,20}$/.test(value)) return 'Enter a valid phone number.'
  return ''
}

export function validateUrl(value) {
  if (!value) return ''
  if (!/^https?:\/\/\S+$/i.test(value)) return 'Enter a link starting with http:// or https://'
  return ''
}

const DATA_VALIDATORS = {
  Email: validateEmail,
  Phone: validatePhone,
  URL: validateUrl,
}

export function getValidatorForField(field) {
  if (field.fieldtype === 'Phone') return validatePhone
  if (field.fieldtype !== 'Data') return null
  return DATA_VALIDATORS[field.options] || null
}
