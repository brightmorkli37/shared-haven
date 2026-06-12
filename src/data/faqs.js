import { MOVE_IN } from './properties'

// Common questions the chatbot answers instantly — Sections 5.4, 7.3 and 8.1 of the business plan.

export const FAQS = [
  {
    id: 'included',
    chip: "What's included?",
    a: 'Everything you need to just move in: a furnished private room, dedicated fibre WiFi, utilities, bi-weekly cleaning of shared spaces, and backup power. One MoMo payment covers it all — no separate bills.',
    keywords: ['included', 'include', 'wifi', 'internet', 'utilities', 'electricity', 'light', 'water', 'cleaning', 'furnished', 'furniture', 'bills', 'ac'],
  },
  {
    id: 'payment',
    chip: 'How do I pay?',
    a: `Rent is monthly, by Mobile Money (MoMo), with a digital receipt for every payment. Set up auto-pay and you get ${MOVE_IN.autoPayDiscount}% off your rent every month. No hidden fees — ever.`,
    keywords: ['pay', 'payment', 'momo', 'mobile money', 'cash', 'monthly', 'auto-pay', 'autopay', 'discount', 'receipt', 'fees'],
  },
  {
    id: 'deposit',
    chip: 'Move-in cost & deposit',
    a: `You pay your first month plus a refundable deposit of ${MOVE_IN.deposit} — so two months total to move in. The deposit comes back ${MOVE_IN.depositReturn}, minus any documented damage. No advance, no agent fee.`,
    keywords: ['deposit', 'advance', 'upfront', 'move in cost', 'move-in', 'refund', 'how much to move'],
  },
  {
    id: 'screening',
    chip: 'How screening works',
    a: 'Every applicant — every housemate you’ll live with — goes through Ghana Card verification, proof of income or employment, and a short phone interview. Decisions usually take about two working days.',
    keywords: ['screening', 'screen', 'ghana card', 'verify', 'verification', 'verified', 'background', 'check', 'vetted', 'safe', 'security', 'id'],
  },
  {
    id: 'rules',
    chip: 'House rules',
    a: 'Each house has clear written rules on visitors, noise and shared-space cleaning — you sign them with your tenancy agreement, so everyone knows the deal. A community manager handles any housemate disputes quickly and fairly.',
    keywords: ['rules', 'rule', 'visitor', 'visitors', 'guest', 'guests', 'noise', 'smoking', 'party', 'dispute', 'conflict', 'housemate'],
  },
  {
    id: 'female',
    chip: 'Female-only floors',
    a: 'Yes — our Osu and Labone houses have dedicated female-only floors, with the same pricing. Just mention it when you apply and we’ll place you there.',
    keywords: ['female', 'women', 'woman', 'ladies', 'lady', 'girls', 'girl only', 'gender'],
  },
  {
    id: 'moveout',
    chip: 'Moving out',
    a: `Give ${MOVE_IN.notice}, we do a documented inspection together, and your deposit is returned ${MOVE_IN.depositReturn} — minus any damage beyond normal wear. No drama, it’s all in the agreement.`,
    keywords: ['move out', 'moveout', 'moving out', 'leave', 'leaving', 'notice', 'quit', 'terminate', 'end my'],
  },
  {
    id: 'location',
    chip: 'Where are the houses?',
    a: 'We run houses in Osu, Adabraka, Labone and Spintex — all picked for short commutes to where young professionals actually work. The Rooms page has every house and price.',
    link: { label: 'See all houses & prices', to: '/rooms' },
    keywords: ['where', 'location', 'located', 'address', 'area', 'areas', 'neighborhood', 'neighbourhood', 'map', 'find you'],
  },
]
