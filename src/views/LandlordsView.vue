<script setup>
import { ref, computed } from 'vue'
import BaseIcon from '../components/BaseIcon.vue'
import { LANDLORD } from '../data/properties'
import { BUSINESS, waLink } from '../data/business'

const whatsapp = waLink(`Hello ${BUSINESS.shortName}! I own a property in Accra and I'm interested in your landlord partnership.`)

// Landlord calculator state
const calcApartments = ref(2)
const calcAverageRent = ref(2500)

const masterLeaseMonthly = computed(() => {
  // Guaranteed at 85% of market rate, but 100% occupancy guaranteed
  return Math.round(calcAverageRent.value * 0.85 * calcApartments.value)
})
const masterLeaseYearly = computed(() => masterLeaseMonthly.value * 12)

const commissionModelMonthly = computed(() => {
  // Rent minus 10% commission, assuming a standard 85% average occupancy
  const grossRent = calcAverageRent.value * calcApartments.value
  const netCommissionRent = grossRent * (1 - LANDLORD.commission / 100)
  return Math.round(netCommissionRent * 0.85) // 85% occupancy rate
})
const commissionModelYearly = computed(() => commissionModelMonthly.value * 12)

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
        class="plan rounded-3xl p-8 sm:p-10 border"
        :class="i === 0 ? 'bg-mist text-night border-mint shadow-lifted' : 'bg-slate/30 text-mist border-mist/10 glass hover-glow'"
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

    <!-- ======================= LANDLORD ESTIMATOR ======================= -->
    <section class="mt-24">
      <p v-reveal class="kicker text-mint">Earnings estimator</p>
      <h2 v-reveal class="mt-3 max-w-2xl font-display text-3xl tracking-tight text-mist sm:text-4xl">
        Estimate your <span class="text-sun">monthly revenue.</span>
      </h2>
      
      <div v-reveal class="mt-10 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <!-- Controls -->
        <div class="plan rounded-3xl bg-slate/50 border border-mist/10 p-6 sm:p-8 glass flex flex-col justify-between">
          <div>
            <h3 class="font-display text-xl text-mist mb-6">Your Property Portfolio</h3>

            <!-- Number of apartments -->
            <div class="mb-6">
              <div class="flex justify-between items-center mb-2">
                <span class="kicker text-[10px] text-fog/70">1. Number of Apartments/Rooms</span>
                <span class="font-mono text-sm font-bold text-mint">{{ calcApartments }} rooms</span>
              </div>
              <input 
                type="range" 
                v-model.number="calcApartments" 
                min="1" 
                max="10" 
                step="1" 
                class="w-full"
              />
            </div>

            <!-- Average Monthly Rent -->
            <div class="mb-6">
              <div class="flex justify-between items-center mb-2">
                <span class="kicker text-[10px] text-fog/70">2. Average Monthly Rent per Unit</span>
                <span class="font-mono text-sm font-bold text-mint">GHS {{ calcAverageRent.toLocaleString() }}/mo</span>
              </div>
              <input 
                type="range" 
                v-model.number="calcAverageRent" 
                min="1500" 
                max="5000" 
                step="100" 
                class="w-full"
              />
            </div>
          </div>

          <div class="border-t border-mist/10 pt-5 mt-4 text-xs text-fog leading-relaxed">
            <strong class="text-mist block mb-1">Calculation Details:</strong>
            - <span class="text-mist">Master Lease:</span> Guaranteed rent at 85% of market price with 100% occupancy rate. Zero maintenance fee, zero void periods, zero tenant hassle.
            <br />
            - <span class="text-mist font-bold">Partner Commission:</span> 10% management commission, assuming a standard 85% occupancy rate. Landlord covers maintenance.
          </div>
        </div>

        <!-- Math Outputs -->
        <div class="grid gap-6 sm:grid-cols-2">
          <!-- Master Lease Yield -->
          <div class="rounded-3xl bg-mint p-6 text-night flex flex-col justify-between shadow-glow relative overflow-hidden">
            <BaseIcon name="key" :size="96" class="pointer-events-none absolute -right-3 -top-3 text-night/15" />
            <div>
              <span class="kicker text-night/60">Master Lease Yield</span>
              <h3 class="font-display text-2xl mt-4">Guaranteed</h3>
              <p class="mt-4 font-mono text-3xl font-extrabold">GHS {{ masterLeaseMonthly.toLocaleString() }}<span class="text-xs font-normal">/mo</span></p>
            </div>
            <div class="mt-6 border-t border-night/10 pt-4">
              <span class="text-xs font-bold block opacity-75">Yearly Guaranteed:</span>
              <span class="font-mono text-xl font-bold">GHS {{ masterLeaseYearly.toLocaleString() }}</span>
            </div>
          </div>

          <!-- Commission Model Yield -->
          <div class="rounded-3xl bg-slate/40 border border-mist/10 p-6 text-mist flex flex-col justify-between glass hover-glow">
            <div>
              <span class="kicker text-fog/60">Partner Landlord</span>
              <h3 class="font-display text-2xl mt-4">Managed</h3>
              <p class="mt-4 font-mono text-3xl font-bold">GHS {{ commissionModelMonthly.toLocaleString() }}<span class="text-xs font-normal text-fog">/mo</span></p>
            </div>
            <div class="mt-6 border-t border-mist/10 pt-4">
              <span class="text-xs font-semibold block text-fog">Yearly Estimated:</span>
              <span class="font-mono text-xl font-bold text-mint">GHS {{ commissionModelYearly.toLocaleString() }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- steps -->
    <div class="mt-24">
      <p v-reveal class="kicker text-mint">From vacant to earning</p>
      <h2 v-reveal class="mt-3 font-display text-3xl tracking-tight text-mist sm:text-4xl">
        Four steps, no <span class="text-sun">headaches.</span>
      </h2>
      <div class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <article v-for="(s, i) in steps" :key="s.title" v-reveal="i * 70" class="rounded-3xl bg-slate/30 border border-mist/10 p-6 glass hover-glow transition-all duration-300">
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
        class="rounded-3xl border border-mist/10 bg-slate/30 p-7 glass hover-glow transition-all duration-300"
      >
        <span class="grid size-12 place-items-center bg-slate text-sun" style="border-radius: 999px 999px 10px 10px">
          <BaseIcon :name="a.icon" :size="22" />
        </span>
        <h3 class="mt-5 font-display text-xl text-mist">{{ a.title }}</h3>
        <p class="mt-2 text-sm leading-relaxed text-fog">{{ a.text }}</p>
      </article>
    </div>

    <!-- CTA -->
    <div v-reveal class="mt-16 flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-sun p-8 text-night sm:p-10 border border-mint shadow-lifted">
      <div class="max-w-xl">
        <p class="kicker text-night/60">Got a vacant property?</p>
        <h2 class="mt-3 font-display text-3xl leading-tight">Let&rsquo;s walk through it together.</h2>
        <p class="mt-3 text-sm leading-relaxed text-night/75">
          Tell us where it is and what shape it's in — our team replies personally on WhatsApp
          and can usually inspect within the week.
        </p>
      </div>
      <a :href="whatsapp" target="_blank" rel="noopener" class="btn-night cursor-pointer">
        <BaseIcon name="whatsapp" :size="17" /> Start the conversation
      </a>
    </div>
  </div>
</template>
