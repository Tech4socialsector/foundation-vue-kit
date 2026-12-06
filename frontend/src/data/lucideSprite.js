// Icon names stored in data (App Module Setting's icon fields) are only known
// at runtime, so they can't be compiled into `lucide-*` Tailwind classes ahead
// of time. Instead the Lucide sprite (one <symbol> per icon) ships as a static
// asset, is fetched once on first use, and injected into the document, where
// <use href="#name"> can reference any icon.
import spriteUrl from 'lucide-static/sprite.svg?url'

let spriteEl = null
let loadPromise = null

export function ensureLucideSpriteLoaded() {
  // One shared in-flight promise, so every caller waits for the same fetch.
  if (!loadPromise) {
    loadPromise = (async () => {
      try {
        const res = await fetch(spriteUrl)
        const container = document.createElement('div')
        container.innerHTML = await res.text()
        const svg = container.querySelector('svg')
        if (svg) {
          svg.id = 'lucide-sprite'
          svg.style.display = 'none'
          document.body.prepend(svg)
          spriteEl = svg
        }
      } catch (e) {
        loadPromise = null
        console.error('Failed to load the Lucide icon sprite', e)
      }
    })()
  }
  return loadPromise
}

export function hasLucideSymbol(name) {
  return !!spriteEl?.querySelector(`symbol#${CSS.escape(name)}`)
}
