<script setup>
import BaseIcon from '../components/BaseIcon.vue'
import { LANDLORD } from '../data/properties'
import { BUSINESS, waLink } from '../data/business'

const whatsapp = waLink(`Hello ${BUSINESS.shortName}! I own a property in Accra and I'm interested in your landlord partnership.`)

const offers = [
  {
    icon: 'key',
    title: 'Master lease',
    tag: 'Guaranteed rent',
    points: [
      'We lease your vacant apartment on a multi-year master lease',
      'Your rent is guaranteed every month — occupied or not',
      'We furnish the rooms and handle every tenant issue',
      'Formal contract with legal review before any money moves',
    ],
  },
  {
    icon: 'coins',
    title: 'Partner Landlord',
    tag: `${LANDLORD.commission}% commission`,
    points: [
      'Already furnished? List your space with us instead',
      'We find verified tenants, collect rent and manage day-to-day',
      `You keep ${100 - LANDLORD.commission}% of every cedi collected`,
      'Monthly statements and digital records of everything',
    ],
  },
]

const steps = [
  { icon: 'whatsapp', title: 'Tell us about it', text: 'One WhatsApp message: where the property is, how many rooms, and what state it\'s in.' },
  { icon: 'pin', title: 'We inspect & agree terms', text: 'We visit, value the space, and put a written offer in front of you — master lease or commission.' },
  { icon: 'sofa', title: 'We furnish & fill it', text: 'Furniture, WiFi, backup power, then screened tenants. A vacant flat becomes a working asset.' },
  { icon: 'wallet', title: 'You get paid monthly', text: 'Rent lands on schedule with a statement. Tenant calls at midnight? They call us, not you.' },
]

const assurances = [
  {
    icon: 'shield',
    title: 'Verified tenants only',
    text: 'Ghana Card verification, employment checks and phone interviews — nobody moves into your property unscreened.',
  },
  {
    icon: 'sparkle',
    title: 'Professional upkeep',
    text: 'Bi-weekly cleaning, an on-call maintenance technician, and documented move-in/move-out inspections protect your asset.',
  },
  {
    icon: 'file',
    title: 'Formal everything',
    text: 'Registered company, written contracts, legal review, digital records. We operate the way the Rent Act intended.',
  },
]
</script>

<template>
  <div class="mx-auto max-w-6xl px-5 pb-8 pt-16">
    <!-- intro -->
    <header class="max-w-2xl">
      <p class="kicker rise text-mint">For landlords</p>
      <h1 class="rise mt-4 font-display text-5xl leading-[1.06] tracking-tight text-mist sm:text-6xl" style="animation-delay: 0.1s">
        Vacant rooms don&rsquo;t <span class="text-sun">pay rent.</span>
      </h1>
      <p class="rise mt-6 text-lg leading-relaxed text-fog" style="animation-delay: 0.2s">
        We turn empty apartments in Osu, Adabraka, Labone and Spintex into steady monthly income —
        with formal contracts, verified tenants and professional management. You choose how to
        partner.
      </p>
    </header>

    <!-- two offers -->
    <div class="mt-14 grid gap-6 md:grid-cols-2">
      <article
        v-for="(o, i) in offers"
        :key="o.title"
        v-reveal="i * 100"
        class="plan rounded-3xl p-8 sm:p-10"
        :class="i === 0 ? 'bg-mist text-night' : 'bg-slate text-mist ring-1 ring-mist/10'"
      >
        <div class="flex items-center justify-between gap-4">
          <span
            class="grid size-12 place-items-center"
            style="border-radius: 999px 999px 10px 10px"
            :class="i === 0 ? 'bg-night text-sun' : 'bg-night text-mint'"
          >
            <BaseIcon :name="o.icon" :size="24" />
          </span>
          <span
            class="rounded-full px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider"
            :class="i === 0 ? 'bg-night text-mint' : 'bg-sun text-night'"
          >
            {{ o.tag }}
          </span>
        </div>
        <h2 class="mt-6 font-display text-2xl">{{ o.title }}</h2>
        <ul class="mt-5 space-y-3 text-sm leading-relaxed" :class="i === 0 ? 'text-night/75' : 'text-fog'">
          <li v-for="pt in o.points" :key="pt" class="flex gap-3">
            <BaseIcon name="check" :size="16" class="mt-0.5 shrink-0" :class="i === 0 ? 'text-mint-deep' : 'text-mint'" />
            {{ pt }}
          </li>
        </ul>
      </article>
    </div>

    <!-- steps -->
    <div class="mt-20">
      <p v-reveal class="kicker text-mint">From vacant to earning</p>
      <h2 v-reveal class="mt-3 font-display text-3xl tracking-tight text-mist sm:text-4xl">
        Four steps, no <span class="text-sun">headaches.</span>
      </h2>
      <div class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <article v-for="(s, i) in steps" :key="s.title" v-reveal="i * 70" class="rounded-2xl bg-slate p-6 ring-1 ring-mist/10">
          <p class="font-mono text-sm font-bold text-sun">{{ String(i + 1).padStart(2, '0') }}</p>
          <span class="mt-4 grid size-11 place-items-center bg-night text-mint" style="border-radius: 999px 999px 9px 9px">
            <BaseIcon :name="s.icon" :size="22" />
          </span>
          <h3 class="mt-4 font-display text-lg leading-tight text-mist">{{ s.title }}</h3>
          <p class="mt-2 text-sm leading-relaxed text-fog">{{ s.text }}</p>
        </article>
      </div>
    </div>

    <!-- assurances -->
    <div class="mt-20 grid gap-5 md:grid-cols-3">
      <article
        v-for="(a, i) in assurances"
        :key="a.title"
        v-reveal="i * 80"
        class="rounded-2xl border border-mist/15 p-7"
      >
        <span class="grid size-12 place-items-center bg-slate text-sun" style="border-radius: 999px 999px 10px 10px">
          <BaseIcon :name="a.icon" :size="22" />
        </span>
        <h3 class="mt-5 font-display text-xl text-mist">{{ a.title }}</h3>
        <p class="mt-2 text-sm leading-relaxed text-fog">{{ a.text }}</p>
      </article>
    </div>

    <!-- CTA -->
    <div v-reveal class="mt-16 flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-sun p-8 text-night sm:p-10">
      <div class="max-w-xl">
        <p class="kicker text-night/60">Got a vacant property?</p>
        <h2 class="mt-3 font-display text-3xl leading-tight">Let&rsquo;s walk through it together.</h2>
        <p class="mt-3 text-sm leading-relaxed text-night/75">
          Tell us where it is and what shape it's in — our team replies personally on WhatsApp
          and can usually inspect within the week.
        </p>
      </div>
      <a :href="whatsapp" target="_blank" rel="noopener" class="btn-night">
        <BaseIcon name="whatsapp" :size="17" /> Start the conversation
      </a>
    </div>
  </div>
</template>
