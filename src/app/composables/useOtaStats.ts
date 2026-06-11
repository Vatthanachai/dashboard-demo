// composables/useOtaStats.ts
// Aggregated statistics derived from the FILTERED booking dataset.
// All values are reactive — they update automatically when the date range changes
// because they depend on useDateFilter().filteredBookings (a computed ref).

import type {
  OtaStats, DashboardStats, ChartData, OtaChartData, OtaChannel,
} from '../types/booking'

const ACTIVE_STATUSES = ['confirmed', 'checked-in', 'checked-out'] as const
type ActiveStatus = typeof ACTIVE_STATUSES[number]

export function useOtaStats() {
  // Pull the date-filtered booking list from the shared composable
  const { filteredBookings, previousPeriodBookings } = useDateFilter()

  // ── Helper: % change between two numbers ────────────────────────────────
  // Returns null when there's no previous-period data (can't compute a trend)
  function pctChange(current: number, previous: number): number | null {
    if (previous === 0) return null
    return ((current - previous) / previous) * 100
  }

  // ── Dashboard KPI Cards ─────────────────────────────────────────────────
  const dashboardStats = computed<DashboardStats>(() => {
    const curr = filteredBookings.value
    const prev = previousPeriodBookings.value

    const confirmed = curr.filter(b => ACTIVE_STATUSES.includes(b.bookingStatus as ActiveStatus))
    const pending   = curr.filter(b => b.bookingStatus === 'pending')
    const cancelled = curr.filter(b => b.bookingStatus === 'cancelled')
    const revenue   = confirmed.reduce((sum, b) => sum + b.bookingAmount, 0)

    const prevConf      = prev.filter(b => ACTIVE_STATUSES.includes(b.bookingStatus as ActiveStatus))
    const prevCancelled = prev.filter(b => b.bookingStatus === 'cancelled')
    const prevRevenue   = prevConf.reduce((sum, b) => sum + b.bookingAmount, 0)

    return {
      totalBookings:     curr.length,
      confirmedBookings: confirmed.length,
      pendingBookings:   pending.length,
      cancelledBookings: cancelled.length,
      totalRevenue:      revenue,
      bookingTrend:      pctChange(curr.length, prev.length),
      revenueTrend:      pctChange(revenue, prevRevenue),
      confirmedTrend:    pctChange(confirmed.length, prevConf.length),
      cancelledTrend:    pctChange(cancelled.length, prevCancelled.length),
    }
  })

  // ── OTA Channel Rankings (filtered) ─────────────────────────────────────
  const otaStats = computed<OtaStats[]>(() => {
    const bookings = filteredBookings.value
    const channels = [...new Set(bookings.map(b => b.otaChannel))]

    return channels
      .map((channel): OtaStats => {
        const all       = bookings.filter(b => b.otaChannel === channel)
        const confirmed = all.filter(b => ACTIVE_STATUSES.includes(b.bookingStatus as ActiveStatus))
        const cancelled = all.filter(b => b.bookingStatus === 'cancelled')
        const revenue   = confirmed.reduce((sum, b) => sum + b.bookingAmount, 0)
        return {
          channel:             channel as OtaChannel,
          totalBookings:       all.length,
          confirmedBookings:   confirmed.length,
          cancelledBookings:   cancelled.length,
          totalRevenue:        revenue,
          conversionRate:      all.length > 0 ? (confirmed.length / all.length) * 100 : 0,
          averageBookingValue: confirmed.length > 0 ? revenue / confirmed.length : 0,
        }
      })
      .sort((a, b) => b.totalRevenue - a.totalRevenue)
  })

  // ── Revenue Trend Line Chart (filtered, grouped by month) ───────────────
  const revenueByMonth = computed<ChartData>(() => {
    const monthMap: Record<string, number> = {}
    filteredBookings.value.forEach(b => {
      if (!ACTIVE_STATUSES.includes(b.bookingStatus as ActiveStatus)) return
      const m = b.bookingDate.substring(0, 7)
      monthMap[m] = (monthMap[m] ?? 0) + b.bookingAmount
    })
    const sorted = Object.keys(monthMap).sort()
    return {
      labels: sorted.map(formatMonthLabel),
      data:   sorted.map(m => monthMap[m]),
    }
  })

  // ── Status Distribution Pie Chart (filtered) ─────────────────────────────
  const statusDistribution = computed<ChartData>(() => {
    const statusMap: Record<string, number> = {}
    filteredBookings.value.forEach(b => {
      statusMap[b.bookingStatus] = (statusMap[b.bookingStatus] ?? 0) + 1
    })
    const entries = Object.entries(statusMap).sort((a, b) => b[1] - a[1])
    return {
      labels: entries.map(([k]) => toTitleCase(k.replace(/-/g, ' '))),
      data:   entries.map(([, v]) => v),
    }
  })

  // ── OTA Stacked Bar Chart (filtered) ─────────────────────────────────────
  const otaBookingCounts = computed<OtaChartData>(() => {
    const bookings = filteredBookings.value
    const channels = [...new Set(bookings.map(b => b.otaChannel))]
    return {
      labels:    channels,
      confirmed: channels.map(c => bookings.filter(b => b.otaChannel === c && ACTIVE_STATUSES.includes(b.bookingStatus as ActiveStatus)).length),
      pending:   channels.map(c => bookings.filter(b => b.otaChannel === c && b.bookingStatus === 'pending').length),
      cancelled: channels.map(c => bookings.filter(b => b.otaChannel === c && b.bookingStatus === 'cancelled').length),
    }
  })

  // ── Revenue / Conversion by OTA (filtered) ────────────────────────────────
  const revenueByOta = computed<ChartData>(() => {
    const ranked = [...otaStats.value].sort((a, b) => b.totalRevenue - a.totalRevenue)
    return { labels: ranked.map(o => o.channel), data: ranked.map(o => o.totalRevenue) }
  })

  const conversionByOta = computed<ChartData>(() => {
    const ranked = [...otaStats.value].sort((a, b) => b.conversionRate - a.conversionRate)
    return {
      labels: ranked.map(o => o.channel),
      data:   ranked.map(o => parseFloat(o.conversionRate.toFixed(1))),
    }
  })

  return {
    dashboardStats,
    otaStats,
    revenueByMonth,
    statusDistribution,
    otaBookingCounts,
    revenueByOta,
    conversionByOta,
  }
}
