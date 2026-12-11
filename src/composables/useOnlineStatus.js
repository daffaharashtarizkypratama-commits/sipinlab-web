import { onBeforeUnmount, onMounted, ref } from 'vue'

export function useOnlineStatus() {
  const online = ref(
    typeof navigator === 'undefined' ? true : navigator.onLine,
  )

  const perbarui = () => {
    online.value = navigator.onLine
  }

  onMounted(() => {
    window.addEventListener('online', perbarui)
    window.addEventListener('offline', perbarui)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('online', perbarui)
    window.removeEventListener('offline', perbarui)
  })

  return { online }
}
