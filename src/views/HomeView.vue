<script setup>
import { ref, computed, watch } from 'vue'
import { RouterLink } from 'vue-router'
import BaseIcon from '../components/BaseIcon.vue'
import RoomScene from '../components/rooms/RoomScene.vue'
import LightsDivider from '../components/LightsDivider.vue'
import Testimonials from '../components/Testimonials.vue'
import { PROPERTIES, LANDLORD, MOVE_IN } from '../data/properties'
import { BUSINESS, waLink } from '../data/business'
import { openChat } from '../chat/useChat'

const whatsapp = waLink(`Hello ${BUSINESS.shortName}! I'm looking for a room.`)
const landlordWa = waLink(`Hello ${BUSINESS.shortName}! I own a property in Accra and I'm interested in your landlord partnership.`)

const marqueeItems = [
  'Furnished rooms', 'Monthly MoMo payments', 'Fibre WiFi', 'No 2-year advance',
  'Verified housemates', 'Bi-weekly cleaning', 'Backup power', 'Community events',
]

// Calculator state
const calcPropertyId = ref(PROPERTIES[0].id)
const calcRoomType = ref(PROPERTIES[0].options[0].type)
const calcAutoPay = ref(true)

// Sync room type when property changes
watch(calcPropertyId, (newId) => {
  const prop = PROPERTIES.find(p => p.id === newId)
  if (prop && !prop.options.some(o => o.type === calcRoomType.value)) {
    calcRoomType.value = prop.options[0].type
  }
})

const selectedProp = computed(() => PROPERTIES.find(p => p.id === calcPropertyId.value) || PROPERTIES[0])
const selectedRoom = computed(() => selectedProp.value.options.find(o => o.type === calcRoomType.value) || selectedProp.value.options[0])

const baseRent = computed(() => selectedRoom.value.price)
const actualRent = computed(() => {
  if (calcAutoPay.value) {
    return Math.round(baseRent.value * (1 - MOVE_IN.autoPayDiscount / 100))
  }
  return baseRent.value
})

const sharedHavenDeposit = computed(() => actualRent.value) // 1 month deposit
const sharedHavenTotal = computed(() => actualRent.value + sharedHavenDeposit.value)

// Traditional Advance calculations
const traditionalAdvanceMonths = ref(24) // Accra landlords usually ask for 2 years (24 months)
const traditionalTotalAdvance = computed(() => baseRent.value * traditionalAdvanceMonths.value)
const traditionalAgentFee = computed(() => Math.round(traditionalTotalAdvance.value * 0.10)) // 10% agent fee
const traditionalTotal = computed(() => traditionalTotalAdvance.value + traditionalAgentFee.value)

const upfrontSavings = computed(() => traditionalTotal.value - sharedHavenTotal.value)
const savingsPercent = computed(() => Math.round((upfrontSavings.value / traditionalTotal.value) * 100))

const promises = [
  {
    icon: 'wallet',
    title: 'No advance trap',
    text: 'Landlords ask for one to two years upfront. We ask for your first month and a one-month refundable deposit. That\'s the whole point of Shared Haven.',
  },
  {
    icon: 'shield',
    title: 'Housemates you can trust',
    text: 'Every single tenant passes Ghana Card verification, employment checks and a phone interview before they get a key. You\'ll know who\'s behind the next door.',
  },
  {
    icon: 'bolt',
    title: 'One payment, zero bills',
    text: 'WiFi, utilities, bi-weekly cleaning and backup power are all inside your monthly rent. One MoMo payment, one digital receipt, no surprises.',
  },
  {
    icon: 'users',
    title: 'A community, not just a room',
    text: 'A WhatsApp group per house, a community manager who actually responds, and monthly events. Some housemates become friends for life.',
  },
]
</script>

<template>
  <div>
    <!-- ============================== HERO ============================== -->
    <section class="relative overflow-hidden">
      <!-- window-light glow + arch outlines -->
      <div
        class="pointer-events-none absolute -top-40 right-[10%] h-[420px] w-[420px] rounded-full bg-sun/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        class="pointer-events-none absolute -left-32 top-64 h-[360px] w-[360px] rounded-full bg-mint/[0.07] blur-3xl"
        aria-hidden="true"
      />
      <div
        class="pointer-events-none absolute -right-20 top-24 h-[360px] w-[240px] border-2 border-mist/10"
        style="border-radius: 999px 999px 0 0"
        aria-hidden="true"
      />

      <div class="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-14 lg:grid-cols-[1.15fr_1fr] lg:pt-20">
        <div>
          <p class="kicker rise flex items-center gap-2 text-mint" style="animation-delay: 0.05s">
            <BaseIcon name="pin" :size="14" />
            Osu · Adabraka · Labone · Spintex
          </p>
          <h1
            class="rise mt-5 font-display text-5xl leading-[1.04] tracking-tight text-mist sm:text-6xl lg:text-[4.4rem]"
            style="animation-delay: 0.15s"
          >
            One month&rsquo;s rent.<br />
            <span class="relative inline-block text-sun">
              Not two years.
              <svg
                class="absolute -bottom-3 left-0 w-full text-mint"
                viewBox="0 0 200 12"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M3 9c30-6 70-7 97-4 31 3 68 2 97-3" stroke="currentColor" stroke-width="5" stroke-linecap="round" />
              </svg>
            </span>
          </h1>
          <p class="rise mt-8 max-w-xl text-lg leading-relaxed text-fog" style="animation-delay: 0.28s">
            Furnished private rooms in shared homes across Accra — WiFi, utilities and cleaning
            included, housemates verified, rent paid monthly by MoMo. Move in this week, not after
            two years of saving.
          </p>
          <div class="rise mt-9 flex flex-wrap items-center gap-4" style="animation-delay: 0.4s">
            <RouterLink to="/rooms" class="btn-mint">
              See rooms &amp; prices
              <BaseIcon name="arrow-right" :size="16" />
            </RouterLink>
            <button type="button" class="btn-ghost" @click="openChat">
              <BaseIcon name="chat" :size="16" />
              Chat to find a room
            </button>
          </div>
          <ul class="rise mt-10 flex flex-wrap gap-x-7 gap-y-2 text-sm font-semibold text-fog" style="animation-delay: 0.5s">
            <li class="flex items-center gap-1.5"><BaseIcon name="tag" :size="14" /> From GHS 1,400/mo</li>
            <li class="flex items-center gap-1.5"><BaseIcon name="wifi" :size="14" /> All bills included</li>
            <li class="flex items-center gap-1.5"><BaseIcon name="shield" :size="14" /> Verified housemates</li>
            <li class="flex items-center gap-1.5"><BaseIcon name="wallet" :size="14" /> Pay monthly by MoMo</li>
          </ul>
        </div>

        <!-- arched room illustration, framed like a doorway -->
        <div class="rise relative mx-auto w-full max-w-sm" style="animation-delay: 0.35s">
          <div
            class="pointer-events-none absolute -left-4 top-8 h-full w-full border-2 border-mist/15 arch"
            aria-hidden="true"
          />
          <div class="arch relative overflow-hidden bg-slate shadow-lifted ring-1 ring-mist/20">
            <RoomScene variant="hero" image="/photos/apartment1.png" alt="A Shared Haven co-living house in Accra" />
          </div>
          <div class="absolute -bottom-5 left-1/2 -translate-x-1/2">
            <span class="plate whitespace-nowrap shadow-plate">Shared Haven · move-in ready</span>
          </div>
        </div>
      </div>

      <!-- marquee -->
      <div class="overflow-hidden border-y-2 border-deep bg-mint py-3.5 text-night" aria-hidden="true">
        <div class="marquee-track">
          <span v-for="n in 2" :key="n" class="flex shrink-0 items-center">
            <span v-for="item in marqueeItems" :key="item + n" class="flex items-center">
              <span class="px-5 font-display text-lg">{{ item }}</span>
              <BaseIcon name="key" :size="16" class="text-night/60" />
            </span>
          </span>
        </div>
      </div>
    </section>

    <!-- ========================= MOVE-IN MATH ========================= -->
    <section class="mx-auto max-w-6xl px-5 py-24">
      <p v-reveal class="kicker text-mint">Interactive calculator</p>
      <h2 v-reveal class="mt-3 max-w-2xl font-display text-4xl tracking-tight text-mist sm:text-5xl">
        Calculate your <span class="text-sun">move-in cost.</span>
      </h2>

      <div class="mt-12 grid gap-8 lg:grid-cols-[1.1fr_1fr]">
        <!-- Left: Interactive Controls -->
        <div v-reveal class="plan rounded-3xl bg-slate/50 p-6 sm:p-8 border border-mist/10 glass flex flex-col justify-between">
          <div>
            <h3 class="font-display text-xl text-mist mb-6">Choose your ideal room setup</h3>
            
            <!-- House selector -->
            <div class="mb-6">
              <span class="kicker text-[10px] text-fog/70 block mb-3">1. Select Neighbourhood / House</span>
              <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <button 
                  v-for="p in PROPERTIES" 
                  :key="p.id" 
                  type="button" 
                  class="px-3 py-2.5 rounded-xl border text-xs font-bold text-center transition-all duration-200 cursor-pointer"
                  :class="calcPropertyId === p.id ? 'bg-mint text-night border-mint shadow-glow' : 'bg-night/40 text-fog border-mist/10 hover:border-mist/30 hover:text-mist'"
                  @click="calcPropertyId = p.id"
                >
                  {{ p.area }}
                </button>
              </div>
            </div>

            <!-- Room Type selector -->
            <div class="mb-6">
              <span class="kicker text-[10px] text-fog/70 block mb-3">2. Select Room Class</span>
              <div class="grid gap-3 sm:grid-cols-3">
                <button 
                  v-for="o in selectedProp.options" 
                  :key="o.type" 
                  type="button" 
                  class="px-4 py-3 rounded-xl border text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer"
                  :class="calcRoomType === o.type ? 'bg-sun text-night border-sun shadow-plate' : 'bg-night/40 text-fog border-mist/10 hover:border-mist/30 hover:text-mist'"
                  @click="calcRoomType = o.type"
                >
                  <span>{{ o.type.split(' · ')[0] }}</span>
                  <span class="font-mono text-xs opacity-85">GHS {{ o.price.toLocaleString() }}/mo</span>
                </button>
              </div>
            </div>

            <!-- Auto pay toggle -->
            <div class="mb-6 flex items-center justify-between p-4 rounded-2xl bg-night/40 border border-mist/10">
              <div>
                <span class="text-sm font-bold text-mist flex items-center gap-2">
                  <BaseIcon name="wallet" :size="16" class="text-mint" /> 
                  Enable MoMo Auto-Pay
                </span>
                <span class="text-xs text-fog block mt-0.5">Saves {{ MOVE_IN.autoPayDiscount }}% off your rent every single month</span>
              </div>
              <button 
                type="button" 
                class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none"
                :class="calcAutoPay ? 'bg-mint' : 'bg-slate'"
                @click="calcAutoPay = !calcAutoPay"
                role="switch"
                :aria-checked="calcAutoPay"
              >
                <span 
                  class="pointer-events-none inline-block size-5 transform rounded-full bg-night shadow ring-0 transition duration-200 ease-in-out" 
                  :class="calcAutoPay ? 'translate-x-5' : 'translate-x-0'"
                />
              </button>
            </div>
          </div>

          <div class="border-t border-mist/10 pt-5 mt-4">
            <p class="text-xs text-fog leading-relaxed">
              * The standard deposit is exactly <strong class="text-mist">1 month's rent</strong>, which is fully refundable within 14 days of move-out. No agent fee, commission, or registration fee.
            </p>
          </div>
        </div>

        <!-- Right: The Comparison Math -->
        <div v-reveal="120" class="flex flex-col gap-6">
          <!-- Shared Haven Cost Card -->
          <div class="rounded-3xl bg-mint p-8 text-night shadow-lifted relative overflow-hidden flex-1 flex flex-col justify-between">
            <BaseIcon name="key" :size="120" class="pointer-events-none absolute -right-4 -top-4 text-night/10" />
            <div>
              <div class="flex items-center justify-between">
                <span class="kicker text-night/60">Shared Haven Move-in</span>
                <span class="plate bg-night/10 border-night/20 text-night text-[9px] font-bold">Recommended</span>
              </div>
              <p class="mt-4 font-mono text-5xl font-extrabold tracking-tight">GHS {{ sharedHavenTotal.toLocaleString() }}</p>
              
              <div class="mt-6 space-y-2.5 font-mono text-sm border-t border-night/10 pt-5">
                <div class="flex justify-between">
                  <span class="opacity-75">First Month's Rent:</span>
                  <span class="font-bold">GHS {{ actualRent.toLocaleString() }} <span v-if="calcAutoPay" class="text-xs font-normal opacity-85">(-{{ MOVE_IN.autoPayDiscount }}%)</span></span>
                </div>
                <div class="flex justify-between">
                  <span class="opacity-75">Refundable Deposit:</span>
                  <span class="font-bold">GHS {{ sharedHavenDeposit.toLocaleString() }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="opacity-75">Agent / Signing Fees:</span>
                  <span class="font-bold text-mint-deep">GHS 0</span>
                </div>
              </div>
            </div>

            <div class="mt-6 bg-night/20 rounded-2xl p-4 border border-night/10 text-xs">
              <strong class="block text-night">You save GHS {{ upfrontSavings.toLocaleString() }} upfront!</strong>
              <span class="opacity-75 block mt-0.5">That is {{ savingsPercent }}% less capital locked away on day one compared to a traditional lease.</span>
            </div>
          </div>

          <!-- Traditional Rental Cost Card -->
          <div class="rounded-3xl bg-slate/40 border border-mist/10 p-6 text-mist flex flex-col justify-between glass">
            <div>
              <div class="flex items-center justify-between">
                <span class="kicker text-fog/70">Traditional Accra Landlord</span>
                <div class="flex gap-2 items-center">
                  <span class="text-xs text-fog">Tenancy length:</span>
                  <select 
                    v-model="traditionalAdvanceMonths" 
                    class="bg-night/60 border border-mist/10 rounded-lg px-2 py-1 text-xs text-mist font-bold focus:outline-none"
                  >
                    <option :value="12">12 months</option>
                    <option :value="24">24 months</option>
                  </select>
                </div>
              </div>
              <p class="mt-3 font-mono text-3xl font-bold text-fog">GHS {{ traditionalTotal.toLocaleString() }}</p>

              <div class="mt-4 space-y-2 font-mono text-xs text-fog">
                <div class="flex justify-between">
                  <span>{{ traditionalAdvanceMonths }} Months Advance:</span>
                  <span class="font-bold text-mist">GHS {{ traditionalTotalAdvance.toLocaleString() }}</span>
                </div>
                <div class="flex justify-between">
                  <span>10% Agent Commission + Fees:</span>
                  <span class="font-bold text-mist">GHS {{ traditionalAgentFee.toLocaleString() }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <LightsDivider />

    <!-- ============================ HOUSES ============================ -->
    <section class="mx-auto max-w-6xl px-5 py-24">
      <div class="flex flex-wrap items-end justify-between gap-6">
        <div v-reveal>
          <p class="kicker text-mint">Four houses, 25 rooms</p>
          <h2 class="mt-3 font-display text-4xl tracking-tight text-mist sm:text-5xl">
            Pick your side<br />of <span class="text-sun">the city.</span>
          </h2>
        </div>
        <RouterLink v-reveal to="/rooms" class="btn-ghost">
          Full pricing <BaseIcon name="arrow-right" :size="15" />
        </RouterLink>
      </div>

      <div class="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <RouterLink
          v-for="(p, i) in PROPERTIES"
          :key="p.id"
          v-reveal="i * 60"
          to="/rooms"
          class="group overflow-hidden rounded-3xl bg-slate/30 border border-mist/10 glass hover-glow transition-all duration-300 hover:scale-[1.02] flex flex-col justify-between"
        >
          <div>
            <div class="arch mx-4 mt-4 overflow-hidden bg-slate/50">
              <RoomScene
                :variant="p.id"
                :image="p.photos?.[0] || ''"
                :alt="`A room at Shared Haven ${p.area}`"
                class="transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div class="p-5">
              <h3 class="font-display text-lg leading-tight text-mist">{{ p.area }}</h3>
              <p class="mt-1.5 font-mono text-sm font-bold text-mint">from GHS {{ p.from.toLocaleString() }}/mo</p>
            </div>
          </div>
          <div class="px-5 pb-5 pt-0">
            <span v-if="p.femaleFloor" class="inline-flex items-center gap-1.5 text-[10px] font-bold text-sun uppercase tracking-wider">
              <BaseIcon name="shield" :size="12" /> Female floor
            </span>
          </div>
        </RouterLink>
      </div>
    </section>

    <!-- =========================== PROMISES ============================ -->
    <section class="bg-deep py-24 text-mist">
      <div class="mx-auto max-w-6xl px-5">
        <p v-reveal class="kicker text-sun">Why young Accra lives with us</p>
        <h2 v-reveal class="mt-3 max-w-2xl font-display text-4xl leading-tight tracking-tight sm:text-5xl">
          Decent housing, without <span class="text-mint">the wahala.</span>
        </h2>
        <div class="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2">
          <article v-for="(p, i) in promises" :key="p.title" v-reveal="i * 80" class="flex gap-5">
            <span class="grid size-12 shrink-0 place-items-center border-2 border-sun/40 text-sun" style="border-radius: 999px 999px 10px 10px">
              <BaseIcon :name="p.icon" :size="22" />
            </span>
            <div>
              <h3 class="font-display text-xl">{{ p.title }}</h3>
              <p class="mt-2.5 text-sm leading-relaxed text-fog">{{ p.text }}</p>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- ========================= TESTIMONIALS ========================= -->
    <Testimonials />

    <!-- ========================== LANDLORDS ========================== -->
    <section class="mx-auto max-w-6xl px-5 pt-24">
      <div v-reveal class="plan relative overflow-hidden rounded-3xl bg-sun p-10 text-night sm:p-14">
        <BaseIcon name="building" :size="180" class="pointer-events-none absolute -right-8 -top-8 text-night/10" />
        <p class="kicker text-night/60">For property owners</p>
        <h2 class="mt-4 max-w-xl font-display text-3xl leading-tight tracking-tight sm:text-4xl">
          Your vacant apartment, earning every month.
        </h2>
        <p class="mt-5 max-w-xl text-sm leading-relaxed text-night/75">
          {{ LANDLORD.blurb }} Formal contracts, professional care, verified tenants — and your
          rent arrives whether the rooms are full or not.
        </p>
        <div class="mt-8 flex flex-wrap gap-4">
          <a :href="landlordWa" target="_blank" rel="noopener" class="btn-night">
            <BaseIcon name="whatsapp" :size="17" /> Talk to us on WhatsApp
          </a>
          <RouterLink to="/landlords" class="btn-outline-night">How partnership works</RouterLink>
        </div>
      </div>
    </section>

    <!-- ========================== FINAL CTA ========================== -->
    <section class="mx-auto max-w-6xl px-5 py-24 text-center">
      <div v-reveal class="plan relative overflow-hidden rounded-3xl bg-slate/40 border border-mist/10 p-10 sm:p-16 glass">
        <p class="kicker text-sun">Apply today, move in this week</p>
        <h2 class="mx-auto mt-4 max-w-3xl font-display text-4xl leading-tight tracking-tight text-mist sm:text-6xl">
          Your room is ready<br />when <span class="text-mint">you are.</span>
        </h2>
        <p class="mx-auto mt-6 max-w-xl text-lg text-fog">
          Start with the chatbot for prices and availability — or jump straight to a viewing on WhatsApp.
        </p>
        <div class="mt-9 flex flex-wrap justify-center gap-4">
          <button type="button" class="btn-mint cursor-pointer" @click="openChat">
            <BaseIcon name="chat" :size="16" /> Find my room
          </button>
          <a :href="whatsapp" target="_blank" rel="noopener" class="btn-sun cursor-pointer">
            <BaseIcon name="whatsapp" :size="16" /> Book a viewing
          </a>
        </div>
      </div>
    </section>
  </div>
</template>
