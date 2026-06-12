<script setup>
import BaseIcon from '../components/BaseIcon.vue'
import { BUSINESS, waLink } from '../data/business'
import { PROPERTIES } from '../data/properties'
import { openChat } from '../chat/useChat'

const whatsapp = waLink(`Hello ${BUSINESS.shortName}! I'd like to talk about a room.`)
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
        <div v-reveal class="plan rounded-3xl bg-slate p-8 text-mist ring-1 ring-mist/10">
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
              <h2 class="font-display text-xl">Support hours</h2>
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

        <div v-reveal="100" class="rounded-3xl bg-mint p-8 text-night">
          <h2 class="font-display text-2xl">WhatsApp is fastest</h2>
          <p class="mt-2 text-sm leading-relaxed text-night/75">
            Viewings, applications, landlord offers, maintenance — one number handles everything,
            and you keep the paper trail.
          </p>
          <a
            :href="whatsapp"
            target="_blank"
            rel="noopener"
            class="btn-night mt-6 w-full"
          >
            <BaseIcon name="whatsapp" :size="18" /> {{ BUSINESS.whatsappDisplay }}
          </a>
          <button
            type="button"
            class="mt-3 w-full text-center text-sm font-bold text-night/70 underline decoration-night/40 underline-offset-4 hover:text-night"
            @click="openChat"
          >
            After hours? Ask the chatbot instead
          </button>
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
    <div v-reveal class="mt-10 flex flex-wrap items-center gap-4 rounded-2xl border border-mist/15 bg-slate/60 px-6 py-5">
      <BaseIcon name="key" :size="20" class="text-sun" />
      <p class="text-sm text-fog">
        <strong class="text-mist">Booking a viewing:</strong> message us on WhatsApp with the
        house you want to see and two times that work for you — we'll confirm one and meet you
        there. Bring your Ghana Card if you want to apply on the spot.
      </p>
    </div>
  </div>
</template>
