# 9TO9 Shawarma

*Fresh. Flavorful. Always Yours.*

A delivery app for **9TO9 Shawarma** ([@9to9sharwama](https://www.instagram.com/9to9sharwama/)) — a shawarma & platter shop in Zambia with its own express delivery branch. Customers browse and order; the kitchen manages orders from a dashboard and assigns one of the shop's own riders for delivery.

Built with React Native (Expo) so a single codebase ships to **Android and iOS**.

Shop line (from the IG flyer): **+260 978 884 148** — wired into the app's "Call the shop" button.

---

## What's in the box

### Customer
- Browse menu by category (Shawarma · Platters · Combos · Sides · Drinks)
- Search, item detail, quantity stepper
- Persistent cart (AsyncStorage)
- Checkout with **Airtel Money**, **MTN MoMo**, or **Cash on delivery**
- Live order tracking with a step-by-step timeline (placed → kitchen → ready → out for delivery → delivered)
- Rider card with one-tap call once the kitchen assigns a rider
- "Call the shop" button (+260 978 884 148) on the tracking screen
- Order history, tap any past order to re-track it
- **Loyalty points** — 1 point per K10 spent, shown in the home hero

### Seller / Kitchen
- Live order queue grouped by stage (New · In kitchen · Ready · Out for delivery)
- Stat strip — live orders, today's count, today's revenue, average prep time
- Order detail with one-tap progression: Accept → Cook → Ready → **Assign rider** → Delivered
- Rider assignment form (name + phone) when an order is ready — the customer immediately sees who's coming
- One-tap call the customer or the rider (`tel:` links)
- Reject with confirmation
- **Menu manager** — toggle any item in/out of stock; customers see the change immediately
- Notification badge for new orders

### Delivery
9TO9 runs its **own express delivery branch**, so dispatch is in-house: when an order is marked ready, the kitchen types the rider's name and phone and sends it out. The rider's details appear on the customer's tracking screen with a call button.

### Other things worth knowing
- Single source of truth for orders — when a customer places one, the seller sees it instantly (shared AsyncStorage via Zustand `persist`)
- Orange (`#FF6B1A`) and white theme, with hand-drawn SVG icons (food categories, bike rider, chef, fire, sparkle, etc.) — no stock Material icons
- Shawarma + platter photography pulled from Unsplash (`images.unsplash.com`)
- Currency: ZMW with `K` prefix
- Short human-readable order codes (e.g. `99-XK4PM`) so customers can quote them on the phone

---

## Suggested next features (not built yet)

- **Push notifications** for new orders (Expo Notifications) — so the kitchen never misses one
- **Mobile money STK push** — Airtel Money & MTN MoMo direct collection APIs (you'll need a merchant code)
- **Live rider GPS** — give riders a tiny rider app or share location via WhatsApp link
- **Scheduled orders** — pick a delivery time later today
- **Multi-branch support** — the IG post mentions a dedicated delivery branch; model branches per order
- **Reviews & ratings** after delivery
- **Daily specials / promo codes**
- **Receipt SMS** via Africa's Talking or Twilio
- A real **backend** (Supabase/Firebase) so customer and kitchen devices sync over the internet — right now state is shared on one device for demo purposes

---

## Setup

```bash
cd nine-to-nine
npm install
npm start            # scan the QR with Expo Go on your phone
# or
npm run android      # connected Android device / emulator
npm run web          # quick browser preview
```

No environment variables needed. Shop details (name, phone, hours, tagline) live in [src/data/shop.ts](src/data/shop.ts).

---

## File map

```
src/
  theme/theme.ts            Colours, spacing, typography
  data/menu.ts              Menu items + Unsplash image URLs
  data/shop.ts              Shop name, phone, hours, tagline
  components/Icon.tsx       Custom SVG icons
  components/{Button,Pill,Header,MenuCard,QtyStepper,Empty,Section}.tsx
  store/cart.ts             Zustand cart (persisted)
  store/orders.ts           Zustand orders (persisted)
  store/session.ts          Role + customer profile + stock state
  screens/RoleSelect.tsx
  screens/customer/         Menu, ItemDetail, Cart, Checkout, Tracking, Orders
  screens/seller/           Dashboard, OrderDetail, MenuManager
App.tsx                     Root + simple stack navigation
```
