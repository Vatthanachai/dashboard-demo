<script setup lang="ts">
import { Doughnut } from 'vue-chartjs'
import type { ChartOptions } from 'chart.js'

interface Props {
  labels: string[]
  data:   number[]
}
const props = defineProps<Props>()
const { isDark } = useTheme()

// Base colours stay semantic, but opacity/border adjust per theme
const BASE_COLORS = ['#16a34a', '#d97706', '#dc2626', '#2563eb', '#7c3aed']

const chartData = computed(() => ({
  labels: props.labels,
  datasets: [{
    data:            props.data,
    backgroundColor: BASE_COLORS.map(c => c + (isDark.value ? '99' : 'cc')),
    borderColor:     BASE_COLORS,
    borderWidth:     isDark.value ? 2 : 1.5,
    hoverOffset:     6,
  }],
}))

const total = computed(() => props.data.reduce((s, v) => s + v, 0))

const chartOptions = computed<ChartOptions<'doughnut'>>(() => ({
  responsive:          true,
  maintainAspectRatio: false,
  cutout:              '68%',
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        color:           isDark.value ? '#94a3b8' : '#6b7280',
        padding:         14,
        font:            { size: 11 },
        usePointStyle:   true,
        pointStyleWidth: 8,
      },
    },
    tooltip: {
      backgroundColor: isDark.value ? '#1e293b' : '#ffffff',
      borderColor:     isDark.value ? 'rgba(148,163,184,0.15)' : '#e5e7eb',
      borderWidth:     1,
      titleColor:      isDark.value ? '#94a3b8' : '#6b7280',
      bodyColor:       isDark.value ? '#f1f5f9' : '#111827',
      padding:         10,
      callbacks: { label: ctx => ` ${ctx.label}: ${ctx.raw} bookings` },
    },
  },
}))
</script>

<template>
  <div class="relative w-full h-full">
    <Doughnut :data="chartData" :options="chartOptions" />
    <div class="absolute inset-0 flex items-center justify-center pointer-events-none" style="padding-bottom:2.5rem">
      <div class="text-center">
        <p class="text-xl font-bold text-gray-900 dark:text-slate-100">{{ total }}</p>
        <p class="text-xs text-gray-400 dark:text-slate-500">total</p>
      </div>
    </div>
  </div>
</template>
