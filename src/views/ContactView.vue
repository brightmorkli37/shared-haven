<script setup>
import { ref, onMounted } from 'vue'
import BaseIcon from '../components/BaseIcon.vue'
import { BUSINESS, waLink } from '../data/business'
import { PROPERTIES } from '../data/properties'
import { openChat } from '../chat/useChat'

const whatsapp = waLink(`Hello ${BUSINESS.shortName}! I'd like to talk about a room.`)

const isOpenNow = ref(false)

function checkOpenStatus() {
  const now = new Date()
  
  // Ghana is on GMT/UTC+0 timezone all year.
  // We can calculate UTC time directly.
  const utcDay = now.getUTCDay() // 0 = Sun, 1 = Mon, ... 6 = Sat
  const utcHours = now.getUTCHours()
  const utcMinutes = now.getUTCMinutes()
  const timeInMinutes = utcHours * 60 + utcMinutes

  if (utcDay >= 1 && utcDay <= 5) {
    // Mon - Fri: 9am (540) to 6pm (1080)
    isOpenNow.value = timeInMinutes >= 540 && timeInMinutes <= 1080
  } else if (utcDay === 6) {
    // Sat: 10am (600) to 4pm (960)
    isOpenNow.value = timeInMinutes >= 600 && timeInMinutes <= 960
  } else {
    // Sun: Closed
    isOpenNow.value = false
  }
}

onMounted(() => {
  checkOpenStatus()
  setInterval(checkOpenStatus, 60000)
})
</script>

<template>
  <div class="mx-auto max-w-6xl px-5 pb-8 pt-16">
    <header class="max-w-2xl">
      <p class="kicker rise text-mint">Contact</p>
      <h1 class="rise mt-4 font-display text-5xl leading-[1.06] tracking-tight text-mist sm:text-6xl" style="animation-delay: 0.1s">
        Talk to a <span class="text-sun">human.</span>
      </h1>
      <p class="rise mt-6 text-lg leading-relaxed text-fog" style="animation-delay: 0.2s">
        We run on WhatsApp — viewings, applications, maintenance, landlord deals, all of it.
        Message us during support hours and a real person replies; the chatbot covers the rest of
        the clock.
      </p>
    </header>

    <div class="mt-14 grid gap-8 lg:grid-cols-[1fr_1.15fr]">
      <!-- info column -->
      <div class="space-y-6">
        <div v-reveal class="plan rounded-3xl bg-slate/30 border border-mist/10 p-8 text-mist glass">
          <div class="flex items-start gap-4">
            <span class="grid size-12 shrink-0 place-items-center bg-night text-sun" style="border-radius: 999px 999px 10px 10px">
              <BaseIcon name="pin" :size="22" />
            </span>
            <div class="flex-1">
              <h2 class="font-display text-xl">Where we are</h2>
              <p class="mt-2 text-sm leading-relaxed text-fog">
                Four houses across Accra — viewings are by appointment, so message us and we'll
                meet you at the door.
              </p>
              <ul class="mt-3 flex flex-wrap gap-2">
                <li v-for="p in PROPERTIES" :key="p.id" class="plate">{{ p.area }}</li>
              </ul>
            </div>
          </div>

          <div class="mt-7 flex items-start gap-4 border-t border-mist/10 pt-7">
            <span class="grid size-12 shrink-0 place-items-center bg-night text-sun" style="border-radius: 999px 999px 10px 10px">
              <BaseIcon name="clock" :size="22" />
            </span>
            <div class="flex-1">
              <div class="flex items-center justify-between gap-4 flex-wrap">
                <h2 class="font-display text-xl">Support hours</h2>
                <span 
                  class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
                  :class="isOpenNow ? 'bg-mint text-night shadow-glow' : 'bg-sun text-night shadow-plate'"
                >
                  <span class="size-1.5 rounded-full animate-pulse bg-current" />
                  {{ isOpenNow ? 'Open Now' : 'Closed' }}
                </span>
              </div>
              <ul class="mt-3 space-y-2 text-sm">
                <li v-for="h in BUSINESS.hours" :key="h.days" class="flex justify-between gap-4 text-fog">
                  <span>{{ h.days }}</span>
                  <span class="font-mono font-bold text-mist">{{ h.time }}</span>
                </li>
              </ul>
              <p class="mt-3 text-xs text-fog/60">The website chatbot answers 24/7, even when the team is asleep.</p>
            </div>
          </div>

          <div class="mt-7 flex items-start gap-4 border-t border-mist/10 pt-7">
            <span class="grid size-12 shrink-0 place-items-center bg-night text-sun" style="border-radius: 999px 999px 10px 10px">
              <BaseIcon name="wallet" :size="22" />
            </span>
            <div>
              <h2 class="font-display text-xl">Payment</h2>
              <p class="mt-2 text-sm leading-relaxed text-fog">
                {{ BUSINESS.payments }}. Digital receipt for every payment, rent reminder five days
                before it's due.
              </p>
            </div>
          </div>
        </div>

        <div v-reveal="100" class="rounded-3xl bg-mint p-8 text-night border border-mint shadow-lifted relative overflow-hidden flex flex-col justify-between">
          <BaseIcon name="whatsapp" :size="120" class="pointer-events-none absolute -right-3 -top-3 text-night/10" />
          <div>
            <h2 class="font-display text-2xl">WhatsApp is fastest</h2>
            <p class="mt-2 text-sm leading-relaxed text-night/75">
              Viewings, applications, landlord offers, maintenance — one number handles everything,
              and you keep the paper trail.
            </p>
          </div>
          <div>
            <a
              :href="whatsapp"
              target="_blank"
              rel="noopener"
              class="btn-night mt-6 w-full cursor-pointer"
            >
              <BaseIcon name="whatsapp" :size="18" /> {{ BUSINESS.whatsappDisplay }}
            </a>
            <button
              type="button"
              class="mt-3 w-full text-center text-sm font-bold text-night/70 underline decoration-night/40 underline-offset-4 hover:text-night cursor-pointer"
              @click="openChat"
            >
              After hours? Ask the chatbot instead
            </button>
          </div>
        </div>
      </div>

      <!-- map -->
      <div v-reveal="150" class="overflow-hidden rounded-3xl shadow-lifted ring-1 ring-mist/15">
        <iframe
          :src="BUSINESS.mapEmbed"
          class="h-full min-h-[420px] w-full lg:min-h-full"
          style="border: 0"
          loading="lazy"
          allowfullscreen
          referrerpolicy="no-referrer-when-downgrade"
          title="Map showing the Shared Haven neighbourhoods in Accra"
        />
      </div>
    </div>

    <!-- viewing hint -->
    <div v-reveal class="mt-10 flex flex-wrap items-center gap-4 rounded-3xl border border-mist/10 bg-slate/30 px-6 py-5 glass hover-glow transition-all duration-300">
      <BaseIcon name="key" :size="20" class="text-sun" />
      <p class="text-sm text-fog">
        <strong class="text-mist">Booking a viewing:</strong> message us on WhatsApp with the
        house you want to see and two times that work for you — we'll confirm one and meet you
        there. Bring your Ghana Card if you want to apply on the spot.
      </p>
    </div>
  </div>
</template>
