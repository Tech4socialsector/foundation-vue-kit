// Evaluates Frappe's DocField `depends_on` convention, the same way desk does
// (frappe.utils.eval / layout.js's evaluate_depends_on_value): an "eval:"
// prefix is JS evaluated with `doc` (and `parent`, for a child-table row) in
// scope, e.g. "eval:doc.age>14". Anything else is a bare fieldname - a truthy
// value (or a non-empty array, for a Table/Table MultiSelect) means "show".
// Also used for `mandatory_depends_on`.
const cache = new Map()

export function evaluateDependsOn(expression, values, parent) {
  if (!expression) return true
  if (typeof expression === 'boolean') return expression

  if (expression.startsWith('eval:')) {
    const code = expression.slice(5)
    let fn = cache.get(code)
    if (!fn) {
      try {
        // eslint-disable-next-line no-new-func
        fn = new Function('doc', 'parent', `let out = ${code}; return out`)
      } catch {
        return true
      }
      cache.set(code, fn)
    }
    try {
      return !!fn(values || {}, parent || {})
    } catch {
      // A field the expression reads not existing yet (still loading) must not
      // break the form - treat as false, as desk does for a thrown expression.
      return false
    }
  }

  const value = values?.[expression]
  if (Array.isArray(value)) return value.length > 0
  return !!value
}
