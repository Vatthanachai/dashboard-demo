<script setup lang="ts">
useHead({ title: 'OTA Performance — Analytics' })

const { otaStats, revenueByOta, conversionByOta } = useOtaStats()

function rankBadge(i: number): string {
  return ['🥇', '🥈', '🥉'][i] ?? `#${i + 1}`
}

function rowAccent(i: number): string {
  if (i === 0) return 'bg-amber-50/60 dark:bg-amber-500/5 border-l-2 border-amber-400 dark:border-amber-500/40'
  if (i === 1) return 'bg-gray-50/60 dark:bg-slate-400/5 border-l-2 border-gray-300 dark:border-slate-400/30'
  if (i === 2) return 'bg-orange-50/60 dark:bg-orange-700/5 border-l-2 border-orange-300 dark:border-orange-700/30'
  return ''
}

function conversionBarColor(rate: number): string {
  if (rate >= 80) return 'bg-emerald-500'
  if (rate >= 60) return 'bg-red-500 dark:bg-sky-500'
  if (rate >= 40) return 'bg-amber-500'
  return 'bg-rose-500'
}
</script>

<template>
  <div class="p-6 space-y-6">

    <!-- Header -->
    <div>
      <h1 class="text-xl font-bold text-gray-900 dark:text-slate-100">OTA Performance</h1>
      <p class="text-gray-400 dark:text-slate-500 text-sm mt-0.5">Channel-level booking analysis and rankings</p>
    </div>

    <!-- Top-4 summary cards -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div
        v-for="(stat, i) in otaStats.slice(0, 4)"
        :key="stat.channel"
        class="bg-white dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700/40 rounded-xl p-4"
      >
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-semibold text-gray-400 dark:text-slate-500">{{ rankBadge(i) }}</span>
          <span class="text-xs text-gray-500 dark:text-slate-600 bg-gray-100 dark:bg-slate-700/60 px-2 py-0.5 rounded-full">
            {{ formatPercent(stat.conversionRate) }} conv.
          </span>
        </div>
        <p class="text-gray-900 dark:text-slate-100 font-semibold text-sm truncate">{{ stat.channel }}</p>
        <p class="text-emerald-600 dark:text-emerald-400 font-bold text-lg mt-1">{{ formatCurrencyCompact(stat.totalRevenue) }}</p>
        <p class="text-gray-400 dark:text-slate-500 text-xs mt-0.5">{{ formatNumber(stat.totalBookings) }} bookings</p>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="bg-white dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700/40 rounded-xl p-5">
        <h2 class="text-gray-900 dark:text-slate-100 font-semibold text-sm mb-1">Revenue by OTA</h2>
        <p class="text-gray-400 dark:text-slate-500 text-xs mb-4">Total confirmed revenue per channel (THB)</p>
        <div class="h-56">
          <ClientOnly>
            <HorizontalBarChart :labels="revenueByOta.labels" :data="revenueByOta.data" color="#0ea5e9" value-prefix="฿" />
            <template #fallback><div class="h-full flex items-center justify-center text-gray-300 dark:text-slate-600 text-sm">Loading…</div></template>
          </ClientOnly>
        </div>
      </div>

      <div class="bg-white dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700/40 rounded-xl p-5">
        <h2 class="text-gray-900 dark:text-slate-100 font-semibold text-sm mb-1">Conversion Rate by OTA</h2>
        <p class="text-gray-400 dark:text-slate-500 text-xs mb-4">Confirmed ÷ Total bookings (%)</p>
        <div class="h-56">
          <ClientOnly>
            <HorizontalBarChart :labels="conversionByOta.labels" :data="conversionByOta.data" color="#10b981" value-suffix="%" />
            <template #fallback><div class="h-full flex items-center justify-center text-gray-300 dark:text-slate-600 text-sm">Loading…</div></template>
          </ClientOnly>
        </div>
      </div>
    </div>

    <!-- Rankings Table -->
    <div class="bg-white dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700/40 rounded-xl overflow-hidden">
      <div class="px-5 py-4 border-b border-gray-200 dark:border-slate-700/40">
        <h2 class="text-gray-900 dark:text-slate-100 font-semibold text-sm">OTA Channel Rankings</h2>
        <p class="text-gray-400 dark:text-slate-500 text-xs mt-0.5">Ranked by total confirmed revenue · Jan 2024 – Jun 2025</p>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-gray-200 dark:border-slate-700/40 bg-gray-50/50 dark:bg-transparent">
              <th class="text-left px-5 py-3 text-gray-500 dark:text-slate-500 font-medium text-xs uppercase tracking-wider w-12">Rank</th>
              <th class="text-left px-4 py-3 text-gray-500 dark:text-slate-500 font-medium text-xs uppercase tracking-wider">Channel</th>
              <th class="text-right px-4 py-3 text-gray-500 dark:text-slate-500 font-medium text-xs uppercase tracking-wider">Total</th>
              <th class="text-right px-4 py-3 text-gray-500 dark:text-slate-500 font-medium text-xs uppercase tracking-wider">Confirmed</th>
              <th class="text-right px-4 py-3 text-gray-500 dark:text-slate-500 font-medium text-xs uppercase tracking-wider">Cancelled</th>
              <th class="text-right px-4 py-3 text-gray-500 dark:text-slate-500 font-medium text-xs uppercase tracking-wider">Revenue</th>
              <th class="text-right px-4 py-3 text-gray-500 dark:text-slate-500 font-medium text-xs uppercase tracking-wider">Avg. Value</th>
              <th class="px-4 py-3 text-gray-500 dark:text-slate-500 font-medium text-xs uppercase tracking-wider min-w-36">Conversion</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(ota, i) in otaStats"
              :key="ota.channel"
              :class="['border-b border-gray-100 dark:border-slate-700/20 transition-colors hover:bg-gray-50 dark:hover:bg-slate-700/20', rowAccent(i)]"
            >
              <td class="px-5 py-3 text-center text-base">{{ rankBadge(i) }}</td>
              <td class="px-4 py-3 text-gray-900 dark:text-slate-100 font-medium">{{ ota.channel }}</td>
              <td class="px-4 py-3 text-right text-gray-700 dark:text-slate-300 tabular-nums">{{ formatNumber(ota.totalBookings) }}</td>
              <td class="px-4 py-3 text-right text-emerald-600 dark:text-emerald-400 tabular-nums font-medium">{{ formatNumber(ota.confirmedBookings) }}</td>
              <td class="px-4 py-3 text-right text-rose-600 dark:text-rose-400 tabular-nums">{{ formatNumber(ota.cancelledBookings) }}</td>
              <td class="px-4 py-3 text-right text-gray-900 dark:text-slate-100 tabular-nums font-semibold">{{ formatCurrencyCompact(ota.totalRevenue) }}</td>
              <td class="px-4 py-3 text-right text-gray-500 dark:text-slate-400 tabular-nums text-xs">{{ formatCurrencyCompact(ota.averageBookingValue) }}</td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <div class="flex-1 h-1.5 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      :class="['h-full rounded-full transition-all', conversionBarColor(ota.conversionRate)]"
                      :style="{ width: `${ota.conversionRate}%` }"
                    />
                  </div>
                  <span class="text-xs text-gray-700 dark:text-slate-300 w-10 text-right tabular-nums">{{ formatPercent(ota.conversionRate) }}</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

  </div>
</template>
