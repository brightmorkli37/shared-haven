<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import BaseIcon from './BaseIcon.vue'
import { openChat } from '../chat/useChat'

const open = ref(false)
const isLight = ref(false)

const links = [
  { to: '/', label: 'Home' },
  { to: '/rooms', label: 'Rooms & Pricing' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/landlords', label: 'For Landlords' },
  { to: '/contact', label: 'Contact' },
]

onMounted(() => {
  isLight.value = document.documentElement.classList.contains('light')
})

function toggleTheme() {
  isLight.value = !isLight.value
  if (isLight.value) {
    document.documentElement.classList.add('light')
    localStorage.setItem('sh_theme', 'light')
  } else {
    document.documentElement.classList.remove('light')
    localStorage.setItem('sh_theme', 'dark')
  }
}

function chat() {
  open.value = false
  openChat()
}
</script>

<template>
  <header class="sticky top-0 z-50 border-b border-mist/10 bg-night/85 backdrop-blur-md">
    <div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
      <RouterLink to="/" class="group flex items-center gap-3" @click="open = false">
        <span
          class="grid size-11 shrink-0 place-items-center bg-mint text-night transition-transform duration-300 group-hover:-translate-y-0.5"
          style="border-radius: 999px 999px 10px 10px"
        >
          <BaseIcon name="arch" :size="22" />
        </span>
        <span class="leading-none">
          <span class="block font-display text-xl tracking-tight text-mist">Shared Haven</span>
          <span class="kicker mt-1 block text-[9px] text-sun">Co-Living · Accra</span>
        </span>
      </RouterLink>

      <nav class="hidden items-center gap-7 lg:flex" aria-label="Main">
        <RouterLink
          v-for="l in links"
          :key="l.to"
          :to="l.to"
          class="nav-link text-sm font-semibold text-fog transition-colors hover:text-mist"
        >
          {{ l.label }}
        </RouterLink>
      </nav>

      <div class="flex items-center gap-3">
        <!-- Theme Toggle Button -->
        <button
          type="button"
          class="grid size-11 place-items-center rounded-full border border-mist/20 text-mist bg-slate/40 transition hover:bg-slate hover:border-mist/40 cursor-pointer"
          :aria-label="isLight ? 'Switch to dark theme' : 'Switch to light theme'"
          @click="toggleTheme"
        >
          <BaseIcon :name="isLight ? 'moon' : 'sun'" :size="18" />
        </button>

        <button type="button" class="btn-mint hidden !py-2.5 sm:inline-flex" @click="chat">
          <BaseIcon name="chat" :size="17" />
          Find your room
        </button>
        <button
          type="button"
          class="grid size-11 place-items-center rounded-full border-2 border-mist/20 text-mist lg:hidden"
          :aria-expanded="open"
          aria-label="Toggle menu"
          @click="open = !open"
        >
          <BaseIcon :name="open ? 'x' : 'menu'" :size="20" />
        </button>
      </div>
    </div>

    <Transition name="menu">
      <nav
        v-if="open"
        class="border-t border-mist/10 bg-night px-5 pb-6 pt-3 lg:hidden"
        aria-label="Mobile"
      >
        <RouterLink
          v-for="l in links"
          :key="l.to"
          :to="l.to"
          class="nav-link block border-b border-mist/10 py-3.5 font-display text-lg text-mist"
          @click="open = false"
        >
          {{ l.label }}
        </RouterLink>
        <button type="button" class="btn-mint mt-5 w-full" @click="chat">
          <BaseIcon name="chat" :size="17" />
          Find your room
        </button>
      </nav>
    </Transition>
  </header>
</template>

<style scoped>
.nav-link.router-link-exact-active {
  color: var(--color-mint);
}
.nav-link.router-link-exact-active::after {
  content: "";
  display: block;
  margin-top: 3px;
  border-bottom: 2px solid var(--color-sun);
}
.menu-enter-active,
.menu-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
