<script setup>
import { RouterView } from 'vue-router'
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'
import ChatWidget from './components/chat/ChatWidget.vue'
</script>

<template>
  <div class="grain relative flex min-h-screen flex-col bg-night font-sans text-mist antialiased overflow-x-hidden">
    <!-- Ambient glowing backdrop blobs -->
    <div class="pointer-events-none absolute -top-40 right-10 z-0 h-[500px] w-[500px] rounded-full bg-mint/[0.06] blur-[120px] animate-drift-1" aria-hidden="true" />
    <div class="pointer-events-none absolute top-1/3 -left-40 z-0 h-[600px] w-[600px] rounded-full bg-sun/[0.04] blur-[140px] animate-drift-2" aria-hidden="true" />
    <div class="pointer-events-none absolute bottom-40 right-[-10%] z-0 h-[500px] w-[500px] rounded-full bg-mint/[0.03] blur-[120px] animate-drift-1" aria-hidden="true" />

    <SiteHeader class="relative z-50" />
    <main class="relative z-10 flex-1">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>
    <SiteFooter class="relative z-10" />
    <ChatWidget class="relative z-[70]" />
  </div>
</template>
