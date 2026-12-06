// Imperative doctype meta loader for code that only learns at runtime which
// doctype it needs (save-time child-row validation), and so can't use
// useMeta()'s fixed-at-setup call. Same endpoint as useMeta; cached per
// doctype for the page's lifetime, and a failed fetch isn't cached.
const cache = new Map()

export function loadDoctypeMeta(doctype) {
  if (!doctype) return Promise.resolve(null)
  if (!cache.has(doctype)) {
    const pending = fetch(`/api/v2/doctype/${encodeURIComponent(doctype)}/meta`, {
      headers: { Accept: 'application/json' },
      credentials: 'same-origin',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => json?.data || null)
      .catch(() => null)
    cache.set(doctype, pending)
    pending.then((meta) => {
      if (!meta) cache.delete(doctype)
    })
  }
  return cache.get(doctype)
}
