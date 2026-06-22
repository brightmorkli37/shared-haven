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
    user.value = { email: 'demo-staff@sharedhaven.com', uid: 'demo' }
    authReady.value = true
    loadApplications()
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
  if (!isConfigured) {
    user.value = null
    return
  }
  const { signOut } = await import('firebase/auth')
  await signOut(auth)
}

/* ---------------------------- application log ---------------------------- */

const applications = ref([])
const loadError = ref('')
const loadingApps = ref(false)
const busy = ref('') // code currently being updated

// Search & Filter state
const searchQuery = ref('')
const filterStatus = ref('all')

// Stats computed properties
const totalCount = computed(() => applications.value.length)
const reviewingCount = computed(() => applications.value.filter((a) => a.status === 'reviewing').length)
const approvedCount = computed(() => applications.value.filter((a) => a.status === 'approved').length)
const movedInCount = computed(() => applications.value.filter((a) => a.status === 'moved-in').length)

// Filtered applications
const filteredApplications = computed(() => {
  return applications.value.filter((a) => {
    const matchesSearch =
      searchQuery.value.trim() === '' ||
      a.applicant.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      a.code.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      a.room.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchesStatus = filterStatus.value === 'all' || a.status === filterStatus.value
    return matchesSearch && matchesStatus
  })
})

function saveDemoApps() {
  localStorage.setItem('sh_demo_applications', JSON.stringify(applications.value))
}

async function loadApplications() {
  loadingApps.value = true
  loadError.value = ''
  if (!isConfigured) {
    const local = localStorage.getItem('sh_demo_applications')
    if (local) {
      applications.value = JSON.parse(local)
    } else {
      applications.value = [
        { code: 'SH-001', applicant: 'Ama', room: 'Standard room · Shared Haven Adabraka', rent: 1400, status: 'reviewing', applied: '9 June', eta: 'Thursday, 11 June', createdAt: new Date('2026-06-09T10:00:00Z').getTime() },
        { code: 'SH-002', applicant: 'Kwame', room: 'Ensuite room · Shared Haven Osu', rent: 2600, status: 'approved', applied: '5 June', createdAt: new Date('2026-06-05T10:00:00Z').getTime() },
        { code: 'SH-003', applicant: 'Efua', room: 'Large room · Shared Haven Labone', rent: 2500, status: 'moved-in', applied: '12 May', movedIn: '1 June', createdAt: new Date('2026-05-12T10:00:00Z').getTime() }
      ]
      saveDemoApps()
    }
    loadingApps.value = false
    return
  }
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

    if (!isConfigured) {
      const next = applications.value.length + 1
      const code = `SH-${String(next).padStart(3, '0')}`
      const newApp = {
        code,
        applicant: f.applicant.trim(),
        room: roomLabel,
        rent: Number(f.rent) || 0,
        status: 'reviewing',
        applied: fmtDay(new Date()),
        eta: fmtEta(new Date(f.eta)),
        createdAt: Date.now()
      }
      applications.value.unshift(newApp)
      saveDemoApps()

      const privateData = JSON.parse(localStorage.getItem('sh_demo_applications_private') || '{}')
      if (f.phone.trim()) {
        privateData[code] = { phone: normalizePhone(f.phone) }
        localStorage.setItem('sh_demo_applications_private', JSON.stringify(privateData))
      }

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
      creating.value = false
      return
    }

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
        tx.set(doc(db, 'applicationPrivate', newCode), { phone: normalizePhone(f.phone) })
      }
      return newCode
    })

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
    
    if (!isConfigured) {
      Object.assign(application, patch)
      saveDemoApps()
      return
    }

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
    let phone = null
    if (!isConfigured) {
      const privateData = JSON.parse(localStorage.getItem('sh_demo_applications_private') || '{}')
      phone = privateData[application.code]?.phone || null
    } else {
      const { doc, getDoc } = await import('firebase/firestore')
      const snap = await getDoc(doc(db, 'applicationPrivate', application.code))
      phone = snap.exists() ? snap.data().phone : null
    }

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
const showSetupGuide = ref(false)
</script>

<template>
  <div class="mx-auto max-w-5xl px-5 pb-8 pt-16 relative z-10">
    <!-- loading auth -->
    <div v-if="!authReady" class="py-32 text-center font-mono text-sm text-fog">Checking sign-in…</div>

    <!-- login -->
    <div v-else-if="!user" class="mx-auto max-w-md">
      <p class="kicker text-mint">Staff only</p>
      <h1 class="mt-4 font-display text-4xl tracking-tight text-mist">Application log sign-in</h1>
      <form class="plan mt-8 space-y-4 rounded-3xl bg-slate/30 border border-mist/10 p-8 glass" @submit.prevent="login">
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
        <button type="submit" class="btn-mint w-full cursor-pointer" :disabled="loggingIn">
          {{ loggingIn ? 'Signing in…' : 'Sign in' }}
        </button>
      </form>
    </div>

    <!-- dashboard -->
    <div v-else>
      <!-- Demo Mode alert banner -->
      <div v-if="!isConfigured" class="mb-8 p-6 rounded-3xl border border-sun/20 bg-slate/40 glass text-sm leading-relaxed text-fog">
        <div class="flex items-center justify-between gap-4 flex-wrap">
          <div class="flex items-center gap-3">
            <span class="grid size-9 place-items-center bg-sun/10 text-sun rounded-full">🛠️</span>
            <div>
              <p class="font-bold text-mist">Demo Mode Active</p>
              <p class="text-xs text-fog">Applications are currently saved to your browser storage locally. Database will clear if you reset.</p>
            </div>
          </div>
          <button 
            type="button" 
            class="px-4 py-1.5 rounded-full text-xs font-bold bg-sun/10 text-sun border border-sun/20 hover:bg-sun hover:text-night transition cursor-pointer"
            @click="showSetupGuide = !showSetupGuide"
          >
            {{ showSetupGuide ? 'Hide Setup Steps' : 'View Setup Steps' }}
          </button>
        </div>

        <Transition name="menu">
          <div v-if="showSetupGuide" class="mt-5 border-t border-mist/10 pt-5 text-xs text-fog space-y-3 leading-relaxed">
            <p>
              To connect a live Cloud Firestore database:
            </p>
            <ol class="list-decimal pl-5 space-y-2">
              <li>Create a Firebase project at <a href="https://console.firebase.google.com" target="_blank" class="text-mint underline">console.firebase.google.com</a> and add a <strong>Web App</strong>.</li>
              <li>Copy the config object into <code class="text-sun font-mono bg-night/50 px-1 rounded">src/lib/firebase.js</code>.</li>
              <li>Enable <strong>Firestore Database</strong> and <strong>Authentication (Email/Password)</strong>; add a staff account.</li>
              <li>Paste the rules from <code class="text-sun font-mono bg-night/50 px-1 rounded">firestore.rules</code> into Firestore Rules, pasting your staff account's UID, and publish.</li>
            </ol>
            <p class="pt-2 text-fog/60">Instructions are also detailed in the project's README.md.</p>
          </div>
        </Transition>
      </div>

      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="kicker text-mint">Application log</p>
          <h1 class="mt-3 font-display text-4xl tracking-tight text-mist">Tenant applications</h1>
          <p class="mt-2 text-sm text-fog">
            Signed in as <span class="font-bold text-mist">{{ user.email }}</span>
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <button v-if="!showForm" type="button" class="btn-mint !py-2.5 cursor-pointer" @click="openForm">
            <BaseIcon name="file" :size="16" />
            New application
          </button>
          <button type="button" class="btn-ghost !py-2 cursor-pointer" @click="logout">Sign out</button>
        </div>
      </div>

      <!-- Stats Widget -->
      <div class="grid grid-cols-2 gap-4 lg:grid-cols-4 mt-8">
        <div class="rounded-2xl border border-mist/10 bg-slate/30 p-5 glass">
          <span class="kicker text-[10px] text-fog/60">Total Logs</span>
          <p class="font-mono text-2xl font-bold mt-1 text-mist">{{ totalCount }}</p>
        </div>
        <div class="rounded-2xl border border-mist/10 bg-slate/30 p-5 glass">
          <span class="kicker text-[10px] text-sun/85">Under Review</span>
          <p class="font-mono text-2xl font-bold mt-1 text-sun">{{ reviewingCount }}</p>
        </div>
        <div class="rounded-2xl border border-mist/10 bg-slate/30 p-5 glass">
          <span class="kicker text-[10px] text-mint/85">Approved</span>
          <p class="font-mono text-2xl font-bold mt-1 text-mint">{{ approvedCount }}</p>
        </div>
        <div class="rounded-2xl border border-mist/10 bg-slate/30 p-5 glass">
          <span class="kicker text-[10px] text-fog/50">Moved In</span>
          <p class="font-mono text-2xl font-bold mt-1 text-fog/70">{{ movedInCount }}</p>
        </div>
      </div>

      <!-- Search & Filters -->
      <div class="mt-8 flex flex-wrap gap-4 items-center justify-between">
        <div class="flex-1 min-w-[240px] relative">
          <input 
            v-model="searchQuery" 
            type="text" 
            placeholder="Search by name, code, or room..."
            class="w-full rounded-full border border-mist/15 bg-night px-5 py-2.5 text-sm text-mist focus:border-mint focus:outline-none"
          />
        </div>
        <div class="flex gap-2">
          <button 
            v-for="status in ['all', 'reviewing', 'approved', 'moved-in']" 
            :key="status"
            type="button"
            class="px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer"
            :class="filterStatus === status ? 'bg-mint text-night shadow-glow' : 'bg-slate border border-mist/10 text-fog hover:text-mist'"
            @click="filterStatus = status"
          >
            {{ status === 'all' ? 'All' : STATUS_LABELS[status] || status }}
          </button>
        </div>
      </div>

      <!-- created confirmation -->
      <div
        v-if="lastApplication && !showForm"
        class="mt-8 flex flex-wrap items-center gap-4 rounded-3xl border border-mint/40 bg-slate px-6 py-4 animate-rise"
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
          class="inline-flex items-center gap-2 rounded-full bg-mint px-5 py-2.5 text-xs font-bold text-night transition hover:bg-sun cursor-pointer"
        >
          <BaseIcon name="whatsapp" :size="15" />
          WhatsApp number to applicant
        </a>
        <button
          type="button"
          class="ml-auto grid size-8 place-items-center rounded-full text-fog/60 transition hover:bg-mist/10 hover:text-mist cursor-pointer"
          aria-label="Dismiss"
          @click="lastApplication = null"
        >
          <BaseIcon name="x" :size="15" />
        </button>
      </div>

      <!-- new application -->
      <form v-if="showForm" class="plan mt-10 rounded-3xl bg-slate/30 border border-mist/10 p-7 glass" @submit.prevent="createApplication">
        <div class="flex items-center justify-between gap-4">
          <h2 class="font-display text-xl text-mist">New application</h2>
          <button
            type="button"
            class="grid size-9 place-items-center rounded-full text-fog/60 transition hover:bg-mist/10 hover:text-mist cursor-pointer"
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
              placeholder="054 677 2297"
              class="mt-2 w-full rounded-xl border-2 border-mist/15 bg-night px-4 py-3 text-sm text-mist focus:border-mint focus:outline-none"
            />
          </label>
        </div>
        <div class="mt-6 flex flex-wrap items-center gap-4">
          <button type="submit" class="btn-mint cursor-pointer" :disabled="creating">
            <BaseIcon name="file" :size="16" />
            {{ creating ? 'Logging…' : 'Log application' }}
          </button>
          <button type="button" class="btn-ghost cursor-pointer" @click="cancelForm">Cancel</button>
          <p v-if="createError" class="text-sm font-bold text-sun">{{ createError }}</p>
        </div>
      </form>

      <!-- application list -->
      <div class="mt-12">
        <div class="flex items-center justify-between gap-4">
          <h2 class="font-display text-xl text-mist">Recent applications</h2>
          <button type="button" class="text-sm font-bold text-mint underline decoration-sun underline-offset-4 cursor-pointer" @click="loadApplications">
            Refresh
          </button>
        </div>
        <p v-if="loadError" class="mt-4 rounded-xl border border-sun/40 bg-slate p-4 text-sm font-bold text-sun">
          {{ loadError }}
        </p>
        <p v-else-if="loadingApps" class="mt-6 font-mono text-sm text-fog">Loading…</p>
        <p v-else-if="filteredApplications.length === 0" class="mt-6 rounded-3xl border border-mist/10 bg-slate/30 p-8 text-center text-sm text-fog glass animate-rise">
          No matching applications found.
        </p>

        <ul v-else class="mt-6 space-y-3">
          <li
            v-for="a in filteredApplications"
            :key="a.code"
            class="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-3xl border border-mist/10 bg-slate/30 px-5 py-4 glass hover-glow transition-all duration-300"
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
                GHS {{ a.rent.toLocaleString() }}/mo · applied {{ a.applied }}
                <template v-if="a.status === 'reviewing'"> · decision by {{ a.eta }}</template>
                <template v-if="a.status === 'moved-in'"> · moved in {{ a.movedIn }}</template>
              </p>
            </div>
            <div class="flex shrink-0 flex-wrap gap-2">
              <button
                v-if="a.status === 'reviewing'"
                type="button"
                class="rounded-full bg-mint px-4 py-1.5 text-xs font-bold text-night transition hover:bg-sun disabled:opacity-50 cursor-pointer"
                :disabled="busy === a.code"
                @click="setStatus(a, 'approved')"
              >
                Approve
              </button>
              <template v-if="a.status === 'approved'">
                <button
                  type="button"
                  class="rounded-full bg-mint px-4 py-1.5 text-xs font-bold text-night transition hover:bg-sun disabled:opacity-50 cursor-pointer"
                  :disabled="busy === a.code"
                  @click="notifyApproved(a)"
                >
                  WhatsApp applicant
                </button>
                <button
                  type="button"
                  class="rounded-full bg-lift px-4 py-1.5 text-xs font-bold text-mist transition hover:bg-night disabled:opacity-50 cursor-pointer"
                  :disabled="busy === a.code"
                  @click="setStatus(a, 'moved-in')"
                >
                  Moved in
                </button>
              </template>
              <button
                v-if="a.status !== 'reviewing'"
                type="button"
                class="rounded-full border border-mist/25 px-4 py-1.5 text-xs font-bold text-fog transition hover:border-mist hover:text-mist disabled:opacity-50 cursor-pointer"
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
