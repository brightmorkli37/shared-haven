<script setup>
import { computed } from 'vue'

// Illustrated room scenes — placeholders until each house is furnished and
// photographed. One flat-style dusk interior, re-dressed per house: warm
// window light glowing in a deep blue evening room.

const props = defineProps({
  variant: { type: String, default: 'hero' }, // hero | osu | adabraka | labone | spintex
  // Drop in a real photo URL (or imported asset) to replace the illustration —
  // e.g. <RoomScene image="/houses/osu-01.jpg" />. Falls back to the SVG scene.
  image: { type: String, default: '' },
  alt: { type: String, default: '' },
})

const SCENES = {
  hero: { wall: '#202b45', floor: '#131b2d', blanket: '#4fe3a3', art: '#ffd166', accent: '#e7edf7', prop: 'plant', sky: '#ffd166', town: '#2b3a5e', sun: '#ff8e5e' },
  osu: { wall: '#2e3b63', floor: '#1b2440', blanket: '#ffd166', art: '#8da2f2', accent: '#e7edf7', prop: 'lamp', sky: '#f7b267', town: '#3c4a78', sun: '#ff8e5e' },
  adabraka: { wall: '#1f3d3a', floor: '#122724', blanket: '#8da2f2', art: '#ffd166', accent: '#e7edf7', prop: 'desk', sky: '#ffe08a', town: '#2c534e', sun: '#ff9e64' },
  labone: { wall: '#3a2f55', floor: '#241d38', blanket: '#4fe3a3', art: '#f7b267', accent: '#ece7f7', prop: 'plant', sky: '#f7b267', town: '#4c3f6e', sun: '#ffd166' },
  spintex: { wall: '#27415e', floor: '#16283c', blanket: '#f08e7d', art: '#ffd166', accent: '#e7edf7', prop: 'lamp', sky: '#ffe08a', town: '#35527a', sun: '#ff8e5e' },
}

const s = computed(() => SCENES[props.variant] || SCENES.hero)
</script>

<template>
  <!-- real photo, once a house is furnished and shot -->
  <img
    v-if="image"
    :src="image"
    :alt="alt || 'A furnished Shared Haven room'"
    loading="lazy"
    class="block w-full aspect-[5/4] object-cover"
  />

  <!-- illustrated fallback -->
  <svg v-else viewBox="0 0 400 320" class="block h-full w-full" role="img" aria-label="Illustration of a furnished Shared Haven room at dusk">
    <!-- wall & floor -->
    <rect width="400" height="320" :fill="s.wall" />
    <rect y="252" width="400" height="68" :fill="s.floor" />
    <line x1="0" y1="252" x2="400" y2="252" stroke="#05080f" stroke-opacity=".3" stroke-width="3" />

    <!-- arched window, last light outside -->
    <g>
      <path d="M236 252V120a52 52 0 0 1 104 0v132z" fill="#05080f" opacity=".3" transform="translate(6 4)" />
      <path d="M236 252V120a52 52 0 0 1 104 0v132z" :fill="s.sky" />
      <circle cx="270" cy="140" r="17" :fill="s.sun" />
      <path d="M236 210l28-22 24 17 30-26 18 14v59h-100z" :fill="s.town" opacity=".9" />
      <path d="M288 78v174M236 168h104" stroke="#0a101b" stroke-width="5" />
      <path d="M236 252V120a52 52 0 0 1 104 0v132z" fill="none" stroke="#0a101b" stroke-width="7" />
      <!-- glow spilling onto the floor -->
      <path d="M236 252h104l26 40H214z" :fill="s.sky" opacity=".12" />
    </g>

    <!-- framed art on the wall -->
    <g transform="translate(60 78)">
      <rect x="-6" y="-6" width="76" height="56" rx="5" fill="#05080f" opacity=".35" />
      <rect width="76" height="56" rx="5" :fill="s.art" />
      <path d="M10 40l14-16 11 9 13-13 18 20H10z" :fill="s.wall" />
      <circle cx="56" cy="14" r="6" :fill="s.sun" />
    </g>

    <!-- bed -->
    <g>
      <rect x="34" y="158" width="14" height="94" rx="6" :fill="s.accent" />
      <rect x="34" y="158" width="14" height="94" rx="6" fill="#05080f" opacity=".18" />
      <rect x="42" y="196" width="176" height="38" rx="8" :fill="s.accent" />
      <rect x="42" y="226" width="176" height="26" rx="6" fill="#05080f" opacity=".25" />
      <!-- pillow -->
      <rect x="52" y="180" width="44" height="22" rx="9" :fill="s.accent" />
      <rect x="52" y="180" width="44" height="22" rx="9" fill="#fff" opacity=".35" />
      <!-- blanket with woven stripes -->
      <path d="M104 196h114v38h-114z" :fill="s.blanket" />
      <g :stroke="s.art" stroke-width="4" opacity=".7">
        <line x1="118" y1="196" x2="118" y2="234" />
        <line x1="134" y1="196" x2="134" y2="234" />
        <line x1="186" y1="196" x2="186" y2="234" />
        <line x1="202" y1="196" x2="202" y2="234" />
      </g>
      <path d="M104 196h114v6h-114z" fill="#05080f" opacity=".22" />
      <!-- legs -->
      <rect x="50" y="252" width="8" height="14" :fill="s.accent" opacity=".5" />
      <rect x="204" y="252" width="8" height="14" :fill="s.accent" opacity=".5" />
    </g>

    <!-- plant -->
    <g v-if="s.prop === 'plant'" transform="translate(352 0)">
      <path d="M0 252c-2-34 8-58 22-74M0 252c-6-28-22-44-34-50M0 252c2-40-14-62-22-70" stroke="#2bb97f" stroke-width="6" fill="none" stroke-linecap="round" transform="translate(14 -14)" />
      <circle cx="36" cy="160" r="9" fill="#2bb97f" />
      <circle cx="-22" cy="186" r="8" fill="#2bb97f" />
      <circle cx="-10" cy="166" r="8" fill="#2bb97f" />
      <path d="M-6 238h40l-5 38h-30z" :fill="s.sun" />
      <path d="M-6 238h40l-1.5 11h-37z" fill="#05080f" opacity=".25" />
    </g>

    <!-- floor lamp, switched on -->
    <g v-else-if="s.prop === 'lamp'" transform="translate(366 0)">
      <path d="M0 186 -36 252h72z" :fill="s.sky" opacity=".15" />
      <path d="M-16 160h32l8 26h-48z" :fill="s.blanket" />
      <ellipse cx="0" cy="196" rx="9" ry="6" :fill="s.sky" opacity=".9" />
      <line x1="0" y1="186" x2="0" y2="262" stroke="#0a101b" stroke-width="5" />
      <path d="M-18 266c10-8 26-8 36 0" stroke="#0a101b" stroke-width="5" fill="none" />
    </g>

    <!-- desk & chair, screen glowing -->
    <g v-else transform="translate(330 0)">
      <rect x="-30" y="188" width="92" height="8" rx="3" :fill="s.accent" />
      <rect x="-22" y="196" width="6" height="60" :fill="s.accent" opacity=".7" />
      <rect x="48" y="196" width="6" height="60" :fill="s.accent" opacity=".7" />
      <rect x="-12" y="164" width="30" height="24" rx="3" :fill="s.blanket" />
      <rect x="-9" y="167" width="24" height="15" rx="2" :fill="s.sky" opacity=".95" />
    </g>

    <!-- rug -->
    <ellipse cx="150" cy="290" rx="92" ry="14" :fill="s.blanket" opacity=".4" />
    <ellipse cx="150" cy="290" rx="62" ry="9" fill="none" :stroke="s.art" stroke-width="3" opacity=".5" />
  </svg>
</template>
