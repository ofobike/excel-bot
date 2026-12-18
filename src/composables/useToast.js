import { ref, onBeforeUnmount } from 'vue'

export function useToast() {
  const showToast = ref(false)
  const toastType = ref('success')
  const toastTitle = ref('')
  const toastMessage = ref('')
  let toastTimer = null

  function showNotification(type, title, message, duration = 3000) {
    if (toastTimer) {
      clearTimeout(toastTimer)
    }
    toastType.value = type
    toastTitle.value = title
    toastMessage.value = message
    showToast.value = true
    toastTimer = setTimeout(() => {
      showToast.value = false
    }, duration)
  }

  onBeforeUnmount(() => {
    if (toastTimer) {
      clearTimeout(toastTimer)
    }
  })

  return {
    showToast,
    toastType,
    toastTitle,
    toastMessage,
    showNotification
  }
}
