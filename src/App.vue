<script setup>
import { RouterView } from 'vue-router'
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'
import ChatWidget from './components/chat/ChatWidget.vue'
</script>

<template>
  <div class="grain flex min-h-screen flex-col bg-night font-sans text-mist antialiased">
    <SiteHeader />
    <main class="flex-1">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>
    <SiteFooter />
    <ChatWidget />
  </div>
</template>
