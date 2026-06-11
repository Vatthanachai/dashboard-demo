<script setup lang="ts">
useHead({ title: 'Dashboard — OTA Analytics' })

const { dashboardStats, revenueByMonth, statusDistribution, otaBookingCounts } = useOtaStats()
const { prevRangeLabel } = useDateFilter()

const statCards = computed(() => [
  {
    title:    'Total Bookings',
    value:    formatNumber(dashboardStats.value.totalBookings),
    subtitle: 'All channels combined',
    color:    'sky' as const,
    iconPath: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
    trend:    dashboardStats.value.bookingTrend,
  },
  {
    title:    'Confirmed',
    value:    formatNumber(dashboardStats.value.confirmedBookings),
    subtitle: dashboardStats.value.totalBookings > 0
      ? `${formatPercent((dashboardStats.value.confirmedBookings / dashboardStats.value.totalBookings) * 100)} of total`
      : 'No bookings',
    color:    'emerald' as const,
    iconPath: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
    trend:    dashboardStats.value.confirmedTrend,
  },
  {
    title:    'Pending',
    value:    formatNumber(dashboardStats.value.pendingBookings),
    subtitle: 'Awaiting confirmation',
    color:    'amber' as const,
    iconPath: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
    trend:    null as number | null,
  },
  {
    title:    'Cancelled',
    value:    formatNumber(dashboardStats.value.cancelledBookings),
    subtitle: dashboardStats.value.totalBookings > 0
      ? `${formatPercent((dashboardStats.value.cancelledBookings / dashboardStats.value.totalBookings) * 100)} cancellation rate`
      : 'No bookings',
    color:    'rose' as const,
    iconPath: 'M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z',
    trend:    dashboardStats.value.cancelledTrend,
  },
  {
    title:    'Total Revenue',
    value:    formatCurrencyCompact(dashboardStats.value.totalRevenue),
    subtitle: 'Confirmed bookings only',
    color:    'violet' as const,
    iconPath: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
    trend:    dashboardStats.value.revenueTrend,
  },
])
</script>

<template>
  <div class="p-6 space-y-6">

    <!-- ── Page Header ──────────────────────────────────────────────────── -->
    <div class="flex items-start justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold text-gray-900 dark:text-slate-100">Dashboard</h1>
        <p class="text-gray-400 dark:text-slate-500 text-sm mt-0.5">
          OTA booking performance overview
          <span v-if="prevRangeLabel" class="text-gray-300 dark:text-slate-600"> · vs. {{ prevRangeLabel }}</span>
        </p>
      </div>

      <!-- Date Range Picker (replaces static date label) -->
      <DateRangePicker />
    </div>

    <!-- ── KPI Stat Cards ───────────────────────────────────────────────── -->
    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      <StatCard
        v-for="card in statCards"
        :key="card.title"
        :title="card.title"
        :value="card.value"
        :subtitle="card.subtitle"
        :color="card.color"
        :icon-path="card.iconPath"
        :trend="card.trend"
      />
    </div>

    <!-- ── Row 1: Revenue Trend + Status Doughnut ─────────────────────── -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

      <div class="lg:col-span-2 bg-white dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700/40 rounded-xl p-5">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h2 class="text-gray-900 dark:text-slate-100 font-semibold text-sm">Revenue Trend</h2>
            <p class="text-gray-400 dark:text-slate-500 text-xs mt-0.5">Monthly confirmed booking revenue</p>
          </div>
          <div class="flex items-center gap-1.5 text-xs text-gray-400 dark:text-slate-500">
            <span class="w-3 h-1 rounded-full bg-red-500 dark:bg-sky-500 inline-block" />
            Revenue (THB)
          </div>
        </div>
        <div class="h-56">
          <ClientOnly>
            <RevenueChart :labels="revenueByMonth.labels" :data="revenueByMonth.data" />
            <template #fallback>
              <div class="h-full flex items-center justify-center text-gray-300 dark:text-slate-600 text-sm">Loading chart…</div>
            </template>
          </ClientOnly>
        </div>
      </div>

      <div class="bg-white dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700/40 rounded-xl p-5">
        <div class="mb-4">
          <h2 class="text-gray-900 dark:text-slate-100 font-semibold text-sm">Booking Status</h2>
          <p class="text-gray-400 dark:text-slate-500 text-xs mt-0.5">Distribution across all bookings</p>
        </div>
        <div class="h-56">
          <ClientOnly>
            <StatusPieChart :labels="statusDistribution.labels" :data="statusDistribution.data" />
            <template #fallback>
              <div class="h-full flex items-center justify-center text-gray-300 dark:text-slate-600 text-sm">Loading chart…</div>
            </template>
          </ClientOnly>
        </div>
      </div>
    </div>

    <!-- ── Row 2: OTA Comparison Bar ─────────────────────────────────── -->
    <div class="bg-white dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700/40 rounded-xl p-5">
      <div class="flex items-center justify-between mb-4">
        <div>
          <h2 class="text-gray-900 dark:text-slate-100 font-semibold text-sm">OTA Booking Comparison</h2>
          <p class="text-gray-400 dark:text-slate-500 text-xs mt-0.5">Confirmed / Pending / Cancelled per channel</p>
        </div>
        <NuxtLink
          to="/ota-performance"
          class="text-xs text-red-600 dark:text-sky-400 hover:text-red-700 dark:hover:text-sky-300 transition-colors flex items-center gap-1"
        >
          View full report
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/>
          </svg>
        </NuxtLink>
      </div>
      <div class="h-64">
        <ClientOnly>
          <OtaBarChart
            :labels="otaBookingCounts.labels"
            :confirmed="otaBookingCounts.confirmed"
            :pending="otaBookingCounts.pending"
            :cancelled="otaBookingCounts.cancelled"
          />
          <template #fallback>
            <div class="h-full flex items-center justify-center text-gray-300 dark:text-slate-600 text-sm">Loading chart…</div>
          </template>
        </ClientOnly>
      </div>
    </div>

  </div>
</template>
