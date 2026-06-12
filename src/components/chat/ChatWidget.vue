<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'
import BaseIcon from '../BaseIcon.vue'
import { chatOpen, toggleChat, closeChat } from '../../chat/useChat'
import { detectIntent, extractApplicationCode } from '../../chat/engine'
import { PROPERTIES, LANDLORD, MOVE_IN, getProperty } from '../../data/properties'
import { FAQS } from '../../data/faqs'
import { lookupApplication } from '../../data/applications'
import { BUSINESS, waLink } from '../../data/business'

const messages = ref([])
const quickReplies = ref([])
const typing = ref(false)
const input = ref('')
const mode = ref('menu') // 'menu' | 'application'
const nudge = ref(false)
const everOpened = ref(false)

const scroller = ref(null)
const inputEl = ref(null)

let nextId = 1
const uid = () => nextId++
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const MAIN_CHIPS = [
  { label: 'See rooms & prices', action: 'menu:rooms' },
  { label: 'Check my application', action: 'menu:application' },
  { label: 'Quick questions', action: 'menu:faq' },
  { label: 'Speak to our team', action: 'menu:team' },
]

const PROPERTY_CHIPS = [
  ...PROPERTIES.map((p) => ({ label: `${p.area} · from ${p.from}`, action: `prop:${p.id}` })),
  { label: 'I own a property', action: 'landlord' },
]

const FAQ_CHIPS = [
  ...FAQS.map((f) => ({ label: f.chip, action: `faq:${f.id}` })),
  { label: 'Back to menu', action: 'menu' },
]

const TEAM_CHIPS = [
  { label: 'Book a viewing', action: 'team:I want to book a viewing of one of your houses' },
  { label: 'A complaint', action: 'team:I have a complaint about my house' },
  { label: 'Landlord partnership', action: 'team:I own a property and want to discuss a partnership' },
  { label: 'Something else', action: 'team:I have a question' },
]

function scrollToEnd() {
  nextTick(() => {
    if (scroller.value) scroller.value.scrollTop = scroller.value.scrollHeight
  })
}

function pushUser(text) {
  messages.value.push({ id: uid(), from: 'user', text })
  scrollToEnd()
}

async function botReply(parts, { chips = null, delay = 550 } = {}) {
  quickReplies.value = []
  for (const part of parts) {
    typing.value = true
    scrollToEnd()
    await sleep(delay)
    typing.value = false
    messages.value.push({ id: uid(), from: 'bot', ...part })
    scrollToEnd()
    delay = 450
  }
  if (chips) quickReplies.value = chips
  scrollToEnd()
}

/* ------------------------------- flows ------------------------------- */

function greet() {
  botReply(
    [
      { text: `Akwaaba! I'm the ${BUSINESS.shortName} assistant — here all day, all night.` },
      { text: 'I can show you rooms and prices, check your application, or answer quick questions. What do you need?' },
    ],
    { chips: MAIN_CHIPS },
  )
}

function showMenu(text = 'What else can I help with?') {
  botReply([{ text }], { chips: MAIN_CHIPS })
}

function roomsMenu() {
  mode.value = 'menu'
  botReply(
    [{ text: 'Which side of town do you want to wake up in? Pick a house, or just type it — e.g. “how much is a room in Osu?”' }],
    { chips: PROPERTY_CHIPS },
  )
}

function propertyCard(property) {
  mode.value = 'menu'
  const viewMsg = `Hello ${BUSINESS.shortName}! I'd like to book a viewing at ${property.name} (rooms from GHS ${property.from}/month). When can I come?`
  botReply(
    [
      { card: property },
      {
        text: `Every price is all-inclusive — WiFi, utilities, cleaning and backup power in one monthly MoMo payment. Move-in cost is just first month + a one-month refundable deposit.`,
        cta: { label: 'Book a viewing on WhatsApp', href: waLink(viewMsg), icon: 'whatsapp' },
      },
    ],
    {
      chips: [
        { label: 'Another house', action: 'menu:rooms' },
        { label: 'Main menu', action: 'menu' },
      ],
    },
  )
}

function landlordInfo() {
  mode.value = 'menu'
  botReply(
    [
      { text: LANDLORD.blurb },
      {
        text: 'Our team handles landlord partnerships personally — tap below and tell us about your property.',
        cta: {
          label: 'Discuss your property on WhatsApp',
          href: waLink(`Hello ${BUSINESS.shortName}! I own a property in Accra and I'm interested in your landlord partnership.`),
          icon: 'whatsapp',
        },
        link: { label: 'Read how partnerships work', to: '/landlords' },
      },
    ],
    {
      chips: [
        { label: 'Rooms & prices', action: 'menu:rooms' },
        { label: 'Main menu', action: 'menu' },
      ],
    },
  )
}

function askApplicationNumber() {
  mode.value = 'application'
  botReply(
    [{ text: 'Sure — type your application number. It\'s in the WhatsApp message we sent you and looks like SH-041.' }],
    { chips: [{ label: 'Never mind, main menu', action: 'menu' }] },
  )
}

async function checkApplication(code) {
  mode.value = 'menu'
  quickReplies.value = []
  typing.value = true
  scrollToEnd()

  const followUp = {
    chips: [
      { label: 'Check another application', action: 'menu:application' },
      { label: 'Speak to our team', action: 'menu:team' },
      { label: 'Main menu', action: 'menu' },
    ],
  }

  let record
  try {
    record = await lookupApplication(code)
  } catch {
    typing.value = false
    await botReply(
      [
        {
          text: `I can't reach the application log right now — probably a network hiccup. Try again in a moment, or ask our team directly.`,
          cta: { label: 'Ask on WhatsApp', href: waLink(`Hello! I'm trying to check application ${code} on the website.`), icon: 'whatsapp' },
        },
      ],
      followUp,
    )
    return
  }
  typing.value = false

  if (!record) {
    await botReply(
      [
        { text: `Hmm, I can't find ${code} in our application log. Double-check the number in your WhatsApp message — or our team can trace it for you.` },
        {
          text: 'If you only applied today, give us a few minutes to log it.',
          cta: { label: 'Ask our team on WhatsApp', href: waLink(`Hello! I'm trying to check application ${code} but the chatbot can't find it.`), icon: 'whatsapp' },
        },
      ],
      followUp,
    )
    return
  }

  await botReply([{ application: record }], followUp)
}

function teamFlow() {
  mode.value = 'menu'
  botReply(
    [
      { text: `No wahala — our team replies quickly on WhatsApp during support hours (Mon–Fri 9am–6pm, Sat 10am–4pm). What's it about?` },
    ],
    { chips: [...TEAM_CHIPS, { label: 'Main menu', action: 'menu' }] },
  )
}

function teamHandoff(reason) {
  botReply(
    [
      {
        text: 'Tap below — the message is already written for you, and a real person will take it from there.',
        cta: { label: 'Open WhatsApp', href: waLink(`Hello ${BUSINESS.shortName}! ${reason}.`), icon: 'whatsapp' },
      },
    ],
    { chips: [{ label: 'Main menu', action: 'menu' }] },
  )
}

function faqAnswer(faq) {
  const part = { text: faq.a }
  if (faq.link) part.link = faq.link
  botReply([part], {
    chips: [
      { label: 'More questions', action: 'menu:faq' },
      { label: 'Main menu', action: 'menu' },
    ],
  })
}

function fallback() {
  botReply(
    [
      { text: 'Hmm, I didn\'t quite catch that — I\'m a simple house bot. Here\'s what I\'m great at:' },
      {
        text: 'For anything unusual, our human team will sort you out personally.',
        cta: { label: 'Chat on WhatsApp', href: waLink(`Hello ${BUSINESS.shortName}! I have a question.`), icon: 'whatsapp' },
      },
    ],
    { chips: MAIN_CHIPS },
  )
}

/* ----------------------------- dispatchers ----------------------------- */

function handleChip(chip) {
  pushUser(chip.label)
  const [kind, arg] = chip.action.split(/:(.+)/)
  if (chip.action === 'menu') return showMenu()
  if (chip.action === 'landlord') return landlordInfo()
  switch (kind) {
    case 'menu':
      if (arg === 'rooms') return roomsMenu()
      if (arg === 'application') return askApplicationNumber()
      if (arg === 'faq') return botReply([{ text: 'Ask away — or pick one:' }], { chips: FAQ_CHIPS })
      if (arg === 'team') return teamFlow()
      break
    case 'prop': {
      const p = getProperty(arg)
      if (p) return propertyCard(p)
      break
    }
    case 'faq': {
      const f = FAQS.find((x) => x.id === arg)
      if (f) return faqAnswer(f)
      break
    }
    case 'team':
      return teamHandoff(arg)
  }
  return showMenu()
}

function handleSend() {
  const text = input.value.trim()
  if (!text || typing.value) return
  input.value = ''
  pushUser(text)

  if (mode.value === 'application') {
    const code = extractApplicationCode(text)
    if (code) return checkApplication(code)
    if (/\b(cancel|stop|menu|back)\b/i.test(text)) return showMenu('No problem. What else can I do for you?')
    return botReply(
      [{ text: 'That doesn\'t look like an application number — it should look like SH-041, exactly as we sent it on WhatsApp.' }],
      { chips: [{ label: 'Never mind, main menu', action: 'menu' }] },
    )
  }

  const intent = detectIntent(text)
  switch (intent.type) {
    case 'application':
      return checkApplication(intent.code)
    case 'landlord':
      return landlordInfo()
    case 'property':
      return propertyCard(intent.property)
    case 'faq':
      return faqAnswer(intent.faq)
    case 'viewing':
      return teamHandoff('I want to book a viewing of one of your houses')
    case 'human':
      return teamFlow()
    case 'price-menu':
      return roomsMenu()
    case 'greeting':
      return botReply([{ text: 'Akwaaba! What can I do for you today?' }], { chips: MAIN_CHIPS })
    case 'thanks':
      return botReply(
        [{ text: 'You\'re most welcome! Anything else?' }],
        { chips: MAIN_CHIPS },
      )
    default:
      return fallback()
  }
}

/* ------------------------------ lifecycle ------------------------------ */

watch(chatOpen, (open) => {
  if (open) {
    nudge.value = false
    everOpened.value = true
    if (messages.value.length === 0) greet()
    nextTick(() => inputEl.value?.focus())
  }
})

onMounted(() => {
  setTimeout(() => {
    if (!everOpened.value) nudge.value = true
  }, 3500)
})

const STATUS_META = {
  reviewing: { label: 'Under review', cls: 'bg-sun text-night' },
  approved: { label: 'Approved', cls: 'bg-mint text-night' },
  'moved-in': { label: 'Moved in', cls: 'bg-mist/15 text-fog' },
}
</script>

<template>
  <div>
    <!-- launcher -->
    <div class="fixed bottom-5 right-5 z-[70] flex items-center gap-3">
      <Transition name="nudge">
        <button
          v-if="nudge && !chatOpen"
          type="button"
          class="rounded-full border border-mist/20 bg-slate px-4 py-2 text-xs font-bold text-mist shadow-lg"
          @click="toggleChat"
        >
          Looking for a room? Ask me ⌂
        </button>
      </Transition>
      <button
        type="button"
        class="relative grid size-14 place-items-center rounded-full bg-mint text-night shadow-xl transition-transform hover:scale-105 active:scale-95"
        :aria-expanded="chatOpen"
        aria-label="Open chat assistant"
        @click="toggleChat"
      >
        <BaseIcon :name="chatOpen ? 'x' : 'chat'" :size="24" />
        <span v-if="!chatOpen" class="absolute right-1 top-1 size-3 rounded-full bg-sun">
          <span class="absolute inset-0 rounded-full bg-sun" style="animation: ping-soft 1.8s ease-out infinite" />
        </span>
      </button>
    </div>

    <!-- panel -->
    <Transition name="panel">
      <section
        v-if="chatOpen"
        class="fixed bottom-22 right-5 z-[70] flex w-[min(400px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-3xl bg-slate shadow-2xl ring-1 ring-mist/15"
        style="height: min(620px, calc(100dvh - 7.5rem))"
        role="dialog"
        aria-label="Shared Haven chat assistant"
      >
        <!-- header -->
        <header class="flex items-center gap-3 bg-deep px-5 py-4 text-mist">
          <span class="grid size-10 shrink-0 place-items-center bg-sun text-night" style="border-radius: 999px 999px 8px 8px">
            <BaseIcon name="key" :size="20" />
          </span>
          <div class="min-w-0 flex-1 leading-tight">
            <p class="font-display text-base">Shared Haven Assistant</p>
            <p class="mt-0.5 flex items-center gap-1.5 text-[11px] text-fog">
              <span class="size-1.5 rounded-full bg-mint" />
              Replies instantly · 24/7
            </p>
          </div>
          <button
            type="button"
            class="grid size-9 place-items-center rounded-full text-fog transition hover:bg-mist/10 hover:text-mist"
            aria-label="Close chat"
            @click="closeChat"
          >
            <BaseIcon name="x" :size="18" />
          </button>
        </header>

        <!-- messages -->
        <div
          ref="scroller"
          class="blueprint flex-1 space-y-3 overflow-y-auto px-4 py-5"
          aria-live="polite"
        >
          <TransitionGroup name="msg">
            <div v-for="m in messages" :key="m.id" class="flex" :class="m.from === 'user' ? 'justify-end' : 'justify-start'">
              <!-- house price card -->
              <div
                v-if="m.card"
                class="w-[88%] rounded-2xl rounded-bl-md border border-mist/15 bg-lift p-4 shadow-sm"
              >
                <div class="flex items-center gap-2.5">
                  <span class="grid size-9 place-items-center bg-night text-sun" style="border-radius: 999px 999px 7px 7px">
                    <BaseIcon :name="m.card.icon" :size="19" />
                  </span>
                  <div class="min-w-0">
                    <p class="font-display text-base leading-tight text-mist">{{ m.card.name }}</p>
                    <p class="font-mono text-[10px] uppercase tracking-widest text-fog">
                      {{ m.card.rooms }} rooms · {{ m.card.area }}
                    </p>
                  </div>
                </div>
                <p class="mt-2 text-xs leading-relaxed text-fog">{{ m.card.vibe }}</p>
                <div class="mt-3 space-y-1.5 border-t border-mist/15 pt-3 font-mono text-sm">
                  <p v-for="o in m.card.options" :key="o.type" class="flex items-baseline justify-between">
                    <span class="text-fog">{{ o.type }}</span>
                    <span class="font-bold text-mist">GHS {{ o.price }}<span class="text-[10px] font-normal text-fog">/mo</span></span>
                  </p>
                </div>
                <p v-if="m.card.femaleFloor" class="mt-3 flex items-center gap-1.5 text-[11px] font-bold text-mint">
                  <BaseIcon name="shield" :size="13" /> Female-only floor available
                </p>
              </div>

              <!-- application status card -->
              <div
                v-else-if="m.application"
                class="w-[88%] rounded-2xl rounded-bl-md border border-mist/15 bg-lift p-4 shadow-sm"
              >
                <div class="flex items-center justify-between gap-2">
                  <p class="font-mono text-sm font-bold tracking-widest text-mist">{{ m.application.code }}</p>
                  <span
                    class="rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider"
                    :class="STATUS_META[m.application.status]?.cls"
                  >
                    {{ STATUS_META[m.application.status]?.label || m.application.status }}
                  </span>
                </div>
                <p class="mt-2.5 text-sm font-semibold leading-snug text-mist">
                  {{ m.application.applicant ? m.application.applicant + ' — ' : '' }}{{ m.application.room }}
                </p>
                <div class="mt-3 space-y-1 border-t border-mist/15 pt-2.5 text-xs text-fog">
                  <p>Applied: {{ m.application.applied }}</p>
                  <p v-if="m.application.rent">Monthly rent: GHS {{ m.application.rent }}</p>
                  <p v-if="m.application.status === 'reviewing'">
                    We're verifying your Ghana Card and employment details
                    <template v-if="m.application.eta"> — expect a decision by <strong class="text-mist">{{ m.application.eta }}</strong></template>.
                    We'll WhatsApp you the moment it's done.
                  </p>
                  <p v-else-if="m.application.status === 'approved'" class="font-bold text-mint">
                    Approved! Pay your first month + one-month deposit on MoMo and sign your digital
                    agreement to lock the room.
                  </p>
                  <p v-else>
                    Moved in on {{ m.application.movedIn }}. Akwaaba home! Anything you need, your house
                    WhatsApp group is right there.
                  </p>
                </div>
              </div>

              <!-- plain bubble -->
              <div
                v-else
                class="max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm"
                :class="
                  m.from === 'user'
                    ? 'rounded-br-md bg-mint text-night'
                    : 'rounded-bl-md border border-mist/10 bg-lift text-mist'
                "
              >
                <p>{{ m.text }}</p>
                <RouterLink
                  v-if="m.link"
                  :to="m.link.to"
                  class="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-mint underline decoration-sun underline-offset-4"
                  @click="closeChat"
                >
                  <BaseIcon name="arrow-right" :size="13" /> {{ m.link.label }}
                </RouterLink>
                <a
                  v-if="m.cta"
                  :href="m.cta.href"
                  target="_blank"
                  rel="noopener"
                  class="mt-2.5 flex items-center justify-center gap-2 rounded-full bg-mint px-4 py-2.5 text-xs font-bold text-night transition hover:bg-sun"
                >
                  <BaseIcon :name="m.cta.icon || 'arrow-right'" :size="15" />
                  {{ m.cta.label }}
                </a>
              </div>
            </div>
          </TransitionGroup>

          <!-- typing indicator -->
          <div v-if="typing" class="flex">
            <div class="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-mist/10 bg-lift px-4 py-3.5 shadow-sm">
              <span class="typing-dot" style="animation-delay: 0ms" />
              <span class="typing-dot" style="animation-delay: 140ms" />
              <span class="typing-dot" style="animation-delay: 280ms" />
            </div>
          </div>
        </div>

        <!-- quick replies -->
        <div v-if="quickReplies.length && !typing" class="flex flex-wrap gap-2 px-4 pb-3">
          <button
            v-for="chip in quickReplies"
            :key="chip.action + chip.label"
            type="button"
            class="rounded-full border border-mist/25 bg-slate px-3.5 py-1.5 text-xs font-bold text-mist transition hover:border-mint hover:text-mint"
            @click="handleChip(chip)"
          >
            {{ chip.label }}
          </button>
        </div>

        <!-- input -->
        <form
          class="flex items-center gap-2 border-t border-mist/10 bg-deep px-4 py-3"
          @submit.prevent="handleSend"
        >
          <input
            ref="inputEl"
            v-model="input"
            type="text"
            placeholder="Type a message…"
            class="min-w-0 flex-1 bg-transparent text-sm text-mist placeholder:text-fog/60 focus:outline-none"
            aria-label="Type your message"
          />
          <button
            type="submit"
            class="grid size-10 shrink-0 place-items-center rounded-full bg-mint text-night transition hover:bg-sun disabled:opacity-40"
            :disabled="!input.trim()"
            aria-label="Send message"
          >
            <BaseIcon name="send" :size="17" />
          </button>
        </form>
        <p class="bg-deep pb-2.5 text-center font-mono text-[10px] text-fog/60">
          Bot answers instantly · humans on WhatsApp Mon–Sat
        </p>
      </section>
    </Transition>
  </div>
</template>

<style scoped>
/* faint floor-plan grid behind the conversation */
.blueprint {
  background-image:
    linear-gradient(rgb(238 242 248 / 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgb(238 242 248 / 0.05) 1px, transparent 1px);
  background-size: 26px 26px;
}
.typing-dot {
  width: 7px;
  height: 7px;
  border-radius: 9999px;
  background: var(--color-fog);
  animation: dot-bounce 1.1s ease-in-out infinite;
}
.bottom-22 {
  bottom: 5.5rem;
}
.panel-enter-active,
.panel-leave-active {
  transition: opacity 0.25s ease, transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}
.panel-enter-from,
.panel-leave-to {
  opacity: 0;
  transform: translateY(16px) scale(0.97);
  transform-origin: bottom right;
}
.msg-enter-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.msg-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.nudge-enter-active,
.nudge-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.nudge-enter-from,
.nudge-leave-to {
  opacity: 0;
  transform: translateX(10px);
}
</style>
