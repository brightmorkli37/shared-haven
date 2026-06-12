import { ref } from 'vue'

// Tiny shared store so any component (header, hero, footer) can open the chatbot.
export const chatOpen = ref(false)

export function openChat() {
  chatOpen.value = true
}

export function closeChat() {
  chatOpen.value = false
}

export function toggleChat() {
  chatOpen.value = !chatOpen.value
}
