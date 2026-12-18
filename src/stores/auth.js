import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const isLoggedIn = ref(localStorage.getItem('isLoggedIn') === 'true')

  const authenticated = computed(() => isLoggedIn.value)

  function login() {
    localStorage.setItem('isLoggedIn', 'true')
    isLoggedIn.value = true
  }

  function logout() {
    localStorage.removeItem('isLoggedIn')
    isLoggedIn.value = false
  }

  return { isLoggedIn, authenticated, login, logout }
})
