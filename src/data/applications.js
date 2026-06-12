// Live application lookup against the Shared Haven Firestore application log.
// Applications are created and updated by staff through the /admin page.
// Firebase is imported dynamically so visitors only download it
// if they actually check an application.
//
// Until Firebase is configured (see src/lib/firebase.js) lookups fall back to
// the demo applications below, so the chatbot flow can be tried end-to-end.

const DEMO_APPLICATIONS = {
  'SH-001': {
    applicant: 'Ama',
    room: 'Standard room · Shared Haven Adabraka',
    rent: 1400,
    status: 'reviewing',
    applied: '9 June',
    eta: 'Thursday, 11 June',
  },
  'SH-002': {
    applicant: 'Kwame',
    room: 'Ensuite room · Shared Haven Osu',
    rent: 2600,
    status: 'approved',
    applied: '5 June',
  },
  'SH-003': {
    applicant: 'Efua',
    room: 'Large room · Shared Haven Labone',
    rent: 2500,
    status: 'moved-in',
    applied: '12 May',
    movedIn: '1 June',
  },
}

export async function lookupApplication(code) {
  const { db, isConfigured } = await import('../lib/firebase')
  if (!isConfigured) {
    const demo = DEMO_APPLICATIONS[code]
    return demo ? { code, ...demo } : null
  }
  const { doc, getDoc } = await import('firebase/firestore')
  const snap = await getDoc(doc(db, 'applications', code))
  return snap.exists() ? { code, ...snap.data() } : null
}
