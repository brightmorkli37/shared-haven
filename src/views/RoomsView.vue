<script setup>
import BaseIcon from '../components/BaseIcon.vue'
import RoomScene from '../components/rooms/RoomScene.vue'
import { PROPERTIES, INCLUDED, MOVE_IN } from '../data/properties'
import { BUSINESS, waLink } from '../data/business'
import { openChat } from '../chat/useChat'

function viewingLink(p) {
  return waLink(`Hello ${BUSINESS.shortName}! I'd like to book a viewing at ${p.name} (rooms from GHS ${p.from}/month). When can I come?`)
}
</script>

<template>
  <div class="mx-auto max-w-6xl px-5 pb-8 pt-16">
    <!-- intro -->
    <header class="max-w-2xl">
      <p class="kicker rise text-mint">Rooms &amp; pricing</p>
      <h1 class="rise mt-4 font-display text-5xl leading-[1.06] tracking-tight text-mist sm:text-6xl" style="animation-delay: 0.1s">
        All-inclusive. All <span class="text-sun">upfront.</span>
      </h1>
      <p class="rise mt-6 text-lg leading-relaxed text-fog" style="animation-delay: 0.2s">
        Every price below is the whole price: room, WiFi, utilities, bi-weekly cleaning and backup
        power in one monthly MoMo payment. No agent fee, no "goodwill", no hidden charges — and
        never a two-year advance.
      </p>
    </header>

    <!-- houses -->
    <div class="mt-14 grid gap-8 md:grid-cols-2">
      <article
        v-for="(p, i) in PROPERTIES"
        :key="p.id"
        v-reveal="i * 70"
        class="overflow-hidden rounded-3xl bg-slate ring-1 ring-mist/10 transition-all hover:shadow-lifted hover:ring-mint/30"
      >
        <div class="relative">
          <RoomScene :variant="p.id" />
          <span class="plate absolute left-4 top-4">{{ p.rooms }} rooms · {{ p.area }}</span>
          <span
            v-if="p.femaleFloor"
            class="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-deep/80 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-sun"
          >
            <BaseIcon name="shield" :size="12" /> Female-only floor
          </span>
        </div>
        <div class="p-7">
          <h2 class="font-display text-2xl leading-tight text-mist">{{ p.name }}</h2>
          <p class="mt-2 text-sm leading-relaxed text-fog">{{ p.vibe }}</p>
          <div class="mt-5 space-y-2 border-t border-mist/10 pt-5 font-mono text-sm">
            <p v-for="o in p.options" :key="o.type" class="flex items-baseline justify-between gap-4">
              <span class="text-fog">{{ o.type }}</span>
              <span class="text-lg font-bold text-mist">GHS {{ o.price }}<span class="text-[11px] font-normal text-fog">/mo</span></span>
            </p>
          </div>
          <div class="mt-6 flex flex-wrap items-center gap-3">
            <a :href="viewingLink(p)" target="_blank" rel="noopener" class="btn-mint !py-2.5 text-xs">
              <BaseIcon name="whatsapp" :size="15" /> Book a viewing
            </a>
            <button
              type="button"
              class="text-sm font-bold text-mint underline decoration-sun underline-offset-4"
              @click="openChat"
            >
              Ask the chatbot
            </button>
          </div>
        </div>
      </article>
    </div>

    <!-- what's included -->
    <div class="mt-20">
      <p v-reveal class="kicker text-mint">Inside every rent</p>
      <h2 v-reveal class="mt-3 font-display text-3xl tracking-tight text-mist sm:text-4xl">
        One payment covers <span class="text-sun">all of this.</span>
      </h2>
      <div class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="(item, i) in INCLUDED"
          :key="item.label"
          v-reveal="i * 60"
          class="plan rounded-2xl bg-slate p-6 text-mist ring-1 ring-mist/10"
        >
          <span class="grid size-12 place-items-center bg-night text-mint" style="border-radius: 999px 999px 10px 10px">
            <BaseIcon :name="item.icon" :size="24" />
          </span>
          <h3 class="mt-5 font-display text-lg leading-tight">{{ item.label }}</h3>
          <p class="mt-2 text-sm leading-relaxed text-fog">{{ item.note }}</p>
        </article>
      </div>
    </div>

    <!-- move-in cost panel — daylight inversion -->
    <div v-reveal class="mt-16 overflow-hidden rounded-3xl bg-mist text-night">
      <div class="grid md:grid-cols-[1.2fr_1fr]">
        <div class="p-8 sm:p-10">
          <p class="kicker text-mint-deep">Move-in cost, in plain numbers</p>
          <h2 class="mt-3 font-display text-3xl leading-tight">First month + one-month deposit.</h2>
          <p class="mt-4 max-w-lg text-sm leading-relaxed text-night/70">
            {{ MOVE_IN.blurb }} The deposit is returned {{ MOVE_IN.depositReturn }}, minus any
            documented damage. Give {{ MOVE_IN.notice }} when you're ready to move on.
          </p>
          <p class="mt-5 inline-flex items-center gap-2 rounded-full bg-night px-4 py-2 text-xs font-bold text-mint">
            <BaseIcon name="wallet" :size="15" />
            Set up MoMo auto-pay and save {{ MOVE_IN.autoPayDiscount }}% every month
          </p>
        </div>
        <div class="border-t-2 border-night/10 p-8 font-mono text-sm sm:p-10 md:border-l-2 md:border-t-0">
          <p class="kicker text-night/50">Example · GHS 1,800 room</p>
          <dl class="mt-5 space-y-3">
            <div class="flex justify-between gap-4"><dt class="text-night/65">First month</dt><dd class="font-bold">GHS 1,800</dd></div>
            <div class="flex justify-between gap-4"><dt class="text-night/65">Refundable deposit</dt><dd class="font-bold">GHS 1,800</dd></div>
            <div class="flex justify-between gap-4"><dt class="text-night/65">Agent fee</dt><dd class="font-bold text-mint-deep">GHS 0</dd></div>
            <div class="flex justify-between gap-4"><dt class="text-night/65">Advance rent</dt><dd class="font-bold text-mint-deep">GHS 0</dd></div>
            <div class="flex justify-between gap-4 border-t-2 border-night/10 pt-3 text-base">
              <dt class="font-bold">Keys in hand</dt><dd class="font-bold text-mint-deep">GHS 3,600</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>

    <!-- chat CTA -->
    <div v-reveal class="mt-16 text-center">
      <p class="font-display text-2xl text-mist sm:text-3xl">Not sure which house fits you?</p>
      <p class="mx-auto mt-3 max-w-md text-fog">
        Tell our chatbot your budget and where you work — it answers with rooms and prices instantly,
        any hour of the day.
      </p>
      <button type="button" class="btn-mint mt-7" @click="openChat">
        <BaseIcon name="chat" :size="16" /> Ask the chatbot
      </button>
    </div>
  </div>
</template>
