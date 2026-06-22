<script setup>
import { computed } from 'vue'

const props = defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 24 },
})

// Hand-drawn-feel stroke icons. All paths use currentColor.
const ICONS = {
  arch: '<path d="M5 21V11a7 7 0 0 1 14 0v10"/><path d="M3.5 21h17"/><circle cx="12" cy="7.5" r=".6"/>',
  house:
    '<path d="M4 11.5 12 4l8 7.5"/><path d="M6 10v10.5h12V10"/><path d="M10 20.5v-5h4v5"/>',
  building:
    '<path d="M5 21V5.5L12 3l7 2.5V21"/><path d="M3.5 21h17"/><path d="M9 8.5h1.5M13.5 8.5H15M9 12h1.5M13.5 12H15"/><path d="M10.5 21v-3.5h3V21"/>',
  door: '<path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/><path d="M4 21h16"/><circle cx="14.5" cy="12" r=".7"/>',
  sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  key: '<circle cx="8" cy="15" r="3.6"/><path d="M10.8 12.2 20 3"/><path d="M16.5 6.5 19 9M14 9l2 2"/>',
  bed: '<path d="M3 6v13M21 19v-6a3 3 0 0 0-3-3h-7v5"/><path d="M3 15h18"/><circle cx="7" cy="10.5" r="1.6"/>',
  sofa: '<path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3"/><path d="M3 13a2 2 0 0 1 4 0v1h10v-1a2 2 0 0 1 4 0v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3z"/><path d="M6.5 19v1.5M17.5 19v1.5"/>',
  wifi: '<path d="M3.5 9.5a13 13 0 0 1 17 0"/><path d="M6.5 13a9 9 0 0 1 11 0"/><path d="M9.5 16.2a4.5 4.5 0 0 1 5 0"/><circle cx="12" cy="19" r=".8"/>',
  bolt: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6l1-8z"/>',
  sparkle:
    '<path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4L12 3z"/>',
  shield:
    '<path d="M12 3l7 2.5V11c0 4.8-3 8.4-7 10-4-1.6-7-5.2-7-10V5.5L12 3z"/><path d="M9 11.5l2.2 2.2L15.5 9"/>',
  users:
    '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19.5c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="16.5" cy="9.5" r="2.4"/><path d="M16.5 14.5c2.3 0 4.1 1.5 4.7 4.3"/>',
  wallet:
    '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3"/><path d="M4 7.5V18a2 2 0 0 0 2 2h14V8H6.5A2.5 2.5 0 0 1 4 7.5z"/><circle cx="16.5" cy="14" r=".7"/>',
  coins:
    '<circle cx="9" cy="9" r="5.5"/><path d="M14.8 7.3a5.5 5.5 0 1 1-7.5 7.4"/><path d="M7 9h4M9 7v4"/>',
  calendar:
    '<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M8 3.5v4M16 3.5v4M4 11h16"/>',
  file: '<path d="M7 3h7l4 4v14H7V3z"/><path d="M14 3v4h4"/><path d="M9.5 12h5M9.5 15.5h5"/>',
  pin: '<path d="M12 21.5S5 15 5 10a7 7 0 1 1 14 0c0 5-7 11.5-7 11.5z"/><circle cx="12" cy="10" r="2.6"/>',
  clock:
    '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  check: '<path d="M5 13l4 4L19 7"/>',
  'arrow-right': '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
  chat: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.6 0-3.1-.4-4.4-1.2L3 20l1.2-5.1A8.5 8.5 0 1 1 21 11.5z"/><path d="M8.5 10.5h7M8.5 13.5h4.5"/>',
  whatsapp:
    '<path d="M12 3.5a8.4 8.4 0 0 0-7.2 12.8L3.5 20.5l4.3-1.2A8.5 8.5 0 1 0 12 3.5z"/><path d="M9 8.5c-.4 1.8 1.3 4.6 3.3 5.9 1 .6 2.3 1 2.9.3l.6-.9c.2-.4 0-.8-.4-1l-1.3-.7c-.7-.3-1 .6-1.6.4-.9-.4-1.9-1.5-2.2-2.4-.2-.6.8-.7.6-1.5l-.4-1.3c-.1-.5-.6-.6-1-.4l-.5.6z"/>',
  send: '<path d="M21.5 2.5 11 13M21.5 2.5l-6.8 19-3.2-8.5-8.5-3.2 18.5-7.3z"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  tag: '<path d="M12.5 3H20v7.5L11 20a1.8 1.8 0 0 1-2.6 0L4 15.6a1.8 1.8 0 0 1 0-2.6L12.5 3z"/><circle cx="16" cy="7" r="1.3"/>',
  phone:
    '<path d="M5 4h4l1.5 4.5L8 10a12 12 0 0 0 6 6l1.5-2.5L20 15v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5z"/>',
}

const html = computed(() => ICONS[props.name] || '')
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    v-html="html"
  />
</template>
