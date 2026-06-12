<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { app, db, isConfigured } from '../lib/firebase'
import BaseIcon from '../components/BaseIcon.vue'
import { PROPERTIES, getProperty } from '../data/properties'
import { BUSINESS } from '../data/business'

/* ------------------------------ auth state ------------------------------ */

const user = ref(null)
const authReady = ref(false)
const email = ref('')
const password = ref('')
const loginError = ref('')
const loggingIn = ref(false)

let unsubAuth = null
let auth = null

onMounted(async () => {
  if (!isConfigured) {
    authReady.value = true
    return
  }
  const { getAuth, onAuthStateChanged } = await import('firebase/auth')
  auth = getAuth(app)
  unsubAuth = onAuthStateChanged(auth, (u) => {
    user.value = u
    authReady.value = true
    if (u) loadApplications()
  })
})

onBeforeUnmount(() => unsubAuth?.())

async function login() {
  loginError.value = ''
  loggingIn.value = true
  try {
    const { signInWithEmailAndPassword } = await import('firebase/auth')
    await signInWithEmailAndPassword(auth, email.value.trim(), password.value)
    password.value = ''
  } catch (e) {
    loginError.value =
      e.code === 'auth/invalid-credential' || e.code === 'auth/wrong-password' || e.code === 'auth/user-not-found'
        ? 'Wrong email or password.'
        : `Could not sign in (${e.code || e.message}).`
  } finally {
    loggingIn.value = false
  }
}

async function logout() {
  const { signOut } = await import('firebase/auth')
  await signOut(auth)
}

/* ---------------------------- application log ---------------------------- */

const applications = ref([])
const loadError = ref('')
const loadingApps = ref(false)
const busy = ref('') // code currently being updated

async function loadApplications() {
  loadingApps.value = true
  loadError.value = ''
  try {
    const { collection, getDocs, limit, orderBy, query } = await import('firebase/firestore')
    const snap = await getDocs(query(collection(db, 'applications'), orderBy('createdAt', 'desc'), limit(50)))
    applications.value = snap.docs.map((d) => ({ code: d.id, ...d.data() }))
  } catch (e) {
    loadError.value = `Could not load applications (${e.code || e.message}). Are the Firestore security rules published?`
  } finally {
    loadingApps.value = false
  }
}

/* ----------------------------- new application ----------------------------- */

function fmtDay(d) {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })
}
function fmtEta(d) {
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
}

// screening decisions take ~2 working days; Sundays don't count
function defaultEtaISO() {
  const d = new Date()
  let added = 0
  while (added < 2) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() !== 0) added++
  }
  return d.toISOString().slice(0, 10)
}

const blankForm = () => ({
  applicant: '',
  propertyId: PROPERTIES[0].id,
  roomType: PROPERTIES[0].options[0].type,
  rent: PROPERTIES[0].options[0].price,
  phone: '',
  eta: defaultEtaISO(),
})

const form = ref(blankForm())
const creating = ref(false)
const createError = ref('')
const lastApplication = ref(null)
const showForm = ref(false)
const applicantInput = ref(null)

const formProperty = computed(() => getProperty(form.value.propertyId))

// keep room type + suggested rent in sync when the house changes
watch(
  () => form.value.propertyId,
  () => {
    const opt = formProperty.value.options[0]
    form.value.roomType = opt.type
    form.value.rent = opt.price
  },
)
watch(
  () => form.value.roomType,
  (type) => {
    const opt = formProperty.value.options.find((o) => o.type === type)
    if (opt) form.value.rent = opt.price
  },
)

function openForm() {
  lastApplication.value = null
  createError.value = ''
  form.value = blankForm()
  showForm.value = true
  nextTick(() => applicantInput.value?.focus())
}

function cancelForm() {
  showForm.value = false
  createError.value = ''
}

function normalizePhone(raw) {
  const digits = raw.replace(/\D/g, '')
  if (digits.startsWith('0')) return '233' + digits.slice(1)
  return digits
}

async function createApplication() {
  if (!form.value.applicant.trim()) {
    createError.value = "Enter the applicant's first name first."
    return
  }
  creating.value = true
  createError.value = ''
  try {
    const f = form.value
    const roomLabel = `${f.roomType} · ${formProperty.value.name}`
    const { doc, runTransaction, serverTimestamp } = await import('firebase/firestore')
    const code = await runTransaction(db, async (tx) => {
      const counterRef = doc(db, 'meta', 'counters')
      const counter = await tx.get(counterRef)
      const next = (counter.exists() ? counter.data().lastApplication : 0) + 1
      const newCode = `SH-${String(next).padStart(3, '0')}`
      tx.set(counterRef, { lastApplication: next }, { merge: true })
      tx.set(doc(db, 'applications', newCode), {
        applicant: f.applicant.trim(),
        room: roomLabel,
        rent: Number(f.rent) || 0,
        status: 'reviewing',
        applied: fmtDay(new Date()),
        eta: fmtEta(new Date(f.eta)),
        createdAt: serverTimestamp(),
      })
      if (f.phone.trim()) {
        // phone lives in a separate staff-only collection — never publicly readable
        tx.set(doc(db, 'applicationPrivate', newCode), { phone: normalizePhone(f.phone) })
      }
      return newCode
    })

    // offer a one-tap WhatsApp message with the application number
    // (WhatsApp doesn't allow fully automatic sending from a website)
    let waHref = null
    if (f.phone.trim()) {
      const text =
        `Hello ${f.applicant.trim()}! Thanks for applying to ${BUSINESS.name}. ` +
        `Your application number is ${code} — ${roomLabel}, GHS ${f.rent}/month. ` +
        `We're verifying your details now; expect a decision by ${fmtEta(new Date(f.eta))}. ` +
        `You can check progress anytime by typing your number into our website chatbot.`
      waHref = `https://wa.me/${normalizePhone(f.phone)}?text=${encodeURIComponent(text)}`
    }
    lastApplication.value = { code, waHref }

    form.value = blankForm()
    showForm.value = false
    await loadApplications()
  } catch (e) {
    createError.value = `Could not create the application (${e.code || e.message}).`
  } finally {
    creating.value = false
  }
}

/* ----------------------------- status actions ----------------------------- */

async function setStatus(application, status) {
  busy.value = application.code
  try {
    const patch = { status }
    if (status === 'moved-in') patch.movedIn = fmtDay(new Date())
    const { doc, updateDoc } = await import('firebase/firestore')
    await updateDoc(doc(db, 'applications', application.code), patch)
    Object.assign(application, patch)
  } catch (e) {
    loadError.value = `Update failed (${e.code || e.message}).`
  } finally {
    busy.value = ''
  }
}

async function notifyApproved(application) {
  busy.value = application.code
  try {
    const { doc, getDoc } = await import('firebase/firestore')
    const snap = await getDoc(doc(db, 'applicationPrivate', application.code))
    const phone = snap.exists() ? snap.data().phone : null
    const text =
      `Hello! Great news — your application ${application.code} (${application.room}) is APPROVED. ` +
      `To lock your room: pay your first month + one-month refundable deposit via MoMo and sign your ` +
      `digital tenancy agreement. Reply here and we'll walk you through it. Akwaaba to ${BUSINESS.shortName}!`
    if (phone) {
      window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
    }
  } finally {
    busy.value = ''
  }
}

const STATUS_LABELS = { reviewing: 'Reviewing', approved: 'Approved', 'moved-in': 'Moved in' }
</script>

<template>
  <div class="mx-auto max-w-5xl px-5 pb-8 pt-16">
    <!-- firebase not wired up yet -->
    <div v-if="!isConfigured" class="mx-auto max-w-xl">
      <p class="kicker text-mint">Staff only</p>
      <h1 class="mt-4 font-display text-4xl tracking-tight text-mist">Application log</h1>
      <div class="plan mt-8 rounded-3xl bg-slate p-8 text-sm leading-relaxed text-fog ring-1 ring-mist/10">
        <p class="font-bold text-mist">Firebase isn't connected yet.</p>
        <p class="mt-3">
          The application log runs on Cloud Firestore. To switch it on: create a Firebase project,
          enable Firestore and Email/Password Authentication, publish
          <code class="font-mono text-sun">firestore.rules</code>, then paste the web app
          config into
          <code class="font-mono text-sun">src/lib/firebase.js</code>.
          Full steps are in the README.
        </p>
        <p class="mt-3">
          Until then the chatbot answers application lookups from built-in demo records
          (<span class="font-mono text-mist">SH-001</span>, <span class="font-mono text-mist">SH-002</span>,
          <span class="font-mono text-mist">SH-003</span>).
        </p>
      </div>
    </div>

    <!-- loading auth -->
    <div v-else-if="!authReady" class="py-32 text-center font-mono text-sm text-fog">Checking sign-in…</div>

    <!-- login -->
    <div v-else-if="!user" class="mx-auto max-w-md">
      <p class="kicker text-mint">Staff only</p>
      <h1 class="mt-4 font-display text-4xl tracking-tight text-mist">Application log sign-in</h1>
      <form class="plan mt-8 space-y-4 rounded-3xl bg-slate p-8 ring-1 ring-mist/10" @submit.prevent="login">
        <label class="block">
          <span class="kicker text-[10px] text-fog/70">Email</span>
          <input
            v-model="email"
            type="email"
            required
            autocomplete="email"
            class="mt-2 w-full rounded-xl border-2 border-mist/15 bg-night px-4 py-3 text-sm text-mist focus:border-mint focus:outline-none"
          />
        </label>
        <label class="block">
          <span class="kicker text-[10px] text-fog/70">Password</span>
          <input
            v-model="password"
            type="password"
            required
            autocomplete="current-password"
            class="mt-2 w-full rounded-xl border-2 border-mist/15 bg-night px-4 py-3 text-sm text-mist focus:border-mint focus:outline-none"
          />
        </label>
        <p v-if="loginError" class="text-sm font-bold text-sun">{{ loginError }}</p>
        <button type="submit" class="btn-mint w-full" :disabled="loggingIn">
          {{ loggingIn ? 'Signing in…' : 'Sign in' }}
        </button>
      </form>
    </div>

    <!-- dashboard -->
    <div v-else>
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="kicker text-mint">Application log</p>
          <h1 class="mt-3 font-display text-4xl tracking-tight text-mist">Tenant applications</h1>
          <p class="mt-2 text-sm text-fog">
            Signed in as <span class="font-bold text-mist">{{ user.email }}</span>
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <button v-if="!showForm" type="button" class="btn-mint !py-2.5" @click="openForm">
            <BaseIcon name="file" :size="16" />
            New application
          </button>
          <button type="button" class="btn-ghost !py-2" @click="logout">Sign out</button>
        </div>
      </div>

      <!-- created confirmation -->
      <div
        v-if="lastApplication && !showForm"
        class="mt-8 flex flex-wrap items-center gap-4 rounded-2xl border border-mint/40 bg-slate px-6 py-4"
      >
        <BaseIcon name="check" :size="18" class="text-mint" />
        <p class="font-mono text-sm font-bold text-mint">
          Logged {{ lastApplication.code }} — send it to the applicant.
        </p>
        <a
          v-if="lastApplication.waHref"
          :href="lastApplication.waHref"
          target="_blank"
          rel="noopener"
          class="inline-flex items-center gap-2 rounded-full bg-mint px-5 py-2.5 text-xs font-bold text-night transition hover:bg-sun"
        >
          <BaseIcon name="whatsapp" :size="15" />
          WhatsApp number to applicant
        </a>
        <button
          type="button"
          class="ml-auto grid size-8 place-items-center rounded-full text-fog/60 transition hover:bg-mist/10 hover:text-mist"
          aria-label="Dismiss"
          @click="lastApplication = null"
        >
          <BaseIcon name="x" :size="15" />
        </button>
      </div>

      <!-- new application -->
      <form v-if="showForm" class="plan mt-10 rounded-3xl bg-slate p-7 ring-1 ring-mist/10" @submit.prevent="createApplication">
        <div class="flex items-center justify-between gap-4">
          <h2 class="font-display text-xl text-mist">New application</h2>
          <button
            type="button"
            class="grid size-9 place-items-center rounded-full text-fog/60 transition hover:bg-mist/10 hover:text-mist"
            aria-label="Close form"
            @click="cancelForm"
          >
            <BaseIcon name="x" :size="17" />
          </button>
        </div>
        <div class="mt-5 grid gap-4 sm:grid-cols-2">
          <label class="block">
            <span class="kicker text-[10px] text-fog/70">Applicant first name *</span>
            <input
              ref="applicantInput"
              v-model="form.applicant"
              type="text"
              placeholder="e.g. Ama"
              class="mt-2 w-full rounded-xl border-2 border-mist/15 bg-night px-4 py-3 text-sm text-mist focus:border-mint focus:outline-none"
            />
          </label>
          <label class="block">
            <span class="kicker text-[10px] text-fog/70">House</span>
            <select
              v-model="form.propertyId"
              class="mt-2 w-full rounded-xl border-2 border-mist/15 bg-night px-4 py-3 text-sm text-mist focus:border-mint focus:outline-none"
            >
              <option v-for="p in PROPERTIES" :key="p.id" :value="p.id">{{ p.name }}</option>
            </select>
          </label>
          <label class="block">
            <span class="kicker text-[10px] text-fog/70">Room type</span>
            <select
              v-model="form.roomType"
              class="mt-2 w-full rounded-xl border-2 border-mist/15 bg-night px-4 py-3 text-sm text-mist focus:border-mint focus:outline-none"
            >
              <option v-for="o in formProperty.options" :key="o.type" :value="o.type">
                {{ o.type }} — GHS {{ o.price }}
              </option>
            </select>
          </label>
          <label class="block">
            <span class="kicker text-[10px] text-fog/70">Monthly rent (GHS)</span>
            <input
              v-model="form.rent"
              type="number"
              min="0"
              class="mt-2 w-full rounded-xl border-2 border-mist/15 bg-night px-4 py-3 text-sm text-mist focus:border-mint focus:outline-none"
            />
          </label>
          <label class="block">
            <span class="kicker text-[10px] text-fog/70">Decision by</span>
            <input
              v-model="form.eta"
              type="date"
              class="mt-2 w-full rounded-xl border-2 border-mist/15 bg-night px-4 py-3 text-sm text-mist focus:border-mint focus:outline-none"
            />
          </label>
          <label class="block">
            <span class="kicker text-[10px] text-fog/70">Applicant WhatsApp (optional, kept private)</span>
            <input
              v-model="form.phone"
              type="tel"
              placeholder="053 320 9953"
              class="mt-2 w-full rounded-xl border-2 border-mist/15 bg-night px-4 py-3 text-sm text-mist focus:border-mint focus:outline-none"
            />
          </label>
        </div>
        <div class="mt-6 flex flex-wrap items-center gap-4">
          <button type="submit" class="btn-mint" :disabled="creating">
            <BaseIcon name="file" :size="16" />
            {{ creating ? 'Logging…' : 'Log application' }}
          </button>
          <button type="button" class="btn-ghost" @click="cancelForm">Cancel</button>
          <p v-if="createError" class="text-sm font-bold text-sun">{{ createError }}</p>
        </div>
      </form>

      <!-- application list -->
      <div class="mt-12">
        <div class="flex items-center justify-between gap-4">
          <h2 class="font-display text-xl text-mist">Recent applications</h2>
          <button type="button" class="text-sm font-bold text-mint underline decoration-sun underline-offset-4" @click="loadApplications">
            Refresh
          </button>
        </div>
        <p v-if="loadError" class="mt-4 rounded-xl border border-sun/40 bg-slate p-4 text-sm font-bold text-sun">
          {{ loadError }}
        </p>
        <p v-else-if="loadingApps" class="mt-6 font-mono text-sm text-fog">Loading…</p>
        <p v-else-if="applications.length === 0" class="mt-6 rounded-xl border border-mist/20 bg-slate/60 p-6 text-center text-sm text-fog">
          No applications yet — log the first one above.
        </p>

        <ul v-else class="mt-6 space-y-3">
          <li
            v-for="a in applications"
            :key="a.code"
            class="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border border-mist/15 bg-slate px-5 py-4"
          >
            <span class="font-mono text-sm font-bold tracking-widest text-mist">{{ a.code }}</span>
            <span
              class="rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider"
              :class="{
                'bg-sun text-night': a.status === 'reviewing',
                'bg-mint text-night': a.status === 'approved',
                'bg-mist/15 text-fog': a.status === 'moved-in',
              }"
            >
              {{ STATUS_LABELS[a.status] }}
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-semibold text-mist">{{ a.applicant }} — {{ a.room }}</p>
              <p class="mt-0.5 text-xs text-fog">
                GHS {{ a.rent }}/mo · applied {{ a.applied }}
                <template v-if="a.status === 'reviewing'"> · decision by {{ a.eta }}</template>
                <template v-if="a.status === 'moved-in'"> · moved in {{ a.movedIn }}</template>
              </p>
            </div>
            <div class="flex shrink-0 flex-wrap gap-2">
              <button
                v-if="a.status === 'reviewing'"
                type="button"
                class="rounded-full bg-mint px-4 py-1.5 text-xs font-bold text-night transition hover:bg-sun disabled:opacity-50"
                :disabled="busy === a.code"
                @click="setStatus(a, 'approved')"
              >
                Approve
              </button>
              <template v-if="a.status === 'approved'">
                <button
                  type="button"
                  class="rounded-full bg-mint px-4 py-1.5 text-xs font-bold text-night transition hover:bg-sun disabled:opacity-50"
                  :disabled="busy === a.code"
                  @click="notifyApproved(a)"
                >
                  WhatsApp applicant
                </button>
                <button
                  type="button"
                  class="rounded-full bg-lift px-4 py-1.5 text-xs font-bold text-mist transition hover:bg-night disabled:opacity-50"
                  :disabled="busy === a.code"
                  @click="setStatus(a, 'moved-in')"
                >
                  Moved in
                </button>
              </template>
              <button
                v-if="a.status !== 'reviewing'"
                type="button"
                class="rounded-full border border-mist/25 px-4 py-1.5 text-xs font-bold text-fog transition hover:border-mist hover:text-mist disabled:opacity-50"
                :disabled="busy === a.code"
                @click="setStatus(a, 'reviewing')"
              >
                Reopen
              </button>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>
