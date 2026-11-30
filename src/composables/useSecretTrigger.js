import { onMounted, onBeforeUnmount } from 'vue'

// Easter egg: Konami code (↑↑↓↓←→←→BA) no teclado, ou 7 toques
// rápidos no logo (celular), chamam onTrigger.
const KONAMI = [
  'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
  'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'
]
const TAPS_NEEDED = 7
const TAP_WINDOW_MS = 2000

export function useSecretTrigger(onTrigger, isEnabled = () => true) {
  let konamiIdx = 0
  let taps = []

  const fire = () => {
    if (isEnabled()) onTrigger()
  }

  const onKey = (e) => {
    const tag = e.target?.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA') return
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
    if (key === KONAMI[konamiIdx]) {
      konamiIdx += 1
      if (konamiIdx === KONAMI.length) {
        konamiIdx = 0
        fire()
      }
    } else {
      konamiIdx = key === KONAMI[0] ? 1 : 0
    }
  }

  const onLogoTap = () => {
    const now = Date.now()
    taps = taps.filter((t) => now - t < TAP_WINDOW_MS)
    taps.push(now)
    if (taps.length >= TAPS_NEEDED) {
      taps = []
      fire()
    }
  }

  onMounted(() => window.addEventListener('keydown', onKey))
  onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

  return { onLogoTap }
}
