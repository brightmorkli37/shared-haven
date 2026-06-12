# Shared Haven Co-Living — Website & Chatbot

The business website with integrated chatbot for **Shared Haven**, a co-living service renting
furnished private rooms monthly to young professionals across Osu, Adabraka, Labone and Spintex
in Accra, Ghana — no 1–2 year rent advance, just first month + a one-month refundable deposit.

**Stack:** Vue 3 · Vite · Vue Router · Tailwind CSS v4 *(sibling project to `refit-and-revive`,
same architecture)*

## Running it

```bash
npm install
npm run dev        # local dev server
npm run build      # production build → dist/
npm run preview    # preview the production build
```

## Pages

| Route           | Page                                                                        |
| --------------- | --------------------------------------------------------------------------- |
| `/`             | Home — hero, move-in math (advance trap vs Shared Haven), houses, promises  |
| `/rooms`        | Rooms & Pricing — all 4 houses with room types, what's included, move-in cost |
| `/how-it-works` | Apply → Get verified → Move in, plus the full 7-step tenant journey          |
| `/landlords`    | Partner offers: master lease (guaranteed rent) & Partner Landlord (10% comm) |
| `/contact`      | Areas, support hours, WhatsApp, viewing booking, Google Maps embed           |

## Chatbot

The widget sits on every page (bottom-right) and handles four functions:

1. **Rooms & prices** — pick a house or type freely ("how much is a room in Osu?")
2. **Application status** — type an application number like `SH-041`; it checks the live log
3. **FAQs** — what's included, payments, deposit, screening, house rules, female-only floors, move-out
4. **WhatsApp escalation** — viewings, complaints and landlord deals hand off with a prefilled message

## Application tracking (Firebase)

Application status is backed by **Cloud Firestore**. Staff manage applications at **`/admin`**
(also linked as "Staff" in the footer): sign in with a Firebase Authentication email/password
account, log applications (numbers are auto-assigned `SH-001`, `SH-002`, …), and move them through
*reviewing → approved → moved-in*. "WhatsApp applicant" opens a prefilled approval message using
the phone number stored privately with the application.

Data layout:

- `applications/{code}` — public-gettable application data (first name, room, rent, status, dates)
- `applicationPrivate/{code}` — applicant phone, staff-only
- `meta/counters` — the application number counter

### Connecting Firebase (not wired up yet)

The project ships in **demo mode** — `src/lib/firebase.js` still has placeholder config, so the
chatbot answers lookups from three built-in sample applications (`SH-001` reviewing, `SH-002`
approved, `SH-003` moved-in) and `/admin` shows setup instructions. To go live:

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com), add a
   **web app**, and paste its config object into `src/lib/firebase.js`.
2. Enable **Firestore Database** and **Authentication → Email/Password**; create the staff account.
3. Paste [`firestore.rules`](firestore.rules) into Firestore → Rules, replace
   `REPLACE_WITH_STAFF_UID` with the staff account's UID, and **Publish**.

The rules allow anyone to *get* a single application by exact code (chatbot lookups) but only
allowlisted staff UIDs to list or write. **To add a staff member:** create their account under
Firebase Authentication, then add their UID to `isStaff()` in the rules and re-publish.

## Before launch — remaining placeholders

- **WhatsApp number** — `src/data/business.js`; currently the same line as Refit & Revive.
- **House photos** — every house uses an illustrated `RoomScene` placeholder until the apartments
  are leased, furnished and photographed.
- **Exact house addresses / map pin** — the map is centred on Osu generally; per-house pins and a
  registered office address come once leases are signed.

## Structure

```
src/
├── assets/main.css        # Tailwind theme + design system (night palette, arches, lights band)
├── data/                  # business info, houses & room prices, FAQ content, application lookup
├── chat/                  # chat open/close store + free-text intent engine
├── lib/firebase.js        # Firebase config (placeholder until the project is created)
├── components/
│   ├── chat/ChatWidget.vue
│   ├── rooms/RoomScene.vue
│   ├── SiteHeader.vue / SiteFooter.vue / WeaveDivider.vue / BaseIcon.vue
├── views/                 # the five pages + /admin
└── router/index.js
```
