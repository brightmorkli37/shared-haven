<script setup>
import { RouterLink } from 'vue-router'
import BaseIcon from './BaseIcon.vue'
import LightsDivider from './LightsDivider.vue'
import { BUSINESS, waLink } from '../data/business'
import { openChat } from '../chat/useChat'

const year = new Date().getFullYear()
const whatsapp = waLink('Hello Shared Haven! I found you through your website.')
</script>

<template>
  <footer class="mt-24">
    <LightsDivider />
    <div class="bg-deep text-mist">
      <div class="mx-auto max-w-6xl px-5 py-16">
        <p class="font-display text-4xl leading-tight tracking-tight sm:text-5xl">
          One month&rsquo;s rent.
          <span class="text-mint">Not two years.</span>
        </p>

        <div class="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 class="kicker text-sun">Our houses</h3>
            <p class="mt-4 text-sm leading-relaxed text-fog">{{ BUSINESS.address }}</p>
            <RouterLink
              to="/rooms"
              class="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-mint hover:underline"
            >
              <BaseIcon name="pin" :size="15" /> See every house &amp; price
            </RouterLink>
          </div>

          <div>
            <h3 class="kicker text-sun">Support hours</h3>
            <ul class="mt-4 space-y-2 text-sm text-fog">
              <li v-for="h in BUSINESS.hours" :key="h.days" class="flex justify-between gap-4">
                <span>{{ h.days }}</span>
                <span class="font-mono">{{ h.time }}</span>
              </li>
            </ul>
            <p class="mt-3 text-sm text-fog/60">{{ BUSINESS.payments }}</p>
          </div>

          <div>
            <h3 class="kicker text-sun">Pages</h3>
            <ul class="mt-4 space-y-2 text-sm">
              <li><RouterLink class="text-fog hover:text-mist" to="/">Home</RouterLink></li>
              <li><RouterLink class="text-fog hover:text-mist" to="/rooms">Rooms &amp; Pricing</RouterLink></li>
              <li><RouterLink class="text-fog hover:text-mist" to="/how-it-works">How It Works</RouterLink></li>
              <li><RouterLink class="text-fog hover:text-mist" to="/landlords">For Landlords</RouterLink></li>
              <li><RouterLink class="text-fog hover:text-mist" to="/contact">Contact</RouterLink></li>
            </ul>
          </div>

          <div>
            <h3 class="kicker text-sun">Talk to us</h3>
            <a
              :href="whatsapp"
              target="_blank"
              rel="noopener"
              class="mt-4 inline-flex items-center gap-2 rounded-full bg-mint px-5 py-2.5 text-sm font-bold text-night transition hover:bg-sun"
            >
              <BaseIcon name="whatsapp" :size="17" />
              {{ BUSINESS.whatsappDisplay }}
            </a>
            <button
              type="button"
              class="mt-3 block text-sm font-bold text-fog underline decoration-sun/60 underline-offset-4 hover:text-mist"
              @click="openChat"
            >
              Or ask our chatbot — it never sleeps
            </button>
          </div>
        </div>

        <div
          class="mt-14 flex flex-col gap-2 border-t border-mist/10 pt-6 text-xs text-fog/60 sm:flex-row sm:items-center sm:justify-between"
        >
          <p>© {{ year }} {{ BUSINESS.name }} · Accra, Ghana</p>
          <p class="font-mono">
            Lights on in every window ⌂
            <RouterLink to="/admin" class="ml-3 text-fog/40 hover:text-fog">Staff</RouterLink>
          </p>
        </div>
      </div>
    </div>
  </footer>
</template>
