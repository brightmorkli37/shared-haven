import { PROPERTIES } from '../data/properties'
import { FAQS } from '../data/faqs'

// Rule-based intent detection for free-typed messages.
// Application numbers win first, then landlords, houses, FAQs, then softer intents.

const APP_RE = /\b(?:sh)[\s-]?0*(\d{1,4})\b/i
const LANDLORD_RE = /\b(landlord|landlords|property owner|own (a|an|my) (house|apartment|flat|property)|my (apartment|property|flat) is|master lease|commission|list my)\b/i
const VIEWING_RE = /\b(viewing|view the|visit|tour|inspect|see the (room|house)|come and see)\b/i
const HUMAN_RE = /\b(human|someone|team|agent|person|complain|complaint|speak|talk|call|whatsapp)\b/i
const PRICE_RE = /\b(price|prices|cost|how much|rent|charge|fee|room|rooms|estimate|quote)\b/i
const GREET_RE = /^(hi|hello|hey|yo|good\s?(morning|afternoon|evening)|akwaaba|ete sen|maakye)\b/i
const THANKS_RE = /\b(thank|thanks|medaase|awesome|great|ok(ay)?|cool)\b/i

export function extractApplicationCode(text) {
  const m = text.match(APP_RE)
  if (!m) return null
  return `SH-${m[1].padStart(3, '0')}`
}

function scoreKeywords(text, keywords) {
  let score = 0
  for (const kw of keywords) {
    if (text.includes(kw)) score += kw.length
  }
  return score
}

export function matchProperty(text) {
  const t = text.toLowerCase()
  let best = null
  let bestScore = 0
  for (const p of PROPERTIES) {
    const score = scoreKeywords(t, p.keywords)
    if (score > bestScore) {
      best = p
      bestScore = score
    }
  }
  return best
}

export function matchFaq(text) {
  const t = text.toLowerCase()
  let best = null
  let bestScore = 0
  for (const f of FAQS) {
    const score = scoreKeywords(t, f.keywords)
    if (score > bestScore) {
      best = f
      bestScore = score
    }
  }
  return best
}

export function detectIntent(text) {
  const code = extractApplicationCode(text)
  if (code) return { type: 'application', code }

  if (LANDLORD_RE.test(text)) return { type: 'landlord' }

  const property = matchProperty(text)
  if (property) return { type: 'property', property }

  const faq = matchFaq(text)
  if (faq) return { type: 'faq', faq }

  if (VIEWING_RE.test(text)) return { type: 'viewing' }
  if (HUMAN_RE.test(text)) return { type: 'human' }
  if (PRICE_RE.test(text)) return { type: 'price-menu' }
  if (GREET_RE.test(text)) return { type: 'greeting' }
  if (THANKS_RE.test(text)) return { type: 'thanks' }

  return { type: 'unknown' }
}
