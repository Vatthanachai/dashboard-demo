// data/mockBookings.ts
// 200 deterministic mock booking records for demo purposes.
// Uses a seeded random number generator so data is ALWAYS the same on every run.
// No real database or external API is needed.

import type { Booking, BookingStatus, PaymentStatus, OtaChannel, RoomType } from '../types/booking'

// ─── Seeded Random Number Generator ─────────────────────────────────────────
// Linear Congruential Generator (LCG) — produces consistent values per seed.
// This guarantees the same 200 records every time the app runs (SSR-safe).
function createRng(seed: number) {
  let s = seed >>> 0
  return function rand(): number {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0
    return s / 0x100000000
  }
}

// ─── Reference Data ──────────────────────────────────────────────────────────
const OTA_CHANNELS: OtaChannel[] = [
  'Booking.com', 'Expedia', 'Agoda', 'Airbnb', 'Hotels.com', 'Trip.com', 'Traveloka',
]

const ROOM_TYPES: RoomType[] = [
  'Standard', 'Superior', 'Deluxe', 'Suite', 'Family Room', 'Pool Villa',
]

const COUNTRIES = [
  'Thailand', 'Japan', 'China', 'United States', 'United Kingdom',
  'Germany', 'Australia', 'Singapore', 'South Korea', 'France',
  'India', 'United Arab Emirates', 'Canada', 'Italy', 'Sweden',
  'Netherlands', 'Switzerland', 'Russia', 'Brazil', 'Hong Kong',
]

const FIRST_NAMES = [
  'James', 'Emma', 'Oliver', 'Sophia', 'William', 'Ava', 'Benjamin', 'Isabella',
  'Lucas', 'Mia', 'Mason', 'Charlotte', 'Ethan', 'Amelia', 'Alexander', 'Harper',
  'Henry', 'Evelyn', 'Michael', 'Emily', 'Sebastian', 'Elizabeth', 'Aiden', 'Sofia',
  'Matthew', 'Avery', 'Samuel', 'Ella', 'David', 'Scarlett', 'Joseph', 'Grace',
  'Hiroshi', 'Yuki', 'Chen', 'Wei', 'Min', 'Kai', 'Priya', 'Arjun',
  'Mohammed', 'Sara', 'Lena', 'Björn', 'Mei', 'Jun', 'Nour', 'Rania',
]

const LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Wilson', 'Anderson', 'Thomas',
  'Taylor', 'Moore', 'Jackson', 'Martin', 'White', 'Tanaka', 'Sato', 'Suzuki',
  'Kim', 'Wang', 'Zhang', 'Liu', 'Chen', 'Yang', 'Nguyen', 'Patel',
  'Ali', 'Hassan', 'Mueller', 'Schmidt', 'Dupont', 'Rossi', 'Johansson',
]

// Price range (THB per night) for each room type
const ROOM_PRICES: Record<RoomType, [number, number]> = {
  'Standard':    [1200,  2500],
  'Superior':    [2500,  4500],
  'Deluxe':      [4500,  7500],
  'Suite':       [7500, 15000],
  'Family Room': [3500,  6500],
  'Pool Villa':  [9000, 25000],
}

// ─── Helper Functions ────────────────────────────────────────────────────────
function pick<T>(arr: readonly T[], rand: () => number): T {
  return arr[Math.floor(rand() * arr.length)]
}

/** Convert a millisecond timestamp to YYYY-MM-DD string */
function msToDate(ms: number): string {
  return new Date(ms).toISOString().split('T')[0]
}

// Booking dates span Jan 2024 – Jun 2025 (18 months)
const START_MS = new Date('2024-01-01').getTime()
const END_MS   = new Date('2025-06-30').getTime()
const RANGE_MS = END_MS - START_MS
const DAY_MS   = 86_400_000

// ─── Data Generation ─────────────────────────────────────────────────────────
export const mockBookings: Booking[] = Array.from({ length: 200 }, (_, i): Booking => {
  // Each booking gets its own seeded RNG so they're independent
  const rand = createRng(i * 17 + 31)

  const otaChannel  = pick(OTA_CHANNELS, rand)
  const roomType    = pick(ROOM_TYPES, rand)
  const country     = pick(COUNTRIES, rand)
  const firstName   = pick(FIRST_NAMES, rand)
  const lastName    = pick(LAST_NAMES, rand)

  // Guest count 1–4
  const guestCount = Math.floor(rand() * 4) + 1

  // Stay length 1–7 nights; price per night varies by room type
  const nights = Math.floor(rand() * 7) + 1
  const [minP, maxP] = ROOM_PRICES[roomType]
  const pricePerNight = Math.floor(rand() * (maxP - minP) + minP)
  const bookingAmount = pricePerNight * nights

  // ── Dates ──────────────────────────────────────────────────────────────────
  const bookingMs  = START_MS + Math.floor(rand() * RANGE_MS)
  const bookingDate = msToDate(bookingMs)
  // Check-in is 1–60 days after booking date
  const checkInMs  = bookingMs + (Math.floor(rand() * 60) + 1) * DAY_MS
  const checkInDate = msToDate(checkInMs)
  const checkOutDate = msToDate(checkInMs + nights * DAY_MS)

  // ── Booking status (weighted distribution) ─────────────────────────────────
  // confirmed 45% | pending 20% | cancelled 15% | checked-in 12% | checked-out 8%
  const sr = rand()
  let bookingStatus: BookingStatus
  if      (sr < 0.45) bookingStatus = 'confirmed'
  else if (sr < 0.65) bookingStatus = 'pending'
  else if (sr < 0.80) bookingStatus = 'cancelled'
  else if (sr < 0.92) bookingStatus = 'checked-in'
  else                bookingStatus = 'checked-out'

  // ── Payment status depends on booking status ───────────────────────────────
  let paymentStatus: PaymentStatus
  if (bookingStatus === 'cancelled') {
    paymentStatus = rand() < 0.75 ? 'refunded' : 'failed'
  } else if (['confirmed', 'checked-in', 'checked-out'].includes(bookingStatus)) {
    paymentStatus = rand() < 0.92 ? 'paid' : 'pending'
  } else {
    // pending booking
    paymentStatus = rand() < 0.55 ? 'pending' : 'paid'
  }

  return {
    bookingId: `BK${String(2024000 + i + 1)}`,
    customerName: `${firstName} ${lastName}`,
    otaChannel,
    bookingDate,
    checkInDate,
    checkOutDate,
    roomType,
    guestCount,
    bookingStatus,
    paymentStatus,
    bookingAmount,
    country,
  }
})
