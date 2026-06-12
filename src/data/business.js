// Single source of truth for business details.
// TODO: confirm the WhatsApp line and add a registered office address once secured.

export const BUSINESS = {
  name: 'Shared Haven Co-Living',
  shortName: 'Shared Haven',
  tagline: 'One month’s rent. Not two years.',
  area: 'Osu · Adabraka · Labone · Spintex, Accra',
  address: 'Houses across Osu, Adabraka, Labone & Spintex — Accra, Ghana',
  whatsappDisplay: '+233 53 320 9953',
  whatsappNumber: '233533209953',
  payments: 'Mobile Money (MoMo) — 2% off when you set up auto-pay',
  hours: [
    { days: 'Monday – Friday', time: '9:00 am – 6:00 pm' },
    { days: 'Saturday', time: '10:00 am – 4:00 pm · viewings' },
    { days: 'Sunday', time: 'Closed — chatbot only' },
  ],
  mapEmbed: 'https://www.google.com/maps?q=Osu,+Accra,+Ghana&z=14&output=embed',
  mapLink: 'https://www.google.com/maps/search/?api=1&query=Osu,+Accra,+Ghana',
}

export function waLink(message) {
  return `https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent(message)}`
}
