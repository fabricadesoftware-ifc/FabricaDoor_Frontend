import { onMounted, onBeforeUnmount } from 'vue'
import { toast } from 'vue3-toastify'
import { useDoorStore } from '@/stores'

// Easter egg: Konami code (↑↑↓↓←→←→BA) no teclado, ou 7 toques
// rápidos no logo, faz o buzzer da porta tocar "Never Gonna Give You Up".
const KONAMI = [
  'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
  'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'
]
const TAPS_NEEDED = 7
const TAP_WINDOW_MS = 2000

export function useRickroll(isEnabled = () => true) {
  const doorStore = useDoorStore()
  let konamiIdx = 0
  let taps = []
  let busy = false

  const trigger = async () => {
    if (busy || !isEnabled()) return
    busy = true
    try {
      await doorStore.rickroll()
      toast('🎵 Never gonna give you up, never gonna let you down...', { autoClose: 8000 })
    } catch (error) {
      const status = error?.response?.status
      if (status === 429) {
        const s = error.response.data?.retryAfter
        toast.info(`You know the rules... tente de novo em ${s ?? 60}s`)
      } else {
        toast.error('A porta não quis cantar agora')
      }
    } finally {
      busy = false
    }
  }

  const onKey = (e) => {
    const tag = e.target?.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA') return
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
    if (key === KONAMI[konamiIdx]) {
      konamiIdx += 1
      if (konamiIdx === KONAMI.length) {
        konamiIdx = 0
        trigger()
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
      trigger()
    }
  }

  onMounted(() => window.addEventListener('keydown', onKey))
  onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

  return { onLogoTap }
}
