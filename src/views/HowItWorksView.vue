<script setup>
import BaseIcon from '../components/BaseIcon.vue'
import LightsDivider from '../components/LightsDivider.vue'
import { BUSINESS, waLink } from '../data/business'
import { openChat } from '../chat/useChat'

const whatsapp = waLink(`Hello ${BUSINESS.shortName}! I'd like to apply for a room.`)

const steps = [
  {
    n: '01',
    icon: 'file',
    title: 'Apply',
    text: 'Pick a house on the website or WhatsApp, tell us your budget and move-in date, and book a viewing if you want to see it first. You get an application number like SH-041 to track everything.',
  },
  {
    n: '02',
    icon: 'shield',
    title: 'Get verified',
    text: 'We check your Ghana Card, confirm your income or employment, and have a short phone chat. Every housemate you\'ll live with passed the same screening. Decisions take about two working days.',
  },
  {
    n: '03',
    icon: 'key',
    title: 'Move in',
    text: 'Sign your tenancy agreement digitally, pay first month + one-month deposit on MoMo, and collect your keys with a welcome orientation. From application to move-in can be under a week.',
  },
]

const channels = [
  {
    icon: 'chat',
    title: 'Use the chatbot',
    text: 'Instant prices, application status and answers — 24/7, right here on the website.',
  },
  {
    icon: 'whatsapp',
    title: 'WhatsApp us',
    text: `Message ${BUSINESS.whatsappDisplay} and a real person walks you through it during support hours.`,
  },
  {
    icon: 'pin',
    title: 'Book a viewing',
    text: 'See the room, meet the house, check the WiFi speed yourself before you commit. Viewings are free.',
  },
]

const timeline = [
  { icon: 'file', label: 'Application received', text: 'You apply via the website or WhatsApp and get your SH- tracking number right away.' },
  { icon: 'shield', label: 'Screening & verification', text: 'Ghana Card check, proof of income or employment, and a short phone interview.' },
  { icon: 'check', label: 'Decision in ~2 working days', text: 'We WhatsApp you the result — and the chatbot can tell you your status any time.' },
  { icon: 'wallet', label: 'Agreement & payment', text: 'Sign the tenancy agreement digitally; pay first month + one-month deposit by MoMo.' },
  { icon: 'key', label: 'Move-in day', text: 'Keys, welcome pack, house WhatsApp group and a quick orientation on how the house runs.' },
  { icon: 'users', label: 'Living there', text: 'Bi-weekly cleaning, maintenance on WhatsApp, monthly community events, rent reminders 5 days early.' },
  { icon: 'door', label: 'Moving out', text: '30-day written notice, a documented inspection together, deposit back within 14 days.' },
]
</script>

<template>
  <div>
    <div class="mx-auto max-w-6xl px-5 pt-16">
      <!-- intro -->
      <header class="max-w-2xl">
        <p class="kicker rise text-mint">How it works</p>
        <h1 class="rise mt-4 font-display text-5xl leading-[1.06] tracking-tight text-mist sm:text-6xl" style="animation-delay: 0.1s">
          Apply to keys, in <span class="text-sun">three steps.</span>
        </h1>
        <p class="rise mt-6 text-lg leading-relaxed text-fog" style="animation-delay: 0.2s">
          Never rented through a co-living company before? Nobody in Accra has — we're the first.
          Here's exactly what happens, start to finish.
        </p>
      </header>

      <!-- 3 steps -->
      <div class="relative mt-16 grid gap-10 md:grid-cols-3">
        <div
          class="pointer-events-none absolute left-[16%] right-[16%] top-10 hidden border-t border-mist/10 md:block"
          aria-hidden="true"
        />
        <article 
          v-for="(s, i) in steps" 
          :key="s.n" 
          v-reveal="i * 120" 
          class="relative rounded-3xl bg-slate/30 border border-mist/10 p-6 glass hover-glow transition-all duration-300"
        >
          <div class="relative z-10 flex size-16 items-center justify-center bg-mint text-night shadow-glow" style="border-radius: 999px 999px 12px 12px">
            <BaseIcon :name="s.icon" :size="28" />
          </div>
          <p class="mt-6 font-mono text-xs font-bold text-sun">Step {{ s.n }}</p>
          <h2 class="mt-1 font-display text-xl text-mist">{{ s.title }}</h2>
          <p class="mt-2 text-xs leading-relaxed text-fog">{{ s.text }}</p>
        </article>
      </div>

      <!-- channels -->
      <div class="mt-24">
        <p v-reveal class="kicker text-mint">Three ways to start</p>
        <h2 v-reveal class="mt-3 font-display text-3xl tracking-tight text-mist sm:text-4xl">
          Begin wherever is <span class="text-sun">easiest.</span>
        </h2>
        <div class="mt-10 grid gap-5 md:grid-cols-3">
          <article
            v-for="(c, i) in channels"
            :key="c.title"
            v-reveal="i * 80"
            class="plan rounded-3xl bg-slate/30 border border-mist/10 p-7 text-mist glass hover-glow transition-all duration-300"
          >
            <span class="grid size-12 place-items-center bg-night text-mint" style="border-radius: 999px 999px 10px 10px">
              <BaseIcon :name="c.icon" :size="24" />
            </span>
            <h3 class="mt-5 font-display text-xl">{{ c.title }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-fog">{{ c.text }}</p>
          </article>
        </div>
      </div>
    </div>

    <!-- behind the scenes timeline -->
    <div class="mt-24">
      <LightsDivider />
      <section class="bg-deep py-24 text-mist">
        <div class="mx-auto max-w-3xl px-5">
          <p v-reveal class="kicker text-sun">Behind the front door</p>
          <h2 v-reveal class="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
            The full journey, application to <span class="text-mint">move-out.</span>
          </h2>
          <ol class="mt-14 space-y-0">
            <li
              v-for="(t, i) in timeline"
              :key="t.label"
              v-reveal="i * 60"
              class="relative flex gap-6 pb-10 last:pb-0 group"
            >
              <div
                v-if="i < timeline.length - 1"
                class="absolute bottom-0 left-6 top-12 border-l border-mint/20 group-hover:border-mint/50 transition-colors duration-300"
                aria-hidden="true"
              />
              <span class="relative z-10 grid size-12 shrink-0 place-items-center border border-sun/30 bg-deep text-sun group-hover:border-sun group-hover:text-sun group-hover:scale-105 transition-all duration-300 shadow-sm" style="border-radius: 999px 999px 10px 10px">
                <BaseIcon :name="t.icon" :size="20" />
              </span>
              <div class="pt-1.5 transition-transform duration-300 group-hover:translate-x-1">
                <p class="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-fog/50">{{ String(i + 1).padStart(2, '0') }}</p>
                <h3 class="mt-0.5 font-display text-lg text-mist group-hover:text-mint transition-colors duration-300">{{ t.label }}</h3>
                <p class="mt-1 text-sm leading-relaxed text-fog">{{ t.text }}</p>
              </div>
            </li>
          </ol>
        </div>
      </section>
      <LightsDivider />
    </div>

    <!-- promise + CTA — daylight inversion -->
    <section class="mx-auto max-w-6xl px-5 py-24 text-center">
      <div v-reveal class="plan mx-auto max-w-2xl rounded-[32px] bg-mist p-10 text-night sm:p-12 border border-mint shadow-lifted">
        <span class="mx-auto grid size-14 place-items-center bg-night text-mint" style="border-radius: 999px 999px 12px 12px">
          <BaseIcon name="check" :size="26" />
        </span>
        <h2 class="mt-6 font-display text-3xl">The Shared Haven promise</h2>
        <p class="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-night/70">
          Transparent pricing with no hidden fees. A digital receipt for every payment. A written
          agreement that protects you, not just us. And a deposit that actually comes back —
          within 14 days, documented inspection and all.
        </p>
        <div class="mt-8 flex flex-wrap justify-center gap-4">
          <a :href="whatsapp" target="_blank" rel="noopener" class="btn-night cursor-pointer">
            <BaseIcon name="whatsapp" :size="16" /> Start on WhatsApp
          </a>
          <button type="button" class="btn-outline-night cursor-pointer" @click="openChat">
            <BaseIcon name="chat" :size="16" /> Ask the chatbot
          </button>
        </div>
      </div>
    </section>
  </div>
</template>
