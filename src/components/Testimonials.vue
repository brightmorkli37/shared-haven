<script setup>
import BaseIcon from './BaseIcon.vue'
import { STATS, TESTIMONIALS } from '../data/testimonials'

// filled-star count for a given rating (the numeric label carries the half)
const fullStars = (r) => Math.floor(r)
</script>

<template>
  <section class="mx-auto max-w-6xl px-5 py-24">
    <!-- trust stats strip -->
    <div
      v-reveal
      class="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-mist/10 bg-mist/10 sm:grid-cols-4"
    >
      <div
        v-for="(s, i) in STATS"
        :key="s.label"
        class="flex flex-col items-center gap-2 bg-slate/40 px-4 py-8 text-center glass"
      >
        <span
          class="grid size-11 place-items-center border-2 border-mint/40 text-mint"
          style="border-radius: 999px 999px 10px 10px"
        >
          <BaseIcon :name="s.icon" :size="20" />
        </span>
        <span class="font-display text-3xl tracking-tight text-mist">{{ s.value }}</span>
        <span class="text-xs leading-snug text-fog">{{ s.label }}</span>
      </div>
    </div>

    <!-- heading -->
    <div class="mt-20 flex flex-wrap items-end justify-between gap-6">
      <div v-reveal>
        <p class="kicker text-mint">From people who moved in</p>
        <h2 class="mt-3 font-display text-4xl tracking-tight text-mist sm:text-5xl">
          Real homes,<br />real <span class="text-sun">housemates.</span>
        </h2>
      </div>
      <p v-reveal class="max-w-xs text-sm leading-relaxed text-fog">
        A small, curated community — verified, vouched for, and mostly here by word of mouth.
      </p>
    </div>

    <!-- testimonial cards -->
    <div class="mt-12 grid gap-6 md:grid-cols-3">
      <figure
        v-for="(t, i) in TESTIMONIALS"
        :key="t.name"
        v-reveal="i * 90"
        class="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-mist/10 bg-slate/40 p-7 glass hover-glow"
      >
        <span
          class="pointer-events-none absolute -right-2 -top-6 select-none font-display text-[7rem] leading-none text-mint/10"
          aria-hidden="true"
        >&rdquo;</span>

        <div class="relative">
          <div class="flex items-center gap-0.5 text-sun" :aria-label="`${t.rating} out of 5`">
            <BaseIcon
              v-for="n in 5"
              :key="n"
              name="star"
              :size="15"
              :class="n <= fullStars(t.rating) ? 'fill-current' : 'text-mist/15'"
            />
            <span class="ml-1.5 font-mono text-xs text-fog">{{ t.rating.toFixed(1) }}</span>
          </div>
          <blockquote class="mt-4 text-sm leading-relaxed text-mist/90">{{ t.quote }}</blockquote>
        </div>

        <figcaption class="mt-6 flex items-center gap-3 border-t border-mist/10 pt-5">
          <span
            class="grid size-10 shrink-0 place-items-center bg-mint/15 font-display text-base text-mint"
            style="border-radius: 999px 999px 9px 9px"
            aria-hidden="true"
          >{{ t.name.charAt(0) }}</span>
          <span class="leading-tight">
            <span class="block text-sm font-bold text-mist">{{ t.name }}</span>
            <span class="block text-xs text-fog">{{ t.role }}</span>
          </span>
        </figcaption>
      </figure>
    </div>
  </section>
</template>
