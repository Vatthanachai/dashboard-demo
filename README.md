# OTA Customer Tracking Dashboard

A demo dashboard for monitoring OTA (Online Travel Agency) booking performance. Built with **Nuxt 4**, **Bun**, **TypeScript**, and **Tailwind CSS**.

> **Demo only** — uses 200 mock booking records. No real database, API, or authentication required.

---

## Features

| Feature | Details |
|---|---|
| **Dashboard** | 5 KPI cards with trend indicators, Revenue Trend line chart, Booking Status doughnut, OTA stacked bar chart |
| **OTA Performance** | Channel rankings table, Revenue by OTA, Conversion rate by OTA |
| **Booking List** | Search, filter by OTA/status, sort by column, pagination |
| **Date Range Picker** | Filter all dashboard data by preset (quarterly, half-year, yearly) or custom range — with previous-period trend comparison |
| **Dark / Light Theme** | Toggle with localStorage persistence; light theme uses red accent tones |
| **Collapsible Sidebar** | Animates between expanded and icon-only; state saved to localStorage |
| **Breadcrumb Navigation** | Auto-built from the current route in the top navbar |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Nuxt 4 |
| Runtime / Package Manager | Bun |
| Language | TypeScript |
| Styling | Tailwind CSS v3 (`@nuxtjs/tailwindcss`) |
| Charts | Chart.js + vue-chartjs v5 |

---

## Quick Start

**Prerequisites:** [Bun](https://bun.sh) ≥ 1.1 (Node.js not required)

```bash
# Install dependencies
bun install

# Start dev server → http://localhost:3000
bun run dev

# Build for production
bun run build

# Preview production build
bun run preview
```

---

## Project Structure

```
ota-dashboard/
├── app/                          ← Nuxt 4 srcDir
│   ├── components/
│   │   ├── charts/
│   │   │   ├── RevenueChart.client.vue       # Line chart — monthly revenue
│   │   │   ├── StatusPieChart.client.vue     # Doughnut — booking status
│   │   │   ├── OtaBarChart.client.vue        # Stacked bar — bookings per OTA
│   │   │   └── HorizontalBarChart.client.vue # Horizontal bar — OTA performance
│   │   ├── shared/
│   │   │   ├── DateRangePicker.vue           # Dropdown date filter
│   │   │   ├── DataTable.vue
│   │   │   └── SearchFilter.vue
│   │   └── widgets/
│   │       └── StatCard.vue                  # KPI card with trend arrow
│   ├── composables/
│   │   ├── useDateFilter.ts     # Global date range state + filtered bookings
│   │   ├── useOtaStats.ts       # Aggregated stats (reactive to date filter)
│   │   ├── useBookings.ts       # Booking list search / sort / pagination
│   │   └── useTheme.ts          # Dark/light theme toggle
│   ├── data/
│   │   └── mockBookings.ts      # 200 deterministic mock records (seeded LCG RNG)
│   ├── layouts/
│   │   └── default.vue          # Sidebar + topbar layout
│   ├── pages/
│   │   ├── index.vue            # Dashboard
│   │   ├── ota-performance.vue  # OTA Performance
│   │   └── bookings.vue         # Booking List
│   ├── plugins/
│   │   └── chartjs.client.ts    # Chart.js component registration (browser-only)
│   ├── types/
│   │   └── booking.ts           # TypeScript interfaces
│   └── utils/
│       └── formatters.ts        # Currency, date, percent formatters (auto-imported)
├── nuxt.config.ts
├── tailwind.config.ts
└── package.json
```

---

## Pages

| URL | Page | Description |
|---|---|---|
| `/` | Dashboard | KPI overview with date-filtered charts |
| `/ota-performance` | OTA Performance | Channel rankings and analysis |
| `/bookings` | Booking List | Searchable, filterable booking table |

---

## Mock Data

200 booking records spanning **January 2024 – June 2025**, generated with a seeded LCG so the dataset is identical on every run.

**OTA Channels:** Booking.com · Expedia · Agoda · Airbnb · Hotels.com · Trip.com · Traveloka

**Status distribution:** ~45% confirmed · ~20% pending · ~15% cancelled · ~12% checked-in · ~8% checked-out

---

## Key Concepts for Beginners

### Why `.client.vue` on chart files?
Chart.js needs the browser's `<canvas>` API, which doesn't exist during SSR. Naming a component `Foo.client.vue` tells Nuxt to skip server rendering for that component entirely.

### Why are composables used instead of putting logic in pages?
Each page's state and business logic lives in a dedicated composable (`useBookings`, `useOtaStats`). Pages just call the composable and display the result — keeping files short and logic reusable.

### How does the date filter work?
`useDateFilter` stores the selected range in `useState` (Nuxt's SSR-safe shared state). `useOtaStats` calls `useDateFilter` and wraps all its data in `computed` refs that depend on `filteredBookings`. When the date changes, every chart and KPI card updates automatically — no event bus or prop-drilling needed.

### Why is the theme toggle FOUC-free?
An inline `<script>` in `<head>` reads `localStorage` and applies the `dark` CSS class before Vue hydrates. Without this, the page briefly flashes the wrong theme on load.

---

## Customisation

**Add a new OTA channel** — update `OTA_CHANNELS` in `app/data/mockBookings.ts` and the `OtaChannel` union type in `app/types/booking.ts`.

**Add a new page** — create `app/pages/my-page.vue` and add a nav entry to the `navLinks` array in `app/layouts/default.vue`.

**Change the accent colour** — update the `primary` tokens in `tailwind.config.ts`. Each `StatCard` accepts a `color` prop: `sky | emerald | amber | rose | violet`.

---

## License

MIT — free to use for demos, workshops, and learning.
