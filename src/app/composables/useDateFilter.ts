// composables/useDateFilter.ts
// Manages the global date range filter used by the dashboard and OTA performance pages.
// State is stored in useState (shared across all components) and persisted to localStorage.
// All mock data spans Jan 2024 – Jun 2025, so presets are anchored to that range.

import { mockBookings } from '../data/mockBookings'
import type { Booking } from '../types/booking'

const DAY_MS = 86_400_000

// ── Preset periods ─────────────────────────────────────────────────────────
export interface DatePreset {
  key:   string
  label: string
  start: string  // YYYY-MM-DD
  end:   string  // YYYY-MM-DD
}

export const DATE_PRESETS: DatePreset[] = [
  { key: 'all',    label: 'All Time', start: '2024-01-01', end: '2025-06-30' },
  { key: '2025',   label: '2025',     start: '2025-01-01', end: '2025-06-30' },
  { key: '2024',   label: '2024',     start: '2024-01-01', end: '2024-12-31' },
  { key: 'h1-25',  label: 'H1 2025', start: '2025-01-01', end: '2025-06-30' },
  { key: 'h2-24',  label: 'H2 2024', start: '2024-07-01', end: '2024-12-31' },
  { key: 'h1-24',  label: 'H1 2024', start: '2024-01-01', end: '2024-06-30' },
  { key: 'q2-25',  label: 'Q2 2025', start: '2025-04-01', end: '2025-06-30' },
  { key: 'q1-25',  label: 'Q1 2025', start: '2025-01-01', end: '2025-03-31' },
  { key: 'q4-24',  label: 'Q4 2024', start: '2024-10-01', end: '2024-12-31' },
  { key: 'q3-24',  label: 'Q3 2024', start: '2024-07-01', end: '2024-09-30' },
  { key: 'custom', label: 'Custom',  start: '',            end: '' },
]

export function useDateFilter() {
  // useState makes these reactive AND shared across all components in the same request
  const startDate    = useState<string>('filterStart',  () => '2024-01-01')
  const endDate      = useState<string>('filterEnd',    () => '2025-06-30')
  const activePreset = useState<string>('filterPreset', () => 'all')

  // ── Primary filtered bookings ────────────────────────────────────────────
  const filteredBookings = computed<Booking[]>(() =>
    mockBookings.filter(b => b.bookingDate >= startDate.value && b.bookingDate <= endDate.value),
  )

  // ── Previous equivalent period (same duration, immediately before startDate) ──
  // Used to calculate % trend on KPI cards.
  const previousPeriodBookings = computed<Booking[]>(() => {
    const s = new Date(startDate.value).getTime()
    const e = new Date(endDate.value).getTime()
    const duration  = e - s
    const prevEnd   = new Date(s - DAY_MS).toISOString().split('T')[0]
    const prevStart = new Date(s - duration - DAY_MS).toISOString().split('T')[0]
    return mockBookings.filter(b => b.bookingDate >= prevStart && b.bookingDate <= prevEnd)
  })

  // ── Human-readable label for the current range ────────────────────────────
  const rangeLabel = computed<string>(() => {
    const p = DATE_PRESETS.find(p => p.key === activePreset.value)
    if (p && p.key !== 'custom') return p.label
    return `${formatDate(startDate.value)} – ${formatDate(endDate.value)}`
  })

  // ── Previous period label (for the comparison tooltip) ────────────────────
  const prevRangeLabel = computed<string | null>(() => {
    if (previousPeriodBookings.value.length === 0) return null
    const s = new Date(startDate.value).getTime()
    const e = new Date(endDate.value).getTime()
    const duration  = e - s
    const prevEnd   = new Date(s - DAY_MS)
    const prevStart = new Date(s - duration - DAY_MS)
    const fmt = (d: Date) => d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    return `${fmt(prevStart)} – ${fmt(prevEnd)}`
  })

  // ── Number of filtered bookings (for display) ─────────────────────────────
  const filteredCount = computed(() => filteredBookings.value.length)

  // ── Actions ──────────────────────────────────────────────────────────────
  function applyPreset(key: string) {
    const preset = DATE_PRESETS.find(p => p.key === key)
    if (!preset) return
    activePreset.value = key
    if (key !== 'custom') {
      startDate.value = preset.start
      endDate.value   = preset.end
    }
  }

  function applyCustomRange(start: string, end: string) {
    if (!start || !end || start > end) return false
    startDate.value    = start
    endDate.value      = end
    activePreset.value = 'custom'
    return true
  }

  return {
    startDate,
    endDate,
    activePreset,
    filteredBookings,
    previousPeriodBookings,
    filteredCount,
    rangeLabel,
    prevRangeLabel,
    DATE_PRESETS,
    applyPreset,
    applyCustomRange,
  }
}
