// House catalogue and room pricing — Sections 6.3, 7 and 8.1 of the business plan.
// Every room is all-inclusive: rent covers WiFi, utilities, bi-weekly cleaning and
// backup power. Move-in cost = first month + a one-month refundable deposit.

export const PROPERTIES = [
  {
    id: 'osu',
    name: 'Shared Haven Osu',
    area: 'Osu',
    icon: 'building',
    rooms: 6,
    from: 2000,
    femaleFloor: true,
    vibe: 'Five minutes from Oxford Street — for people who want the city at their doorstep.',
    options: [
      { type: 'Standard room', price: 2000 },
      { type: 'Large room · AC', price: 2300 },
      { type: 'Ensuite room · AC', price: 2600 },
    ],
    keywords: ['osu', 'oxford street', 'ridge', 'central accra'],
    // Real photos — first one is the card cover. Add more per house as they're shot.
    photos: ['/photos/apartment1.png'],
  },
  {
    id: 'adabraka',
    name: 'Shared Haven Adabraka',
    area: 'Adabraka',
    icon: 'house',
    rooms: 7,
    from: 1400,
    femaleFloor: false,
    vibe: 'Our most affordable house — central, lively, and close to everything downtown.',
    options: [
      { type: 'Standard room', price: 1400 },
      { type: 'Large room · AC', price: 1650 },
      { type: 'Ensuite room · AC', price: 1900 },
    ],
    keywords: ['adabraka', 'cheap', 'cheapest', 'affordable', 'budget', 'downtown', 'circle'],
    photos: ['/photos/apartment2.png'],
  },
  {
    id: 'labone',
    name: 'Shared Haven Labone',
    area: 'Labone',
    icon: 'sun',
    rooms: 5,
    from: 2200,
    femaleFloor: true,
    vibe: 'Quiet, leafy streets near the cafés and embassies — our most premium address.',
    options: [
      { type: 'Standard room', price: 2200 },
      { type: 'Large room · AC', price: 2500 },
      { type: 'Ensuite room · AC', price: 2800 },
    ],
    keywords: ['labone', 'cantonments', 'premium', 'quiet', 'embassy'],
    photos: ['/photos/apartment1.png'],
  },
  {
    id: 'spintex',
    name: 'Shared Haven Spintex',
    area: 'Spintex',
    icon: 'door',
    rooms: 7,
    from: 1500,
    femaleFloor: false,
    vibe: 'Made for the Spintex–Airport corridor commute, with easy road links east and west.',
    options: [
      { type: 'Standard room', price: 1500 },
      { type: 'Large room · AC', price: 1750 },
      { type: 'Ensuite room · AC', price: 2000 },
    ],
    keywords: ['spintex', 'airport', 'tema', 'baatsona', 'sakumono', 'east legon'],
    photos: ['/photos/apartment2.png'],
  },
]

// What every single room includes — one MoMo payment covers all of it.
export const INCLUDED = [
  {
    icon: 'sofa',
    label: 'Fully furnished',
    note: 'Bed, mattress, wardrobe, desk and chair in your room; kitchen, sofas and TV in the shared areas.',
  },
  {
    icon: 'wifi',
    label: 'Dedicated fibre WiFi',
    note: 'A proper fibre line per house — not a shared residential connection that crawls at 8pm.',
  },
  {
    icon: 'bolt',
    label: 'Backup power',
    note: 'Inverter backup in every house, so lights-out never means work-stops.',
  },
  {
    icon: 'sparkle',
    label: 'Bi-weekly cleaning',
    note: 'Professional cleaning of all shared spaces, every two weeks, included in your rent.',
  },
  {
    icon: 'shield',
    label: 'Verified housemates',
    note: 'Every tenant passes Ghana Card verification, employment checks and a phone interview.',
  },
  {
    icon: 'users',
    label: 'A real community',
    note: 'A WhatsApp group per house, a community manager, and monthly events worth showing up for.',
  },
]

export const MOVE_IN = {
  deposit: 'one month’s rent',
  notice: '30 days’ written notice',
  depositReturn: 'within 14 days of move-out',
  autoPayDiscount: 2,
  blurb:
    'Moving in costs your first month plus a one-month refundable deposit — that’s it. ' +
    'No agent fees, no “goodwill”, no two-year advance.',
}

export const LANDLORD = {
  commission: 10,
  blurb:
    'Property owners: we lease your vacant apartment on a multi-year master lease with guaranteed monthly rent — ' +
    'or manage your already-furnished space for a 10% commission on rent collected.',
}

export function getProperty(id) {
  return PROPERTIES.find((p) => p.id === id)
}
